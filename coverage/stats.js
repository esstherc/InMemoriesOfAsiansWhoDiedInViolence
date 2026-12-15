// Rebuild the legacy tally and overall fields before any page reads them.
(function (data) {
  "use strict";
  const mainstream = new Set(["national", "local_tv", "local_news"]);
  const cases = new Set();
  const outlets = new Map();

  for (const person of data.people) {
    const incident = person.incident + "|" + person.place;
    cases.add(incident);
    const counts = new Map();
    const community = new Set();
    if (!person.media) person.media = [];
    for (const { outlet, kind } of person.media) {
      if (kind === "community") community.add(outlet);
      if (!mainstream.has(kind)) continue;
      counts.set(outlet, (counts.get(outlet) || 0) + 1);
      if (!outlets.has(outlet)) {
        outlets.set(outlet, { outlet, kind, cases: new Set(), tracked: new Set() });
      }
      const entry = outlets.get(outlet);
      entry.cases.add(incident);
      // Qualify on one profile first, then count that incident only once.
      if (counts.get(outlet) >= 2) entry.tracked.add(incident);
    }
    const names = [...counts.keys()].sort();
    person.tally = {
      mainstream: names.length,
      mainstream_outlets: names,
      tracked: names.filter(name => counts.get(name) >= 2),
      community: [...community].sort(),
      total: person.media.length
    };
  }

  data.overall = {
    people: data.people.length,
    cases: cases.size,
    outlets: Array.from(outlets.values(), entry => ({
      outlet: entry.outlet, kind: entry.kind,
      cases: entry.cases.size, tracked: entry.tracked.size
    })).sort((a, b) => b.cases - a.cases || b.tracked - a.tracked || (a.outlet < b.outlet ? -1 : 1))
  };
})(window.ASIAN_DATA);
