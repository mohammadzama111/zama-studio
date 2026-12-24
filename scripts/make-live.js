// Stamps data/live.json with the build time.
//
// The panel shows that file as "kya chal raha hai abhi". The agents and queue in it are
// written by hand by the hub agent, so the one thing that must never be stale is the time:
// it is set here, at build time, and the page prints it next to the section title.
const fs = require('fs');
const path = require('path');
const p = path.join(__dirname, '../data/live.json');
const d = JSON.parse(fs.readFileSync(p, 'utf8'));
d.generated_at = new Date().toISOString();
fs.writeFileSync(p, JSON.stringify(d, null, 1) + '\n');
console.log('make-live: generated_at ' + d.generated_at);
