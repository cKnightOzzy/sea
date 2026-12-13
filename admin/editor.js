const repo='/repos/cKnightOzzy/sea';
const ownerId=134630683;
const repoId=1478680313;
const $=s=>document.querySelector(s);
const login=$('#sea-admin-login'), form=$('#sea-login-form'), status=$('#sea-login-status');
let credential='', head='', shaByPath=new Map();
const draftKey='sea-editor-draft-v1';
const copy=v=>JSON.parse(JSON.stringify(v));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
async function api(path,method='GET',payload){
  if(!credential)throw Error('请重新登录。');
  const response=await fetch('https://api.github.com'+path,{
    method,redirect:'error',cache:'no-store',credentials:'omit',
    headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+credential,'X-GitHub-Api-Version':'2022-11-28',...(payload?{'Content-Type':'application/json'}:{})},
    ...(payload?{body:JSON.stringify(payload)}:{})
  });
  if(!response.ok)throw Error('GitHub '+response.status+'：'+({401:'令牌无效或已过期',403:'没有权限，请检查 Contents: Read and write',404:'无法找到仓库或文件',409:'版本冲突，请刷新后重试',422:'GitHub 拒绝操作，请检查分支是否更新'}[response.status]||'请求未完成'));
  return response.json();
}
async function read(path){
  const f=await api(repo+'/contents/'+path.split('/').map(encodeURIComponent).join('/')+'?ref='+encodeURIComponent(head));
  if(f.encoding!=='base64')throw Error('无法读取 '+path);
  const bytes=Uint8Array.from(atob(f.content.replace(/\s/g,'')),c=>c.charCodeAt(0));
  shaByPath.set(path,f.sha);
  return JSON.parse(new TextDecoder().decode(bytes));
}
async function getHead(){return (await api(repo+'/git/ref/heads/main')).object.sha}
form.addEventListener('submit',async e=>{
  e.preventDefault();
  const submit=form.querySelector('button');
  credential=$('#sea-token').value.trim();$('#sea-token').value='';
  if(!credential.startsWith('github_pat_')){credential='';status.textContent='请使用细粒度 Fine-grained token，而非经典令牌。';return}
  submit.disabled=true;status.textContent='正在通过 GitHub 验证身份…';
  try{
    const user=await api('/user');
    if(user.id!==ownerId || user.login.toLowerCase()!=='cknightozzy')throw Error('仅站主 cKnightOzzy 可以使用此编辑器。');
    const r=await api(repo);
    if(r.id!==repoId||r.owner.id!==ownerId||!r.permissions?.push)throw Error('这个令牌没有 sea 仓库写入权限。');
    head=await getHead();
    status.textContent='正在读取最新的档案…';
    const {main}=await import('../archive.js?v=call-archive-1');
    await main({read,mount});
    login.hidden=true;$('#stage').hidden=false;
  }catch(e){credential='';status.textContent=e.message;submit.disabled=false}
});
function el(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
function button(text,fn,cls){const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b}
function mount(ctx){
  const {files,manifest,people,config,records,current,refresh}=ctx;
  let originals=files.map(copy),undo=[],busy=false,storedWarning='';
  const toolbar=el('div',null,'sea-toolbar'),info=el('span','','sea-status');info.setAttribute('role','status');
  const draftChanges=()=>files.flatMap((f,i)=>same(f,originals[i])?[]:[{i,path:manifest[i],sha:shaByPath.get(manifest[i]),data:f}]);
  const saveDraft=()=>{
    try{const changed=draftChanges();if(changed.length){sessionStorage.setItem(draftKey,JSON.stringify({manifest:shaByPath.get('data/manifest.json'),changed}));}else if(!storedWarning)sessionStorage.removeItem(draftKey)}
    catch{storedWarning='浏览器无法保存草稿，关闭页面前请发布。'}
  };
  function update(message=''){
    const n=draftChanges().length;
    info.textContent=message||storedWarning||(n?'草稿 · '+n+' 个文件待发布':'已同步 · 点击正文编辑');
    publish.disabled=busy||!n;undoBtn.disabled=busy||!undo.length;
    addBtn.disabled=busy||storedWarning.startsWith('旧草稿');logout.disabled=busy;discardBtn.hidden=!storedWarning.startsWith('旧草稿');exportBtn.disabled=busy||(!storedWarning&&!n);
  }
  function apply(i,fn){
    if(busy||storedWarning.startsWith('旧草稿'))return;
    const before=copy(files[i]);fn(files[i]);
    if(same(before,files[i]))return;
    undo.push({i,before});refresh();saveDraft();update();
  }
  function locate(record){const i=files.findIndex(f=>f.includes(record));return {i,j:i<0?-1:files[i].indexOf(record)}}
  const addBtn=button('＋ 新增记录',()=>recordDialog(null));
  const undoBtn=button('撤销',()=>{const last=undo.pop();if(!last)return;files[last.i]=last.before;refresh();saveDraft();update('已撤销上一次修改')});
  const publish=button('发布全部',async()=>{
    const changes=draftChanges();
    if(!changes.length||busy)return;
    if(!confirm('将 '+changes.length+' 个文件中的所有草稿提交至 GitHub，并发布到公开网站？'))return;
    busy=true;update('正在检查版本…');
    try{
      const latest=await getHead();
      if(latest!==head)throw Error('仓库有新的提交。草稿已保留，请刷新并重新登录，编辑器会检查是否可以恢复。');
      const parent=await api(repo+'/git/commits/'+head);
      const tree=await api(repo+'/git/trees','POST',{base_tree:parent.tree.sha,tree:changes.map(c=>({path:c.path,mode:'100644',type:'blob',content:JSON.stringify(c.data,null,2)+'\n'}))});
      const commit=await api(repo+'/git/commits','POST',{message:'Edit archive from private editor',tree:tree.sha,parents:[head]});
      await api(repo+'/git/refs/heads/main','PATCH',{sha:commit.sha,force:false});
      head=commit.sha;
      // Obtain new hashes without risking a second write if this network request fails.
      originals=files.map(copy);undo=[];storedWarning='';
      try{sessionStorage.removeItem(draftKey)}catch{}
      const newTree=await api(repo+'/git/trees/'+tree.sha+'?recursive=1').catch(()=>null);
      for(const c of changes){const blob=newTree?.tree?.find(x=>x.path===c.path);if(blob)shaByPath.set(c.path,blob.sha);else shaByPath.delete(c.path)}
      update('已提交 GitHub · '+head.slice(0,7)+'；公开网站部署可能需几分钟');
    }catch(e){update(e.message)}
    finally{busy=false;const msg=info.textContent;update(msg)}
  });
  const exportBtn=button('备份草稿',()=>{
    let data=draftChanges();if(storedWarning){try{const old=JSON.parse(sessionStorage.getItem(draftKey));if(old?.changed?.length)data=old.changed}catch{}}
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const a=el('a');a.href=url;a.download='sea-draft.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  const discardBtn=button('清除冲突草稿',()=>{if(confirm('确认已备份旧草稿，并清除浏览器中的冲突草稿？')){sessionStorage.removeItem(draftKey);storedWarning='';update()}});
  const logout=button('退出',()=>{if(draftChanges().length&&!confirm('草稿将保留在本标签页，退出后需要重新授权。继续？'))return;credential='';location.reload()});
  toolbar.append(info,addBtn,undoBtn,publish,exportBtn,discardBtn,logout);document.body.append(toolbar);

  // The administrator sees controls only after GitHub has verified the owner.
  try{
    const saved=JSON.parse(sessionStorage.getItem(draftKey)||'null');
    if(saved?.changed?.length){
      if(saved.manifest===shaByPath.get('data/manifest.json')&&saved.changed.every(c=>manifest[c.i]===c.path&&shaByPath.get(c.path)===c.sha&&Array.isArray(c.data))){
        for(const c of saved.changed){undo.push({i:c.i,before:copy(files[c.i])});files[c.i]=copy(c.data)}
        refresh();
      }else storedWarning='旧草稿与新版本冲突，未覆盖任何内容。请先备份旧草稿。';
    }
  }catch{storedWarning='无法自动恢复旧草稿。'}
  update();
  window.addEventListener('beforeunload',e=>{if(draftChanges().length){e.preventDefault();e.returnValue=''}});
  function openDialog(title){
    const d=el('dialog',null,'sea-dialog'),f=el('form'),h=el('h2',title),actions=el('div',null,'sea-actions');
    f.append(h);d.append(f);document.body.append(d);
    d.addEventListener('close',()=>d.remove(),{once:true});
    return {d,f,actions,close:()=>d.close(),show(){f.append(actions);d.showModal()},field(label,value,kind='text',opts=[]){
      const l=el('label',label);let n;
      if(kind==='textarea'){n=el('textarea');n.value=value??''}
      else if(kind==='select'){n=el('select');for(const [v,t] of opts){const o=el('option',t);o.value=v;n.append(o)}n.value=value??''}
      else{n=el('input');n.type=kind;n.value=value??''}
      l.append(n);f.append(l);return n;
    },save(fn,label='保存草稿'){
      const b=el('button',label);b.type='submit';actions.append(b,button('取消',()=>d.close()));
      f.addEventListener('submit',e=>{e.preventDefault();if(busy)return;fn()});
    }};
  }
  function messageDialog(r,k,insertAt=null,seed=null){
    const {i,j}=locate(r);if(i<0)return;
    const m=seed||r.chat[k],d=openDialog((insertAt===null?'编辑消息':'新增消息')+' · '+r.d);
    const body=d.field('正文',m[2],'textarea');
    const time=d.field('时间（可留空）',m[0],'time');
    const speaker=d.field('发送者',String(m[1]),'select',[['0',people[r.p]?.[0]||'对方'],['1','空条承太郎']]);
    const lang=d.field('语言',m[3],'select',[['zh','中文'],['ja','日语'],['en','English'],...( ['zh','ja','en'].includes(m[3])?[]:[[m[3],m[3]]])]);
    const value=()=>[time.value,Number(speaker.value),body.value,lang.value];
    d.save(()=>{apply(i,f=>{if(insertAt===null)f[j].chat[k]=value();else f[j].chat.splice(insertAt,0,value())});d.close()});
    if(insertAt===null)for(const [delta,label] of [[0,'上方新增'],[1,'下方新增']])d.actions.append(button(label,()=>{
      const seed=[time.value,Number(speaker.value),'',lang.value];d.close();messageDialog(r,k,k+delta,seed)
    }));
    if(insertAt===null)d.actions.append(button('删除消息',()=>{if(confirm('删除这条消息？')){apply(i,f=>{f[j].chat.splice(k,1);if(!f[j].chat.length)f.splice(j,1)});d.close()}},'sea-danger'));
    d.show();body.focus();
  }
  function bodyDialog(r){
    const {i,j}=locate(r);if(i<0)return;
    const d=openDialog('编辑正文 · '+r.d),body=d.field('正文',r.body,'textarea');
    d.save(()=>{apply(i,f=>{f[j].body=body.value});d.close()});d.show();body.focus();
  }
  function recordDialog(r){
    if(busy)return;
    const isNew=!r,now=current(),d=openDialog(isNew?'新增档案记录':'编辑记录 · '+r.d),base=r||{d:now.view==='Day'?now.date:config.start.replace(/-/g,'.'),t:'12:00',type:now.view==='Index'||now.view==='Day'?'Notes':now.view,lang:'en'};
    const date=d.field('日期',base.d.replace(/\./g,'-'),'date');date.required=true;date.min=config.start;date.max=config.end;
    const time=d.field('记录时间',base.t,'time');time.required=true;
    const type=d.field('类别',base.type,'select',['Messages','Calls','Mail','Searches','Notes','Calendar'].map(v=>[v,v]));type.disabled=!isNew;
    const contact=d.field('联系人',base.p||Object.keys(people)[0],'select',Object.entries(people).map(([k,p])=>[k,p[0]]));
    const title=d.field('标题 / 来源',base.title||'');
    const role=d.field('备注 / 身份',base.role||'');
    const lang=d.field('语言',base.lang||'en','select',[['en','English'],['zh','中文'],['ja','日语']]);
    const body=d.field('正文 / 第一条消息',base.body||'','textarea');
    const speaker=d.field('第一条消息的发送者','0','select',[['0','对方'],['1','空条承太郎']]);
    const toggle=()=>{const chat=type.value==='Messages';for(const n of [title,role])n.parentElement.hidden=chat;contact.parentElement.hidden=!chat;body.parentElement.hidden=chat&&!isNew;lang.parentElement.hidden=chat&&!isNew;speaker.parentElement.hidden=!chat||!isNew};
    type.addEventListener('change',toggle);toggle();
    d.save(()=>{
      const dateValue=date.value.replace(/-/g,'.'),t=time.value;
      let value=r?copy(r):{};
      Object.assign(value,{d:dateValue,t,type:type.value});
      if(type.value==='Messages'){value.p=contact.value;if(isNew)value.chat=[[t,Number(speaker.value),body.value,lang.value]]}
      else Object.assign(value,{title:title.value,role:role.value,lang:lang.value,body:body.value});
      if(isNew){const month='data/'+date.value.slice(0,4)+'/'+date.value.slice(5,7)+'.json';let i=manifest.indexOf(month);if(i<0)i=manifest.findIndex(p=>p.startsWith('data/'+date.value.slice(0,4)+'/'));if(i<0)i=0;apply(i,f=>f.push(value))}
      else{const {i,j}=locate(r);apply(i,f=>{f[j]=value})}
      d.close();
    });
    if(!isNew)d.actions.append(button('删除整条记录',()=>{if(confirm('删除整条记录及其中的所有消息？')){const {i,j}=locate(r);apply(i,f=>f.splice(j,1));d.close()}},'sea-danger'));
    d.show();
  }
  function edit(target){
    if(busy||storedWarning.startsWith('旧草稿'))return;
    const hit=target.closest('[data-edit-message],[data-edit-body],[data-edit-meta]');
    if(!hit)return;
    const row=hit.closest('[data-edit-record]'),r=records[Number(row.dataset.editRecord)];
    if(!r)return;
    if(hit.hasAttribute('data-edit-message'))messageDialog(r,Number(hit.dataset.editMessage));
    else if(hit.hasAttribute('data-edit-body'))bodyDialog(r);
    else recordDialog(r);
  }
  $('#stage').addEventListener('click',e=>edit(e.target));
  $('#stage').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-edit-message],[data-edit-body]')){e.preventDefault();edit(e.target)}});
}
