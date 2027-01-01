'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '../docs', file), 'utf8');
const directory = read('explore.html');
const catalogue = read('research.html');
const root = 'https://carya-cmd.github.io/on-human-modeling/';
const entries = [...directory.matchAll(/<li><a href="([^"]+)"/g)].map(m => new URL(m[1], root));
assert.equal(entries.length, 19);
assert.equal(new Set(entries.map(u => u.href)).size, 19);
assert.equal(new Set(entries.map(u => u.pathname.split('/')[1])).size, 5);
for (const url of entries) {
  assert.equal(url.origin, 'https://carya-cmd.github.io');
  if (url.href.startsWith(root)) assert.ok(read(url.pathname.split('/').at(-1)).includes('<h1'));
}
const works = [...catalogue.matchAll(/<li id="record-(\d+)"[^>]*>(.*?)<\/li>/g)];
assert.equal(works.length, 503);
assert.equal(new Set(works.map(r => r[1])).size, 503);
const rows = read('demonstrations.csv').trim().split('\n').slice(1);
const found = new Set();
let direct = 0;
for (const [,id,body] of works) {
  const doi = '10.5281/zenodo.' + id;
  assert.ok(body.includes('href="https://doi.org/' + doi + '"'));
  if (body.includes('class="cat-demo direct"')) direct++;
  for (const [,kind,links] of body.matchAll(/<span class="cat-demo (direct|background)">(.*?)<\/span>/g)) {
    for (const [,url] of links.matchAll(/href="([^"]+)"/g)) {
      assert.equal(new URL(url).origin, 'https://carya-cmd.github.io');
      assert.ok(rows.some(r => r.startsWith(doi + ',') && r.includes(',' + kind + ',') && r.includes(',' + url + ',')), doi);
      found.add(doi + ' ' + url);
    }
  }
}
assert.ok(direct > 0);
assert.ok(catalogue.includes('With a direct demo or results (' + direct + ')'));
assert.equal(found.size, rows.length);
assert.ok(read('sitemap.xml').includes(root+'explore.html'));
console.log('19 directory entries, 503 records and ' + found.size + ' links checked against the publication map.');
