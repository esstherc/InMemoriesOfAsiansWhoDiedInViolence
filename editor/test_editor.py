"""Checks use repository fixtures. All writes go to a temporary directory."""
import copy
import json
import shutil
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import editor


class EditorTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        for name in editor.FILES:
            dest = self.root / name
            dest.parent.mkdir(exist_ok=True, parents=True)
            shutil.copyfile(editor.ROOT / name, dest)
        override = patch.object(editor, 'ROOT', self.root)
        override.start()
        self.addCleanup(override.stop)
        self.state = editor.snapshot()[3]

    def form(self, p):
        key = p['id']
        s = self.state
        return dict(original=key, person=copy.deepcopy(p), revision=s['revision'],
                    generated=s['generated'], aliases=s['aliases'].get(key, []),
                    point=None, images={}, parts=s['passages'].get(key, {'en': [], 'zh': []}),
                    fold=[m['url'] for m in p['media'] if m['url'] in s['headlines']])

    def test_noop(self):
        for p in self.state['people']:
            self.assertEqual(editor.prepare(self.form(p))[1], {}, p['id'])

    def test_roundtrip(self):
        form = self.form(self.state['people'][0])
        p = form['person']
        p.update(id='test-123', place='New City, NY', what={'zh':'一段文字', 'en':'Some text'})
        p.pop('tally', None)
        p['media'] = [dict(title='Test', outlet='News', url='https://example.com/new', kind='national')]
        src = 'photos/editor/test-123-1234567890abcdef.png'
        p['photos'] = [dict(src=src, by='Test', url='https://example.com/photo', w=1, h=1)]
        form.update(original=None, aliases=['Alias'], point=[123,234], fold=[p['media'][0]['url']],
                    parts={'zh':['一段'], 'en':['Some']}, images={src:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a1ZkAAAAASUVORK5CYII='})
        raw, changes, _ = editor.prepare(form)
        backup = editor.commit(raw, changes)
        for f in editor.FILES:
            self.assertEqual((self.root/backup/f).read_bytes(), raw[f])
        current = editor.snapshot()[3]
        self.assertEqual(current['geo']['dots'][p['id']], form['point'])
        self.assertEqual(current['aliases'][p['id']], form['aliases'])
        self.assertEqual(current['passages'][p['id']], form['parts'])
        self.assertIn(p['media'][0]['url'], current['headlines'])
        self.assertEqual(next(v for v in current['people'] if v['id']==p['id']), p)
        self.assertTrue((self.root/src).exists())
        with self.assertRaises(ValueError):
            editor.prepare(form)
        raw, changes, _ = editor.prepare(dict(original=p['id'], revision=current['revision']), deleting=True)
        backup = editor.commit(raw, changes)
        self.assertFalse((self.root/src).exists())
        self.assertEqual((self.root/backup/src).read_bytes(), raw[src])
        self.assertEqual(editor.snapshot()[3]['people'], self.state['people'])
        for field in ('aliases', 'passages', 'geo', 'headlines'):
            self.assertEqual(editor.snapshot()[3][field], self.state[field])

    def test_delete_shared(self):
        first = next(p for p in self.state['people'] if p['photos'] and p['id'] in self.state['geo']['dots'])
        second = self.form(first)
        second.update(original=None, point=None)
        second['person']['id'] = 'copy-test'
        src = first['photos'][0]['src']
        editor.write_file(self.root/src, b'shared')
        raw, changes, _ = editor.prepare(second)
        editor.commit(raw, changes)
        before = editor.snapshot()[3]
        raw, changes, _ = editor.prepare(dict(original=first['id'],revision=before['revision']),deleting=True)
        editor.commit(raw, changes)
        after = editor.snapshot()[3]
        self.assertNotIn(first['id'],after['geo']['dots'])
        self.assertTrue((self.root/src).exists())
        self.assertEqual(before['headlines'], after['headlines'])
        self.assertTrue(any(p['place']==first['place'] and p['id'] in after['geo']['dots'] for p in after['people']))

    def test_case_summary(self):
        p = next(p for p in self.state['people'] if len(p['updates']) >= 2)
        form = self.form(p)
        a, b = form['person']['updates'][:2]
        form['person']['caseSummary'] = dict(zh='正在审理', en='')
        a.update(stage='hearing', court='Test Court', level='state_trial')
        b['status'] = 'charges'
        with self.assertRaises(ValueError):
            editor.prepare(form)
        del b['status']
        a['scheduled'] = '2000-01-01'
        with self.assertRaises(ValueError):
            editor.prepare(form)
        a['scheduled'] = '2099-01-01'
        form['person']['updates'].reverse()
        raw, changes, _ = editor.prepare(form)
        self.assertEqual(list(changes), [editor.DATA])
        editor.commit(raw, changes)
        saved = next(v for v in editor.snapshot()[3]['people'] if v['id'] == p['id'])
        self.assertEqual(saved['updates'][-1], a)

    def test_custom_timeline_and_tracking(self):
        form = self.form(self.state['people'][0])
        p = form['person']
        p['caseSummary'] = dict(zh='等待复核', en='Awaiting review')
        u = p['updates'][0]
        u['stage'] = dict(zh='复核', en='', kind='case')
        with self.assertRaises(ValueError):
            editor.prepare(form)
        u['stage']['en'] = 'Review'
        p['caseStatus'] = 'invalid'
        with self.assertRaises(ValueError):
            editor.prepare(form)
        p['caseStatus'] = 'non-active'
        raw, changes, _ = editor.prepare(form)
        editor.commit(raw, changes)
        self.assertEqual(editor.snapshot()[3]['people'][0], p)

    def test_stage_kind(self):
        form = self.form(self.state['people'][0])
        u = form['person']['updates'][0]
        u['stage'] = dict(zh='纪念', en='Tribute')
        for kind in (None, 'other'):
            u['stage']['kind'] = kind
            with self.assertRaises(ValueError):
                editor.prepare(form)
        u['stage']['kind'] = 'context'
        raw, changes, _ = editor.prepare(form)
        editor.commit(raw, changes)
        self.assertEqual(editor.snapshot()[3]['people'][0]['updates'][0], u)

    def test_support(self):
        form = self.form(self.state['people'][0])
        item = dict(type='fundraiser', zh='筹款', en='Fundraiser', checked='',
                    url='https://example.com/support', active=False)
        form['person']['support'] = [item]
        editor.prepare(form)
        item['active'] = True
        with self.assertRaises(ValueError):
            editor.prepare(form)
        item['checked'] = '2025-01-01'
        raw, changes, _ = editor.prepare(form)
        self.assertEqual(list(changes), [editor.DATA])
        item['url'] = 'javascript:void(0)'
        with self.assertRaises(ValueError):
            editor.prepare(form)

    def test_rejected(self):
        for values in [dict(original=None), dict(parts={'zh':['missing!!!'], 'en':[]}), dict(point=[-1,10])]:
            form = self.form(self.state['people'][0])
            form.update(values)
            with self.assertRaises(ValueError):
                editor.prepare(form)

    def test_edit_and_rollback(self):
        form = self.form(self.state['people'][0])
        form['person']['life']['zh'] += ' test'
        raw, changes, _ = editor.prepare(form)
        self.assertEqual(list(changes), [editor.DATA])
        changes[editor.CONFIG] = b'{}'
        editor.local(editor.CONFIG).write_bytes(b'changed')
        with self.assertRaises(ValueError):
            editor.commit(raw, changes)
        self.assertEqual(editor.local(editor.DATA).read_bytes(), raw[editor.DATA])


if __name__ == '__main__':
    unittest.main()
