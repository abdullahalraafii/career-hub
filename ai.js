(()=>{
const $=s=>document.querySelector(s),E=esc,uid=()=>Math.random().toString(36).slice(2,9);
const CFG=()=>{try{return JSON.parse(localStorage.getItem('rafi-ai'))||{}}catch(e){return{}}};
const PAGES='overview,opportunities,applications,research,network,documents,readiness,timeline,skills,admin,settings,match,pi,lab,ver,week,inbox,cloud'.split(',');
const arr=c=>Array.isArray(db[c])?db[c]:Array.isArray(db.v2?.[c])?db.v2[c]:null;
const COLS=()=>[...Object.keys(schemas).filter(k=>Array.isArray(db[k])),'man','lit','exp','ver','week'];
const TOOLS=[
{name:'navigate',description:'Open a page of the website for the user.',input_schema:{type:'object',properties:{page:{type:'string',enum:PAGES}},required:['page']}},
{name:'summary',description:'Get counts, the next deadlines across the workspace and this week\'s planner tasks.',input_schema:{type:'object',properties:{}}},
{name:'list_records',description:'List records (max 25) of a collection, optionally filtered by a text query.',input_schema:{type:'object',properties:{collection:{type:'string'},query:{type:'string'}},required:['collection']}},
{name:'add_record',description:'Add a record. Use the field names listed in the system prompt. Dates are YYYY-MM-DD.',input_schema:{type:'object',properties:{collection:{type:'string'},fields:{type:'object'}},required:['collection','fields']}},
{name:'update_record',description:'Update fields of an existing record by id.',input_schema:{type:'object',properties:{collection:{type:'string'},id:{type:'string'},fields:{type:'object'}},required:['collection','id','fields']}},
{name:'delete_record',description:'Delete a record by id. The user is asked to confirm.',input_schema:{type:'object',properties:{collection:{type:'string'},id:{type:'string'}},required:['collection','id']}},
{name:'plan_week',description:'Add tasks to the weekly planner.',input_schema:{type:'object',properties:{tasks:{type:'array',items:{type:'object',properties:{date:{type:'string'},text:{type:'string'}},required:['date','text']}}},required:['tasks']}}];
const lab=(c,r)=>r.title||r.name||r.program||r.university||r.text||r.id;
const sys=()=>`You are the built-in assistant of "Rafi Research & Career OS", a personal career tracker website. You can read and change the user's data with tools and open pages for them. Today is ${todayISO()}.
User profile: ${JSON.stringify(db.profile)}. Research interests: ${db.v2?.int}.
Collections and their fields: ${Object.entries(schemas).filter(([k])=>Array.isArray(db[k])).map(([k,f])=>k+': '+f.map(x=>x[0]).join(', ')).join(' | ')} | man: title,journal,stage,due,note | lit: title,link,tags,stage,note | exp: date,proj,tool,result,note | ver: type,prog,ver,stage,link,note | week: date,text.
Rules: act with tools instead of describing steps. Never invent deadlines, funding or eligibility; if unknown leave blank and tell the user to verify on the official page. Look up records with list_records before updating or deleting. Keep replies short and practical, with bullet points where useful.`;
let H=[],SNAP=null,DIRTY=false,BUSY=false;
const say=(c,t)=>{const m=document.createElement('div');m.className=c;m.innerHTML=t;$('#aim').appendChild(m);$('#aim').scrollTop=1e9};
const md=s=>E(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^[-*] /gm,'• ').replace(/\n/g,'<br>');
function run(n,i){
 if(n=='navigate'){go(i.page);say('ac','Opened '+i.page);return{ok:true}}
 if(n=='summary'){const t=[...db.opportunities.map(o=>[o.title,o.deadline]),...db.applications.map(o=>[o.program||o.university,o.deadline]),...db.tasks.filter(o=>o.status!='Complete').map(o=>[o.title||o.task||o.name,o.deadline])].filter(x=>x[1]&&days(x[1])>=0).sort((a,b)=>a[1].localeCompare(b[1])).slice(0,10);return{counts:Object.fromEntries(COLS().map(c=>[c,arr(c).length])),next_deadlines:t,week_tasks:(db.v2.week||[]).filter(w=>w.date>=todayISO()).slice(0,15)}}
 const a=arr(i.collection);if(!a)return{error:'Unknown collection. Valid: '+COLS().join(', ')};
 if(n=='list_records'){const q=(i.query||'').toLowerCase();return a.filter(r=>!q||JSON.stringify(r).toLowerCase().includes(q)).slice(0,25).map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,String(v).slice(0,160)])))}
 if(n=='add_record'){const o={id:'A'+uid(),...i.fields};a.unshift(o);DIRTY=1;save();render();say('ac','Added to '+i.collection+': '+E(lab(i.collection,o)));return{ok:true,id:o.id}}
 if(n=='update_record'){const r=a.find(x=>x.id==i.id);if(!r)return{error:'No record with that id'};Object.assign(r,i.fields);DIRTY=1;save();render();say('ac','Updated '+i.collection+': '+E(lab(i.collection,r)));return{ok:true}}
 if(n=='delete_record'){const r=a.find(x=>x.id==i.id);if(!r)return{error:'No record with that id'};if(!confirm('The assistant wants to delete: '+lab(i.collection,r)+'. Allow?')){say('ac w','Delete declined');return{error:'User declined'}}a.splice(a.indexOf(r),1);DIRTY=1;save();render();say('ac w','Deleted: '+E(lab(i.collection,r)));return{ok:true}}
 if(n=='plan_week'){i.tasks.forEach(t=>db.v2.week.push({id:'A'+uid(),date:t.date,text:t.text}));DIRTY=1;save();render();say('ac','Added '+i.tasks.length+' tasks to the weekly planner');return{ok:true}}
 return{error:'Unknown tool'}}
async function call(){const c=CFG(),r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':c.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:c.model||'claude-sonnet-5-5',max_tokens:1500,system:sys(),tools:TOOLS,messages:H})}),j=await r.json();if(!r.ok)throw new Error(j.error?.message||'Request failed ('+r.status+')');return j}
async function send(t){if(BUSY||!t.trim())return;if(!CFG().key){$('#ais').classList.add('show');return say('am a','Add your Anthropic API key with the gear button first.')}
 BUSY=1;if(H.length>40)H=[];SNAP=structuredClone(db);DIRTY=false;say('am u',E(t));H.push({role:'user',content:t});say('am a" id="ait','Thinking…');
 try{for(let k=0;k<6;k++){const j=await call();$('#ait')?.remove();H.push({role:'assistant',content:j.content});j.content.filter(b=>b.type=='text'&&b.text.trim()).forEach(b=>say('am a',md(b.text)));
  const tu=j.content.filter(b=>b.type=='tool_use');if(!tu.length)break;H.push({role:'user',content:tu.map(b=>({type:'tool_result',tool_use_id:b.id,content:JSON.stringify(run(b.name,b.input||{})).slice(0,6000)}))});say('am a" id="ait','Thinking…')}}
 catch(e){$('#ait')?.remove();say('am a','Something went wrong: '+E(e.message));H=[]}
 $('#ait')?.remove();BUSY=0;$('#aiu').style.display=DIRTY?'':'none'}
const ui=document.createElement('div');ui.innerHTML=`<button id="aiB">✦ Assistant</button><aside id="ai"><header><b>✦ Career assistant</b><button id="aiu" style="display:none">Undo changes</button><button id="aig">⚙</button><button id="aix">×</button></header><div id="ais"><input class="field" id="aik" type="password" placeholder="Anthropic API key (sk-ant-…)"><input class="field" id="aimo" placeholder="Model (default claude-sonnet-5-5)"><button class="btn primary" id="aiok">Save</button><small style="color:#8a96aa">Stored only in this browser. Use a key with a spend limit and never commit it to GitHub.</small></div><div id="aim"></div><div id="aiq"></div><form id="aif"><input id="aii" placeholder="Ask or tell me what to do…" autocomplete="off"><button>Send</button></form></aside>`;document.body.appendChild(ui);
say('am a',md('Hi! I can manage this whole workspace for you: **add or edit records, plan your week, rank opportunities, track deadlines and draft emails.** Try one of the shortcuts below.'));
$('#aiq').innerHTML=['Plan my week from my deadlines','What is due in the next 30 days?','Add Gates Cambridge to my applications','Draft a first email to a PI'].map(q=>`<button>${q}</button>`).join('');
const tg=o=>$('#ai').classList.toggle('show',o);$('#aiB').onclick=()=>tg(1);$('#aix').onclick=()=>tg(0);$('#aig').onclick=()=>{$('#ais').classList.toggle('show');$('#aik').value=CFG().key||'';$('#aimo').value=CFG().model||''};
$('#aiok').onclick=()=>{localStorage.setItem('rafi-ai',JSON.stringify({key:$('#aik').value.trim(),model:$('#aimo').value.trim()}));$('#ais').classList.remove('show');toast('Assistant settings saved')};
$('#aiu').onclick=()=>{if(SNAP){db=SNAP;SNAP=null;save();render();$('#aiu').style.display='none';say('ac w','Reverted the last assistant changes')}};
$('#aiq').onclick=e=>{if(e.target.tagName=='BUTTON')send(e.target.textContent)};
$('#aif').onsubmit=e=>{e.preventDefault();const i=$('#aii');send(i.value);i.value=''};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key=='j'){e.preventDefault();tg(!$('#ai').classList.contains('show'))}});
function charts(){const cnt=(a,f)=>{const m={};a.forEach(x=>{const k=x[f]||'Not set';m[k]=(m[k]||0)+1});return Object.entries(m)},
 bar=(t,d)=>{const mx=Math.max(1,...d.map(x=>x[1]));return`<div class="panel"><div class="panel-head"><h3>${t}</h3></div>${d.map(([k,v])=>`<div class="bar"><span>${E(k)}</span><i style="width:${v/mx*100}%"></i><b>${v}</b></div>`).join('')||'<div class="empty">No data yet</div>'}</div>`},
 it=[...db.opportunities.filter(o=>o.status!='Rejected').map(o=>[o.title,o.deadline,'opportunities',o.id]),...db.applications.map(o=>[o.program||o.university,o.deadline,'applications',o.id])].filter(x=>x[1]&&days(x[1])>=-5&&days(x[1])<=90);
 const tl=`<div class="panel" style="grid-column:1/-1"><div class="panel-head"><h3>Next 90 days</h3><small>click a dot to open it</small></div><div class="tl">${it.map(([t,d,c,id])=>{const n=days(d);return`<a title="${E(t)} · ${dateFmt(d)}" class="${n<0?'l':n<=14?'s':''}" style="left:${Math.max(0,n)/90*100}%" data-o="${c}:${id}"></a>`}).join('')}${[0,30,60,90].map(n=>`<small style="left:${n/90*100}%">${n?'+'+n+'d':'today'}</small>`).join('')}</div></div>`;
 $('.cc').insertAdjacentHTML('afterend',`<div class="cg2">${bar('Opportunities by status',cnt(db.opportunities,'status'))}${bar('Applications by stage',cnt(db.applications,'status'))}${tl}</div>`);
 document.querySelectorAll('[data-o]').forEach(a=>a.onclick=()=>{const[c,id]=a.dataset.o.split(':');openForm(c,id)})}
const R1=render;render=function(){R1();if(currentPage=='overview'&&$('.cc'))charts()};
render();
})();
