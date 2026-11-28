import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
const config=JSON.parse(await readFile('content/site.json','utf8'));
const paths=config.pages.map(p=>p.path.slice(1)+'index.html').concat(['search.json','search-index.json','sitemap.xml','robots.txt','CNAME']);
const before=await Promise.all(paths.map(p=>readFile(p,'utf8')));
execFileSync(process.execPath,['foundation/build.mjs'],{stdio:'inherit'});
for(let i=0;i<paths.length;i++)if(before[i]!==await readFile(paths[i],'utf8'))throw Error('Stale generated output: '+paths[i]);
for(const path of config.pages){const html=await readFile(path.path.slice(1)+'index.html','utf8');if((html.match(/<h1>/g)||[]).length!==1||html.includes('{{'))throw Error('Invalid document');}
console.log('PASS: deterministic output, shared checksums and document structure.');
const workflow=config.pages.find(page=>page.path==='/release-workflow/'),agreements=config.pages.find(page=>page.path==='/agreements/');
if(!workflow.sections.some(section=>section.id==='submit-studio')||!agreements.sections.some(section=>section.id==='signature'&&section.paragraphs.some(text=>text.includes('Sign agreement'))))throw Error('Missing current release submission and private signing guidance');
if(config.pages.some(page=>page.sections.some(section=>section.paragraphs.some(text=>/No upload portal|No digital-signature provider is configured|signing, payments and payouts are not active yet/.test(text)))))throw Error('Obsolete Studio capability guidance');
for(const path of ['/service-specifications/','/master-ownership-and-costs/']){
  const page=config.pages.find(page=>page.path===path);
  if(!page||page.sections.length<4)throw Error('Missing substantive operational guidance');
  const html=await readFile(path.slice(1)+'index.html','utf8');
  if(!html.includes(page.sections[0].paragraphs[0]))throw Error('Guidance must exist in initial HTML');
}
for(const page of config.pages){
  const html=await readFile(page.path.slice(1)+'index.html','utf8');
  if(!html.includes('rel="canonical" href="'+config.domain+page.path+'"'))throw Error('Invalid canonical');
  if(/Artan\s+Records/.test(html))throw Error('Obsolete public brand spelling');
  if(!html.includes('data-docs-search-open')||!html.includes('data-store-search'))throw Error('Missing shared Docs search');
}
