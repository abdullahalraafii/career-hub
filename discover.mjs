import fs from 'node:fs';
const feeds=JSON.parse(fs.readFileSync('feeds.json','utf8')),want=/scholarship|fellowship|phd|doctoral|internship|studentship|funded|stipend/i;
const tag=(s,t)=>((s.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`,'i'))||[])[1]||'').replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const out=[];
for(const f of feeds){try{const r=await fetch(f.url,{headers:{'user-agent':'rafi-career-os/2.0'}});if(!r.ok)throw new Error('HTTP '+r.status);const x=await r.text();
for(const it of x.split(/<item[\s>]|<entry[\s>]/i).slice(1)){const title=tag(it,'title'),url=tag(it,'link')||(it.match(/href="([^"]+)"/)||[])[1]||'',summary=tag(it,'description')||tag(it,'summary');if(want.test(title+' '+summary))out.push({title,url,source:f.name,date:tag(it,'pubDate')||tag(it,'updated'),summary:summary.slice(0,400)})}}catch(e){console.error(f.name,e.message)}}
const seen=new Set(),items=out.filter(o=>o.url&&!seen.has(o.url)&&seen.add(o.url)).slice(0,200);
fs.writeFileSync('feed-opportunities.json',JSON.stringify({updated:new Date().toISOString(),items},null,1));
console.log(items.length,'items');
