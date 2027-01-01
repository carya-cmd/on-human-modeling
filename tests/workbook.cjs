// Run from any directory with Node.js 18 or later. No network access required.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFileSync, readdirSync} = require('node:fs');
const {join} = require('node:path');

const root = join(__dirname,'../docs');
const get = name => readFileSync(join(root, name), 'utf8');
const file = 'On_Human_Modeling_Six_Interactive_Experiments.pdf';
const pdf = readFileSync(join(root, file));
const site = 'https://carya-cmd.github.io/on-human-modeling/';
const digest = createHash('sha256').update(pdf).digest('hex');
assert.equal(digest,'585f271532bfaeee6cdc6b33d5f21090fa604ada301edfffad3f563b45339a6a');
assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
const html = get('workbook.html');
const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
assert.equal(data.author.name,'Alexandra Cary');
assert.equal(data.encoding.contentUrl,site+file);
assert.equal(data.encoding.contentSize,pdf.length+' bytes');
assert.equal(data.hasPart.length,6);
assert.equal(data.numberOfPages,20);
assert.ok(html.includes('name="citation_pdf_url" content="'+site+file+'"'));
for (const resource of ['workbook.html',file]) {
  assert.ok(get('sitemap.xml').includes('<loc>'+site+resource+'</loc>'));
}
for (let i=0;i<6;i++) {
  assert.ok(html.includes('href="'+file+'#page='+(2*i+2)+'"'));
}
const pages = readdirSync(root).filter(p=>p.endsWith('.html'));
for(const name of pages) {
  const links = get(name).match(/<a [^>]*\bdownload="[^"]+"[^>]*type="application\/pdf"[^>]*>/g) || [];
  assert.ok(links.length>0,name);
  for(const a of links) {
    assert.ok(a.includes('href="'+file+'"') && a.includes('download="'+file+'"'),name);
  }
}
console.log('Verified PDF, download links on '+pages.length+' pages, six case links, sitemap and citation metadata.');
