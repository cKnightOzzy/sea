export function initTimeline(c,open,records=[]){
const axis=document.querySelector('#axis'),stage=document.querySelector('#stage'),preview=document.querySelector('#preview'),year=document.querySelector('#year');
const base=Date.parse(c.start),end=Math.round((Date.parse(c.end)-base)/86400000),A=c.axis;
const step=9.921875,counts=new Map();
for(const r of records){const key=String(r.d).replace(/-/g,'.');counts.set(key,(counts.get(key)||0)+1)}
let maxCount=Math.max(1,...counts.values());const maxHeight=Math.min(A-86,570-A-70);
// B: an irregular, continuous swell, scaled by the actual daily record count.
const swell=i=>Math.sin(i*.26+.9*Math.sin(i*.09))*.72+Math.sin(i*.53)*.22;
const heightFor=i=>{
  const n=counts.get(fmt(i))||0;
  const baseHeight=10+(maxHeight-10)*Math.sqrt(n/maxCount);
  const envelope=(95+23*Math.sin(i*.13))/118*(.8+.2*Math.cos(i*2.3));
  const raw=baseHeight*swell(i)/.94*envelope;
  // Boost the visible swell while smoothly keeping peaks within page margins.
  return -maxHeight*Math.tanh(1.95*raw/maxHeight);
};
const months=['Jan.','Feb.','Mar.','Apr.','May','Jun.','Jul.','Aug.','Sep.','Oct.','Nov.','Dec.'];
let offset=0,hover=-1,rect=null,nodes=[],timer,down=false,moved=false,start=0,last=0,pressed=null;
const dt=i=>new Date(base+i*86400000),fmt=i=>dt(i).toISOString().slice(0,10).replace(/-/g,'.'),index=d=>Math.round((Date.parse(d.replace(/\./g,'-'))-base)/86400000);
const xFor=i=>14+i*step;
function clamp(){offset=Math.max(0,Math.min(Math.max(0,xFor(end)-940),offset))}
function render(){
const deathIndex=index('2039.02.24'),deathX=xFor(deathIndex)-offset;
let s='';
for(let x=0;x<1000;x+=8){
const sagAt=v=>A+20*Math.exp(-Math.pow(v-deathX,2)/(2*55*55));
const fadeT=Math.max(0,Math.min(1,(x+4-deathX)/180));
const axisOpacity=.72+(.18-.72)*fadeT;
s+='<line x1="'+x+'" x2="'+(x+8)+'" y1="'+sagAt(x)+'" y2="'+sagAt(x+8)+'" stroke="#6372a3" stroke-opacity="'+axisOpacity+'" stroke-width="'+c.lineWidth+'"/>';
}
nodes=[];const labels=[];let firstVisible=null,first=Math.max(0,Math.floor((offset-14-50)/step));
for(let i=first;i<=Math.min(end,first+Math.ceil(1100/step));i++){
let x=xFor(i)-offset;if(x< -50||x>1000)continue;if(x>=0&&firstVisible===null)firstVisible=i;
let amp=heightFor(i),baseY=A+20*Math.exp(-Math.pow(x-deathX,2)/(2*55*55)),y=baseY+amp,direction=amp<0?-1:1,d=dt(i).getUTCDate(),m=dt(i).getUTCMonth();
const fadeT=i<=deathIndex?0:Math.min(1,(i-deathIndex)/45),stemOpacity=.82+(.18-.82)*fadeT;
if(d===1||i===0)s+='<g style="pointer-events:none"><line x1="'+x+'" x2="'+x+'" y1="'+(baseY-6)+'" y2="'+(baseY+7)+'" stroke="#eeeae0" opacity="'+(.65*stemOpacity/.82)+'" stroke-width=".7"/><text x="'+(x+5)+'" y="'+(baseY-direction*16)+'" font-size="10" fill="#eeeae0" opacity="'+(.85*stemOpacity/.82)+'" font-style="italic">'+months[m]+(m===0&&d===1?' '+dt(i).getUTCFullYear():'')+'</text></g>';
if(!counts.get(fmt(i)))continue;
const ly=y+(y<A?-7:12),fs=c.labelSize*.8;
const box={left:x-fs,right:x+fs,top:ly-fs,bottom:ly+2};
const isDeathDay=fmt(i)==='2039.02.24';
const showLabel=isDeathDay||(d===1||d%5===0)&&Math.abs(amp)>20&&!labels.some(b=>box.left<b.right&&box.right>b.left&&box.top<b.bottom&&box.bottom>b.top);
if(showLabel)labels.push(box);
nodes.push({i,x,y,ly,showLabel});
s+='<g class="node" data-i="'+i+'"><line x1="'+x+'" x2="'+x+'" y1="'+baseY+'" y2="'+y+'" stroke="#6372a3" opacity="'+stemOpacity+'" stroke-width="'+c.lineWidth+'"/><circle cx="'+x+'" cy="'+y+'" r="1.05" fill="#eeeae0" opacity="'+stemOpacity+'"/><text x="'+x+'" y="'+ly+'" text-anchor="middle" font-size="'+fs+'" fill="#eeeae0" opacity="'+(showLabel?.88*stemOpacity/.82:0)+'" pointer-events="none">'+String(d).padStart(2,'0')+'</text><rect x="'+(x-step/2)+'" y="'+(y-8)+'" width="'+step+'" height="16" fill="transparent"/></g>';
}
axis.innerHTML=s;if(firstVisible!==null)year.textContent=dt(firstVisible).getUTCFullYear();
}
function highlight(){
axis.querySelectorAll('[data-i]').forEach(g=>{
let i=Number(g.dataset.i),n=nodes.find(v=>v.i===i),on=i===hover;if(!n)return;
let labelHit=rect&&n.x+24>rect.x&&n.x<rect.x+rect.w&&n.y+7>rect.y&&n.y-7<rect.y+rect.h;
let stemHit=rect&&n.x>rect.x&&n.x<rect.x+rect.w&&Math.max(n.y,A)>rect.y&&Math.min(n.y,A)<rect.y+rect.h;
let line=g.querySelector('line'),circle=g.querySelector('circle'),text=g.querySelector('text');
line.setAttribute('stroke',on?'#eeeae0':'#6372a3');line.setAttribute('opacity',on?1:stemHit?.18:.8);line.setAttribute('stroke-width',on?1.1:c.lineWidth);circle.setAttribute('r',on?2.1:1.05);circle.setAttribute('opacity',on?1:labelHit?.15:.8);text.setAttribute('opacity',on?1:!n.showLabel?0:labelHit?.15:.82);
});
}
function select(i){
if(i===hover)return;hover=i;clearInterval(timer);
if(i<0){preview.style.display='none';rect=null;highlight();return}
let n=nodes.find(v=>v.i===i);if(!n){hover=-1;preview.style.display='none';rect=null;highlight();return}
let w=stage.clientWidth,h=stage.clientHeight,sx=w/1000,sy=h/570,px=n.x*sx,py=n.y*sy,t=fmt(i);
preview.style.display='block';preview.textContent=t+'|';let pw=preview.offsetWidth,ph=preview.offsetHeight;
let candidates=[{x:px+14,y:py+12},{x:px-pw-14,y:py+12},{x:px+14,y:py-ph-12},{x:px-pw-14,y:py-ph-12}];
function score(p){let a=p.x<10||p.x+pw>w-10||p.y<h*.14||p.y+ph>h-25?10000:0;
for(let v of nodes){let x=v.x*sx,y=v.y*sy;if(x+24*sx>p.x-4&&x<p.x+pw+4&&y+7*sy>p.y&&y-7*sy<p.y+ph)a+=v.i===i?500:1}return a}
candidates.sort((a,b)=>score(a)-score(b));let p=candidates[0];p.x=Math.max(10,Math.min(w-pw-10,p.x));p.y=Math.max(h*.14,Math.min(h-ph-25,p.y));
preview.style.left=p.x+'px';preview.style.top=p.y+'px';rect={x:(p.x-5)/sx,y:(p.y-3)/sy,w:(pw+10)/sx,h:(ph+6)/sy};highlight();
let j=0;preview.innerHTML='<span class="cursor">|</span>';timer=setInterval(()=>{preview.innerHTML=t.slice(0,++j)+'<span class="cursor">|</span>';if(j>=t.length)clearInterval(timer)},24);
}
function get(e){let n=e.target.closest?.('[data-i]');return n?Number(n.dataset.i):null}
function jump(i,showPreview=false){select(-1);i=Math.max(0,Math.min(end,i));offset=xFor(i)-500;clamp();render();if(showPreview)select(i)}
axis.onpointermove=e=>{if(down){if(Math.abs(e.clientX-start)>4)moved=true;if(moved){select(-1);offset-=(e.clientX-last)*1000/stage.clientWidth;clamp();render();axis.style.cursor='grabbing'}last=e.clientX;return}let i=get(e);select(i===null?-1:i)};
axis.onpointerleave=()=>{if(!down)select(-1)};
axis.onpointerdown=e=>{if(e.button!==0)return;down=true;moved=false;start=last=e.clientX;pressed=get(e);axis.setPointerCapture(e.pointerId)};
axis.onpointerup=()=>{down=false;axis.style.cursor='default';if(!moved&&pressed!==null)open(pressed,true);pressed=null};
axis.onpointercancel=()=>{down=false;pressed=null;axis.style.cursor='default'};
axis.addEventListener('wheel',e=>{e.preventDefault();select(-1);offset+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*1000/stage.clientWidth;clamp();render()},{passive:false});
axis.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();let i=Math.max(0,Math.min(end,(hover<0?(nodes.find(n=>n.x>=0)?.i??0):hover)+(e.key==='ArrowRight'?1:-1)));jump(i,true)}else if(e.key==='Enter'&&hover>=0)open(hover,true)};
new ResizeObserver(()=>{if(!axis.hidden&&!axis.hasAttribute('hidden')){select(-1);render()}}).observe(stage);
return {dt,fmt,index,end,jump,render,select,refresh(){counts.clear();for(const r of records){const key=String(r.d).replace(/-/g,'.');counts.set(key,(counts.get(key)||0)+1)}maxCount=Math.max(1,...counts.values());if(!axis.hasAttribute('hidden'))render()},show(){axis.removeAttribute('hidden');year.hidden=false;render()},hide(){select(-1);axis.setAttribute('hidden','');year.hidden=true}};
}
