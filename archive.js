import {initTimeline} from './timeline.js?v=private-editor-1';
const $=s=>document.querySelector(s),page=$('#page'),nav=$('#nav');
const archiveRevision=Date.now().toString(36);
async function json(path){const url=new URL(path,location.href);url.searchParams.set('rev',archiveRevision);const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error(path+': '+r.status);return r.json()}
export async function main(editor=null){
const read=editor?editor.read:json;
const [config,people,manifest]=await Promise.all(['timeline-config.json','data/people.json','data/manifest.json'].map(read));
const files=await Promise.all(manifest.map(read));
const records=files.flat();
const tabs=['Index','Messages','Calls','Mail','Searches','Notes','Calendar'],categories=['All','Personal','Family','Friends','Colleagues','Academic','Students','Other'];
let view='Index',category='All',person='All',expanded=null,query='',day=0,order='asc';
const timeline=initTimeline(config,showDay,records);
function esc(v){return String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function navigation(){nav.innerHTML=tabs.map(t=>'<button data-view="'+t+'" class="'+(t===(view==='Day'?'Index':view)?'on':'')+'">'+t+'</button>').join('')}
function row(r,dayView=false){
let p=r.p?people[r.p]:null,title=p?p[0]:r.title,role=p?p[3]:r.role;
if(p?.[4])for(const entry of p[4])if(entry.from<=r.d)role=entry.role;
let source=p?'<button data-contact="'+r.p+'" class="person" lang="'+p[2]+'">'+esc(title)+'</button>':'<span class="person" lang="'+esc(r.lang||'en')+'">'+esc(title)+'</span>';
let content=r.chat?r.chat.map((m,j)=>'<div class="speech '+(m[1]?'self':'other')+'" title="'+(m[1]?'空条承太郎':esc(title))+'"><time>'+esc(m[0])+'</time><span'+(editor?' data-edit-message="'+j+'" tabindex="0" role="button"':'')+' lang="'+esc(m[3])+'">'+esc(m[2])+'</span></div>').join(''):'<div class="body"'+(editor?' data-edit-body tabindex="0" role="button"':'')+' lang="'+esc(r.lang||'en')+'">'+esc(r.body)+'</div>';
return '<div class="record"'+(editor?' data-edit-record="'+records.indexOf(r)+'"':'')+'><div class="date">'+(dayView?esc(r.t):'<button data-day="'+esc(r.d)+'">'+esc(r.d)+'</button><br>'+(r.chat?'':esc(r.t)))+'</div><div>'+(dayView?'<div style="font-size:7px;opacity:.5;margin-bottom:4px">'+esc(r.type)+'</div>':'')+source+(role?'<div class="role" lang="zh">'+esc(role)+'</div>':'')+(editor?'<button class="sea-record-edit" data-edit-meta>✎ Edit record</button>':'')+'</div><div>'+content+'</div></div>';
}
function compareRecords(a,b){return (order==='desc'?-1:1)*(a.d.localeCompare(b.d)||String(a.t??'').localeCompare(String(b.t??'')))}
function sortControl(){return '<div role="group" aria-label="Chronological order" style="display:flex;align-items:center;gap:12px;font-size:clamp(10px,.8cqw,13px);white-space:nowrap"><span style="color:var(--muted)">Order</span>'+[['asc','Oldest first ↑'],['desc','Newest first ↓']].map(([key,label])=>'<button data-order="'+key+'" aria-pressed="'+(order===key)+'" style="padding:3px 0;'+(order===key?'border-bottom:1px solid var(--ink);':'color:var(--muted);border-bottom:1px solid transparent;')+'">'+label+'</button>').join('')+'</div>'}
function sortBar(count=true){return '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px">'+(count?'<div class="meta" id="count" style="margin:0"></div>':'<span></span>')+'<div id="sort-control">'+sortControl()+'</div></div>'}
function columns(v){let label={Messages:'CORRESPONDENT',Calls:'CALLER',Mail:'SENDER',Searches:'SOURCE',Notes:'TITLE',Calendar:'EVENT',Day:'SOURCE'}[v]||'SOURCE';return '<div class="cols"><span>'+(v==='Day'?'TIME':'DATE')+'</span><span>'+label+'</span><span>RECORD</span></div>'}
function directory(){
let host=$('#cats');if(!host)return;
host.innerHTML=categories.map(c=>'<div class="cat '+(category===c?'on':'')+'" data-group="'+c+'"><button data-cat="'+c+'">'+c+'</button>'+(c==='All'?'':'<button class="arrow" data-expand="'+c+'" aria-label="Expand '+c+'" aria-expanded="'+(expanded===c)+'">'+(expanded===c?'⌃':'⌄')+'</button>')+'</div>').join('');
if(expanded){
let anchor=[...host.children].find(e=>e.dataset.group===expanded),menu=document.createElement('div');menu.className='dropdown';
menu.style.left=Math.max(0,Math.min(anchor.offsetLeft,host.clientWidth-190))+'px';menu.style.top=anchor.offsetTop+anchor.offsetHeight+5+'px';
let a=Object.entries(people).filter(([k,p])=>p[1]===expanded).sort((a,b)=>a[1][0].localeCompare(b[1][0]));
menu.innerHTML='<button data-all="'+expanded+'" style="border-bottom:1px solid #ffffff25;margin-bottom:5px;padding-bottom:8px;font-style:italic">All correspondents <span style="float:right;opacity:.5">'+a.length+'</span></button>'+a.map(([k,p])=>'<button data-contact="'+k+'"><span lang="'+p[2]+'">'+esc(p[0])+'</span><small lang="zh">'+esc(p[3])+'</small></button>').join('');host.appendChild(menu);
}}
function list(){
if(view==='Messages')directory();let sel=$('#selection');
if(sel){sel.hidden=person==='All';if(person!=='All'){let p=people[person];sel.innerHTML='<span style="color:var(--muted)">'+category+' / </span><span lang="'+p[2]+'">'+esc(p[0])+'</span> <span lang="zh" style="font-size:7.5px;color:var(--muted);margin-left:7px">'+esc(p[3])+'</span><button data-clear="1" style="margin-left:10px;opacity:.65" aria-label="Clear contact filter">×</button>'}}
let a=records.filter(r=>r.type===view&&(view!=='Messages'||((category==='All'||people[r.p]?.[1]===category)&&(person==='All'||r.p===person)))&&JSON.stringify([r,people[r.p]]).toLowerCase().includes(query.toLowerCase())).sort(compareRecords);
$('#sort-control').innerHTML=sortControl();$('#count').textContent=String(a.length).padStart(2,'0')+' records';$('#list').innerHTML=a.length?a.map(r=>row(r)).join(''):'<div class="empty">No matching records.</div>';
}
function showDay(i,fromTimeline=false){
day=Math.max(0,Math.min(timeline.end,i));view='Day';expanded=null;
if(!fromTimeline)timeline.jump(day);timeline.hide();page.hidden=false;navigation();
let d=timeline.fmt(day),a=records.filter(r=>r.d===d).sort(compareRecords);
page.innerHTML='<button data-view="Index" style="font-size:8px;opacity:.7">← Index</button><div class="dayhead"><div class="heading">'+d+'</div><div><button data-prev="1" aria-label="Previous day">‹</button><button data-next="1" aria-label="Next day">›</button></div></div><div style="font-size:8px;font-style:italic;opacity:.6;margin-bottom:22px">'+timeline.dt(day).toLocaleDateString('en-US',{weekday:'long',timeZone:'UTC'})+'</div>'+sortBar(false)+columns('Day')+(a.length?a.map(r=>row(r,true)).join(''):'<div class="empty">No records in this study.</div>');page.scrollTop=0;
}
function show(v){
timeline.select(-1);view=v;category='All';person='All';expanded=null;query='';navigation();
if(v==='Index'){page.hidden=true;timeline.show();return}timeline.hide();page.hidden=false;
let titles={Messages:'Correspondence',Calls:'Call history',Mail:'Mail',Searches:'Search history',Notes:'Notes',Calendar:'Calendar'};
page.innerHTML='<div class="head"><div class="heading">'+titles[v]+'</div><label class="search"><svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="#a6b0cf"><circle cx="6" cy="6" r="4"/><path d="M9 9l5 5"/></svg><input id="q" type="search" placeholder="Find in archive..." aria-label="Find in archive"></label></div>'+(v==='Messages'?'<div class="cats" id="cats"></div><div class="selection" id="selection"></div>':'') +sortBar()+columns(v)+'<div id="list"></div>';
$('#q').oninput=e=>{query=e.target.value;expanded=null;list()};list();page.scrollTop=0;
}
$('#stage').addEventListener('click',e=>{
let b=e.target.closest('button');
if(b?.dataset.order){order=b.dataset.order;if(view==='Day')showDay(day,true);else{list();page.scrollTop=0}return}
if(b?.dataset.expand){expanded=expanded===b.dataset.expand?null:b.dataset.expand;directory();return}
if(b?.dataset.view){show(b.dataset.view);return}
if(b?.dataset.day){showDay(timeline.index(b.dataset.day));return}
if(b?.dataset.prev){showDay(day-1);return}
if(b?.dataset.next){showDay(day+1);return}
if(b?.dataset.contact){let key=b.dataset.contact;if(view!=='Messages')show('Messages');person=key;category=people[key][1];expanded=null;list();return}
if(b?.dataset.cat){category=b.dataset.cat;person='All';expanded=null;list();return}
if(b?.dataset.all){category=b.dataset.all;person='All';expanded=null;list();return}
if(b?.dataset.clear){person='All';expanded=null;list();return}
if(expanded&&!e.target.closest('.dropdown')){expanded=null;directory()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){expanded=null;directory();$('#jump').hidden=true}});
$('#menu').onclick=()=>{$('#jump').hidden=!$('#jump').hidden};
$('#jumpDate').min=config.start;$('#jumpDate').max=config.end;$('#jumpDate').value=config.start;
$('#go').onclick=()=>{let i=timeline.index($('#jumpDate').value);if(Number.isFinite(i)){show('Index');timeline.jump(i,true);$('#jump').hidden=true}};
show('Index');
if(editor)editor.mount({files,manifest,people,config,records,current:()=>({view,date:timeline.fmt(day)}),refresh(){
const scroll=page.scrollTop;records.splice(0,records.length,...files.flat());timeline.refresh();
if(view==='Day')showDay(day,true);else if(view!=='Index')list();page.scrollTop=scroll;
}});
}
if(!document.getElementById('sea-admin-login'))main().catch(e=>{page.hidden=false;page.textContent='Unable to load archive: '+e.message;console.error(e)});

