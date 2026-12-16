"""Local memorial editor. Run with Python 3.10+ from any directory."""
import base64
import hashlib
import json
import mimetypes
import os
from pathlib import Path
import re
import secrets
import tempfile
import threading
import webbrowser
from datetime import date, datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, unquote

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
DATA, MAP, CHOICE, CONFIG = FILES = (
    'data.js', 'map.js', 'reading-choice/reading-choice.js', 'research-agent/config.json')
PREFIX = 'window.ASIAN_DATA = '
LABELS = 'case-timeline/labels.js'
OPTIONS = json.loads((ROOT / LABELS).read_text(encoding='utf8').removeprefix('window.CaseLabels = ').strip().removesuffix(';'))
LOCK = threading.Lock()
TOKEN = secrets.token_urlsafe(24)
PREVIEWS = {}
MAX_SIZE = 32 * 1024 * 1024


def dump(value, indent=None):
    return json.dumps(value, ensure_ascii=False, indent=indent, allow_nan=False)


def require(ok, message):
    if not ok:
        raise ValueError(message)


def local(name):
    path = ROOT / name
    require(path.resolve() == path.absolute() and path.resolve().is_relative_to(ROOT), 'Invalid path')
    return path


def snapshot():
    raw = {f: local(f).read_bytes() for f in FILES}
    text = {f: b.decode('utf8').replace('\r\n', '\n') for f, b in raw.items()}
    revision = hashlib.sha256(b'\0'.join(raw.values())).hexdigest()
    require(text[DATA].startswith(PREFIX), DATA)
    data = json.loads(text[DATA][len(PREFIX):].strip().removesuffix(';'))
    lines = text[MAP].splitlines()
    geo = json.loads(lines[0].removeprefix('window.ASIAN_MAP=').rstrip(';'))
    for line in lines[1:]:
        if line.strip():
            key, point = line.split('=', 1)
            geo['dots'][json.loads(key.strip().removeprefix('window.ASIAN_MAP.dots[')[:-1])] = json.loads(point.rstrip(';'))
    rules = text[CHOICE]
    parts = rules.split('const passages = ', 1)[1].split(';\n\n  const headlines', 1)[0]
    parts = re.sub(r'^(\s*)(en|zh): ', r'\1"\2": ', parts, flags=re.M)
    heads = rules.split('const headlines = new Set(', 1)[1].split(');\n', 1)[0]
    state = dict(revision=revision, people=data['people'], generated=data['generated'], geo=geo,
                 passages=json.loads(parts), headlines=json.loads(heads),
                 aliases=json.loads(text[CONFIG])['aliases'])
    return raw, text, data, state


def validate(form, state):
    p = form['person']
    zh = form.get('lang') == 'zh'
    def t(c, e):
        return c if zh else e

    def valid(value, partial=False):
        if not isinstance(value, str):
            return False
        if partial:
            value += {4: '-01-01', 7: '-01'}.get(len(value), '')
        try:
            return date.fromisoformat(value).isoformat() == value
        except ValueError:
            return False

    def url(value):
        u = urlsplit(value)
        return u.scheme in ('https', 'http') and u.hostname and not re.search(r'\s', value)

    warnings = []
    key = p['id']
    matches = [v for v in state['people'] if v['id'] == key]
    require(re.fullmatch(r'[A-Za-z0-9_-]+', key) and
            (not matches if form['original'] is None else len(matches) == 1 and form['original'] == key),
            t('编号无效、重复或已变更', 'Invalid, duplicate or changed ID'))
    require(p['name'].strip() and p['place'].strip(), t('请填写姓名和地点', 'Enter name and place'))
    require(isinstance(p['year'], int) and 1000 <= p['year'] <= 9999, t('年份无效', 'Invalid year'))
    require(valid(p['incident']) and valid(p['last_checked']) and valid(form['generated']),
            t('请检查事发日期、核查日期和数据日期', 'Check incident, review and dataset dates'))
    died = p['died']
    require(not died or (valid(died, True) and died >= p['incident'][:len(died)]),
            t('离世日期无效或早于事发日期', 'Invalid death date or death before incident'))
    if not valid(died):
        warnings.append(t('离世日期不完整，暂不参与每月纪念', 'Incomplete death date excludes monthly remembrance'))
    if form['generated'] < max(p['last_checked'], p['incident'], died or ''):
        warnings.append(t('全站资料日期早于人物资料，请检查日期', 'The dataset date predates this profile. Check dates.'))
    if str(p['year']) not in (p['incident'][:4], died[:4]):
        warnings.append(t('名单年份与事发、离世年份均不符', 'Listing year differs from both incident and death years'))
    if not p['age'] or not p['heritage']:
        warnings.append(t('年龄或族裔资料不完整', 'Age or heritage missing'))
    if any(not p[k][lang].strip() for k in ('how', 'life', 'what') for lang in ('zh', 'en')):
        warnings.append(t('摘要、生平或案件经过缺少中英文内容', 'Missing translation or text in summary, life or incident'))
    if any(v['id'] != key and v['name'].casefold() == p['name'].casefold() for v in state['people']):
        warnings.append(t('已有同名人物，请核对', 'Another profile has the same name'))
    if not p['media']:
        warnings.append(t('尚未添加报道', 'No sources yet'))
    for lang in ['zh', 'en']:
        body = p['what'][lang]
        end = 0
        for part in form['parts'][lang]:
            i = body.find(part, end)
            require(part.strip() and i >= 0 and body.find(part) == body.rfind(part),
                    t('折叠段落已改变、重复或重叠，请重新标记 ', 'Reselect missing, repeated or overlapping passage ') + lang)
            end = i + len(part)
    seen = set()
    for i, m in enumerate(p['media'], 1):
        require(m['title'].strip() and m['outlet'].strip() and m['kind'] in
                ('national','local_news','local_tv','community','other','official','aggregator')
                and url(m['url']) and (not m.get('date') or valid(m['date'], True)),
                t('检查报道的标题、媒体、分类、链接和日期 #', 'Check title, outlet, kind, URL and date for report #') + str(i))
        require(m['url'] not in seen, t('本人物的报道链接重复 #', 'Duplicate report URL #') + str(i))
        seen.add(m['url'])
    support = p.get('support', [])
    require(isinstance(support, list), t('援助信息格式无效', 'Invalid support list'))
    links = set()
    for i, item in enumerate(support, 1):
        link = item.get('url', '') if isinstance(item, dict) else ''
        require(isinstance(link, str) and link.startswith('https://') and url(link)
                and not urlsplit(link).username and link not in links
                and item.get('type') in ('fundraiser','memorial','event','appeal','tips','other')
                and all(isinstance(item.get(k), str) and item[k].strip() for k in ('zh','en'))
                and isinstance(item.get('active'), bool),
                t('请检查援助类别、中英文说明及不重复的 HTTPS 链接 #', 'Check category, bilingual text and unique HTTPS URL #') + str(i))
        links.add(link)
        checked = item.get('checked')
        if item['active'] or checked:
            require(valid(checked) and checked <= date.today().isoformat(),
                    t('请核实援助信息并填写核实日期 #', 'Verify the resource and enter its review date #') + str(i))
    require(p.setdefault('caseStatus', 'active') in ('active', 'non-active'),
            t('案件追踪状态无效', 'Invalid case tracking status'))
    summary = p.setdefault('caseSummary', {'zh':'', 'en':''})
    require(isinstance(summary, dict) and set(summary) == {'zh','en'} and
            all(isinstance(value, str) for value in summary.values()),
            t('案件摘要格式无效', 'Invalid case summary'))
    for i, u in enumerate(p['updates'], 1):
        u.pop('updateKind', None)
        require('status' not in u, t('请将旧摘要移至案件摘要栏', 'Move the old summary to the case summary fields'))
        for field in OPTIONS:
            value = u.get(field)
            if field == 'stage' and isinstance(value, dict):
                require(value.get('kind') in ('case', 'context'),
                        t('请选择自定义类别的所属分类 #', 'Choose a category for the custom stage #') + str(i))
                require(set(value) == {'zh', 'en', 'kind'} and all(isinstance(value[k], str) and value[k].strip() for k in ('zh','en')),
                        t('自定义类别请同时填写中英文 #', 'Enter both languages for a custom category #') + str(i))
            else:
                require(value is None or (isinstance(value, str) and value in OPTIONS[field]),
                        t('时间线选项无效 #', 'Invalid timeline field #') + str(i))
        if not u.get('stage'):
            warnings.append(t('进展未分类 #', 'Unclassified update #') + str(i))
        if u.get('scheduled'):
            require(valid(u['scheduled']) and u['scheduled'] >= u['date'],
                    t('预定日期无效或早于记录 #', 'Invalid scheduled date or before record #') + str(i))
            if u['scheduled'] < date.today().isoformat():
                warnings.append(t('预定日期已过，请查证结果 #', 'Scheduled date passed. Check outcome #') + str(i))
        if u.get('level') and not u.get('court', '').strip():
            warnings.append(t('请核对法院名称 #', 'Check court name #') + str(i))
        if u.get('stage') == 'closure':
            warnings.append(t('确认所有相关程序均已结束后才可标为结案', 'Verify all relevant proceedings before marking a case closed'))
        require(valid(u['date'], True) and u['src']['label'].strip() and url(u['src']['url']) and
                (u['en'].strip() or u['zh'].strip()), t('检查进展及其来源 #', 'Check update and source #') + str(i))
        if not u['en'].strip() or not u['zh'].strip():
            warnings.append(t('进展缺少翻译 #', 'Missing update translation #') + str(i))
    if not p['photos']:
        warnings.append(t('尚无照片', 'No photos'))
    for ph in p['photos']:
        require(ph['by'].strip() and url(ph['url']), t('请填写照片署名和来源网址', 'Add photo credit and source URL'))
        require(re.fullmatch(r'photos/[\w./ -]+\.(jpg|jpeg|png|webp)', ph['src'], re.I)
                and '..' not in ph['src'], 'Invalid photo path')
        if ph['src'] not in form['images'] and not local(ph['src']).is_file():
            warnings.append(t('找不到照片 ', 'Missing photo ') + ph['src'])
    geo = state['geo']
    if form['point'] is not None:
        x, y = form['point']
        require(0 <= x <= geo['w'] and 0 <= y <= geo['h'], t('坐标超出地图', 'Point outside map'))
    elif key not in geo['dots'] and not any(
            v['id'] in geo['dots'] and ''.join(v['place'].lower().split()) == ''.join(p['place'].lower().split())
            for v in state['people']):
        warnings.append(t('新城市未定位，首页不会显示烛光', 'No anchor for this city. Candle will be missing'))
    elif matches and matches[0]['place'] != p['place'] and key in geo['dots']:
        warnings.append(t('地点变更，请确认原坐标仍适用', 'Place changed. Check original coordinates'))
    return warnings


def remove_assets(person, remaining, state, text, raw, changes, replace):
    def pictures(p):
        return {item['src'] for item in [p.get('photo'), *p['photos']] if item}

    shared = {src.casefold() for p in remaining for src in pictures(p)}
    for name in sorted(pictures(person)):
        if name.casefold() in shared:
            continue
        require(re.fullmatch(r'photos/[\w./ -]+\.(jpg|jpeg|png|webp)', name, re.I)
                and '..' not in name, 'Invalid photo path')
        if local(name).is_file():
            raw[name] = local(name).read_bytes()
            changes[name] = None

    key = person['id']
    dots = state['geo']['dots']
    if key not in dots:
        return
    lines = text[MAP].splitlines()
    prefix = 'window.ASIAN_MAP.dots[' + dump(key) + ']'
    lines = [line for line in lines if not line.strip().startswith(prefix)]
    base, coords = lines[0].split('"dots":', 1)
    original = json.loads(coords[:-2])
    if key in original:
        del original[key]
        lines[0] = base + '"dots":' + json.dumps(original, separators=(',', ':')) + '};'
    # Keep the city anchor for profiles relying on automatic positioning.
    def city(p):
        return ''.join(p['place'].lower().split())
    nearby = [p['id'] for p in remaining if city(p) == city(person)]
    if nearby and not any(i in dots for i in nearby):
        lines.append('window.ASIAN_MAP.dots[' + dump(nearby[0]) + ']=' + dump(dots[key]) + ';')
    replace(MAP, '\n'.join(lines) + '\n')


def prepare(form, deleting=False):
    raw, text, data, state = snapshot()
    require(form['revision'] == state['revision'], '文件已变更，请先导出草稿并刷新 / Files changed. Export your draft and reload.')
    people = data['people']
    if deleting:
        matches = [v for v in people if v['id'] == form['original']]
        require(len(matches) == 1, 'Invalid profile ID')
        form = dict(person=matches[0], parts={'zh': [], 'en': []}, aliases=[], point=None,
                    generated=data['generated'], images={})
        warnings = []
    else:
        warnings = validate(form, state)
    p = form['person']
    key = p['id']
    changes = {}
    def replace(f, s):
        if s != text[f]:
            changes[f] = (s.replace('\n', '\r\n') if b'\r\n' in raw[f] else s).encode('utf8')

    others = {m['url'] for v in people if v['id'] != key for m in v['media']}
    if deleting:
        people.remove(p)
        form['fold'] = others.intersection(state['headlines'])
        remove_assets(p, people, state, text, raw, changes, replace)
    elif form['original']:
        i = next(i for i, v in enumerate(people) if v['id'] == key)
        people[i] = p
        people.sort(key=lambda v: v['year'], reverse=True)
    else:
        i = next((i for i, v in enumerate(people) if v['year'] <= p['year']), len(people))
        people.insert(i, p)
    data['generated'] = form['generated']
    replace(DATA, PREFIX + dump(data, 1) + ';\n')

    rules = state['passages']
    heads = state['headlines']
    source = text[CHOICE]
    if (deleting and key in rules) or rules.get(key, {'zh': [], 'en': []}) != form['parts']:
        if any(form['parts'].values()):
            rules[key] = form['parts']
        else:
            rules.pop(key, None)
        def compact(strings):
            return json.dumps(strings, ensure_ascii=False, separators=(',', ':'))
        blocks = ['    ' + dump(k) + ': {\n      en: ' + compact(v['en']) +
                  ',\n      zh: ' + compact(v['zh']) + '\n    }' for k, v in rules.items()]
        a = source.index('const passages = ') + len('const passages = ')
        b = source.index(';\n\n  const headlines', a)
        source = source[:a] + '{\n' + ',\n'.join(blocks) + '\n  }' + source[b:]
    marked = set(form['fold'])
    urls = {m['url'] for m in p['media']}
    new_heads = [u for u in heads if u not in urls or u in marked]
    new_heads += sorted((marked & urls) - set(heads))
    if new_heads != heads:
        if (set(heads) ^ set(new_heads)) & others:
            warnings.append('折叠设置会影响共用此链接的其他人物 / Shared headline changes affect other profiles')
        a = source.index('const headlines = new Set(') + len('const headlines = new Set(')
        b = source.index(');\n', a)
        source = source[:a] + '[\n    ' + ',\n    '.join(map(dump, new_heads)) + '\n  ]' + source[b:]
    replace(CHOICE, source)
    aliases = state['aliases']
    names = list(dict.fromkeys(s.strip() for s in form['aliases'] if s.strip()))
    if (deleting and key in aliases) or names != aliases.get(key, []):
        if names:
            aliases[key] = names
        else:
            aliases.pop(key, None)
        cfg = text[CONFIG]
        a = cfg.index('{', cfg.index('"aliases":'))
        b = a + json.JSONDecoder().raw_decode(cfg[a:])[1]
        result = cfg[:a] + '{\n' + ',\n'.join('    ' + dump(k) + ': ' + dump(v) for k,v in aliases.items()) + '\n  }' + cfg[b:]
        require(json.loads(result)['aliases'] == aliases, CONFIG)
        replace(CONFIG, result)
    if form['point'] is not None and form['point'] != state['geo']['dots'].get(key):
        line = 'window.ASIAN_MAP.dots[' + dump(key) + ']=' + dump(form['point']) + ';'
        lines = [s for s in text[MAP].splitlines() if not s.startswith(line.split('=')[0] + '=')]
        replace(MAP, '\n'.join(lines+[line]) + '\n')
    for ph in ([] if deleting else p['photos']):
        name = ph['src']
        if name not in form['images']:
            continue
        require(re.fullmatch('photos/editor/' + re.escape(key) + r'-[0-9a-f]{16}\.(jpg|png|webp)', name)
                and not local(name).exists(), 'Invalid or existing image path')
        content = base64.b64decode(form['images'][name], validate=True)
        require(content.startswith((b'\xff\xd8\xff', b'\x89PNG\r\n\x1a\n')) or
                (content[:4] == b'RIFF' and content[8:12] == b'WEBP'), 'Invalid image')
        changes[name] = content
    return raw, changes, warnings


def write_file(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        tmp = Path(f.name)
        f.write(content)
    try:
        os.replace(tmp, path)
    finally:
        tmp.unlink(missing_ok=True)


def commit(raw, changes):
    if not changes:
        return ''
    folder = 'editor/local/' + datetime.now().strftime('%Y%m%d-%H%M%S-%f')
    backup = local(folder)
    backup.mkdir(parents=True)
    for name in changes:
        if name in raw:
            write_file(local(folder + '/' + name), raw[name])
    write_file(backup / 'files.json', dump(list(changes), 2).encode())
    written = []
    try:
        for name, content in changes.items():
            path = local(name)
            require(path.read_bytes() == raw[name] if name in raw else not path.exists(), 'File changed: ' + name)
            if content is None:
                path.unlink()
            else:
                write_file(path, content)
            written.append(name)
    except Exception:
        for name in reversed(written):
            if name in raw:
                write_file(local(name), raw[name])
            else:
                local(name).unlink()
        raise
    return folder


class Handler(BaseHTTPRequestHandler):
    def reply(self, body, mime='application/json', status=200):
        if not isinstance(body, bytes):
            body = dump(body).encode()
        self.send_response(status)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Content-Security-Policy', "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; object-src 'none'; form-action 'none'; frame-ancestors 'self'")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass

    def route(self):
        prefix = '/' + TOKEN + '/'
        require(self.headers.get('Host') == self.server.address and self.path.startswith(prefix), 'Invalid address')
        return unquote(urlsplit(self.path).path[len(prefix):])

    def do_GET(self):
        try:
            path = self.route()
            if path == 'state':
                with LOCK:
                    return self.reply(snapshot()[3])
            if path == LABELS:
                return self.reply(local(LABELS).read_bytes(), 'text/javascript')
            if path.startswith('preview/'):
                _, token, name = path.split('/', 2)
                files = PREVIEWS[token]
                if name == 'index.html':
                    html = local(name).read_text(encoding='utf8')
                    html = re.sub(r'<script\b[^>]*>.*?</script>', lambda m:
                                  m[0] if re.match(r'<script src="[a-z/-]+\.js">', m[0]) else '', html, flags=re.S)
                    html = re.sub(r'<link[^>]*href="https?://[^>]*>', '', html)
                    html = html.replace('<body', '<body data-preview', 1).replace('</body>', '<script src="feedback/feedback.js"></script></body>')
                    return self.reply(html.encode(), 'text/html; charset=utf-8')
                require(name in FILES[:3] or name in ('feedback/feedback.js', 'feedback/feedback.css', LABELS, 'app.js', 'styles.css', 'favicon.svg', 'icon-180.png')
                        or re.fullmatch(r'(coverage|reading-choice|on-this-month)/[\w-]+\.(css|js)', name)
                        or re.fullmatch(r'helvetica-neue-5/[\w.-]+\.otf', name)
                        or name.startswith('photos/'), 'Asset')
                require('..' not in name and '\\' not in name, 'Asset')
                body = files[name] if name in files else local(name).read_bytes()
            elif path.startswith('photos/'):
                require('..' not in path and '\\' not in path, 'Photo')
                name, body = path, local(path).read_bytes()
            else:
                name = 'editor/' + (path or 'index.html')
                require(name in ('editor/index.html', 'editor/editor.js', 'editor/editor.css'), 'Asset')
                body = local(name).read_bytes()
            mime = {'.js':'text/javascript', '.css':'text/css', '.html':'text/html; charset=utf-8'}.get(
                Path(name).suffix, mimetypes.guess_type(name)[0] or 'application/octet-stream')
            self.reply(body, mime)
        except (ValueError, KeyError, OSError, IndexError) as exc:
            self.reply({'error': str(exc)}, status=404)

    def do_POST(self):
        try:
            path = self.route()
            require(path in ('check','preview','save','check-delete','delete') and self.headers.get('Origin') == 'http://' + self.server.address
                    and self.headers.get_content_type() == 'application/json', 'Invalid request')
            size = int(self.headers.get('Content-Length', '0'))
            require(0 < size <= MAX_SIZE, '请减少照片大小 / Request exceeds 32 MB')
            form = json.loads(self.rfile.read(size))
            with LOCK:
                deleting = path in ('check-delete', 'delete')
                raw, changes, warnings = prepare(form, deleting)
                result = dict(files=list(changes), warnings=warnings)
                if deleting:
                    result['removed'] = [name for name, value in changes.items() if value is None]
                    result['proof'] = hashlib.sha256(b'\0'.join(raw.values()) + form['original'].encode()).hexdigest()
                    if path == 'delete':
                        require(form.get('confirm') == form['original'] and form.get('proof') == result['proof'],
                                '请重新确认删除 / Review deletion again')
                if path == 'preview':
                    token = secrets.token_hex(10)
                    PREVIEWS.clear()
                    PREVIEWS[token] = {**raw, **changes}
                    result['url'] = 'preview/' + token + '/index.html'
                if path in ('save', 'delete'):
                    result['backup'] = commit(raw, changes)
                    PREVIEWS.clear()
            self.reply(result)
        except (ValueError, KeyError, OSError, TypeError, AttributeError, IndexError) as exc:
            self.reply({'error': str(exc)}, status=400)


def serve():
    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
        server.address = '127.0.0.1:' + str(server.server_port)
        url = 'http://' + server.address + '/' + TOKEN + '/'
        print('Memorial Editor    ' + url + '\nCtrl+C to stop', flush=True)
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    serve()
