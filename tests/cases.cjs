// Independent reference table for the four questions per case.
// The first two answers concern the fiction. The last two concern the source record.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const table = [
  // Slug, key, primary paper, documentary source
  ['index', 'BCCB', '24704087', 'openai.com/safety-alignment/'],
  ['authority', 'CABA', '25793658', 'washingtonpost.com/technology/'],
  ['evidence', 'ACCB', '25205473', 'educationendowmentfoundation.org.uk/'],
  ['association', 'CBBA', '25676593', 'announcements.asx.com.au/'],
  ['capacity', 'CBAC', '24156545', 'dig.abclocal.go.com/'],
  ['independence', 'CABA', '25829387', 'minesafety.wv.gov/']
];
for (const [slug, key, doi, source] of table) {
  const html = readFileSync(join(__dirname, '../docs', slug + '.html'), 'utf8');
  const blocks = [...html.matchAll(/<fieldset class="question" id="q(\d)" data-key="([ABC])">([\s\S]*?)<\/fieldset>/g)];
  assert.equal(blocks.length,4,slug);
  assert.equal(blocks.map(m=>m[2]).join(''),key,slug);
  for (const [i, field] of blocks.entries()) {
    const n = i + 1;
    assert.equal(field[1], String(n));
    const choices = [...field[3].matchAll(/name="q(\d)" value="([ABC])"[\s\S]*?<span>([^<]+)<\/span>/g)];
    assert.deepEqual(choices.map(m=>m[1]+m[2]), ['A','B','C'].map(letter=>n+letter));
    const answer = choices.find(m=>m[2]===key[i])[3];
    assert.ok(html.includes('<h3>'+key[i]+' · '+answer+'</h3>'), slug+' '+n);
  }
  assert.equal((html.match(/class="finding"/g)||[]).length,4);
  assert.equal((html.match(/<textarea/g)||[]).length,2);
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(data.author.name,'Alexandra Cary');
  assert.equal(data.citation[0],'https://doi.org/10.5281/zenodo.'+doi);
  assert.ok(data.citation.some(url=>url.includes(source)));
  for (const link of data.citation) assert.ok(html.includes('href="'+link+'"'),link);
  assert.ok(html.includes('id="results" aria-labelledby="total" hidden'));
}
console.log('Six cases passed. Verified 24 answers, 72 options and the presence of documentary sources and paper links.');
