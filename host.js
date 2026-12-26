/* 主持人端：切換關卡、按開始計時、揭曉答案；作答中只看送出狀態，揭曉後看檢討 */
{
const $=s=>document.querySelector(s);
const LS='weilu-host2-'+NET.ROOM;
const PLAYER_URL=new URL('./',location.href).href+(NET.ROOM!=='main'?'?room='+NET.ROOM:'');
const blank=()=>({round:Date.now(),stage:0,endAt:0,tStage:-1,fam:{},rev:{},claim:{},relAt:{},v:0});
let ST=(()=>{try{const d=JSON.parse(localStorage.getItem(LS));if(d&&'tStage' in d)return d}catch(e){}return null})()||blank();
ST.claim=ST.claim||{};ST.relAt=ST.relAt||{};
let G={},resetArm=0,focus='',upKey='';
const ids=GROUPS.map(g=>g.id);
const NOTES=[
 '說明遊戲名稱與規則，強調「定義問題」是七步驟裡最重要的一步。把玩家連結傳給各組，請各組選好組別，下方會顯示已加入的組。',
 '按「開始計時」後各組抽家庭（1 分鐘），系統保證四組不重複。時間到還沒抽的組，系統會自動幫忙抽。抽完請各組唸一下自己的家庭故事。',
 '按「開始計時」（3 分鐘）。作答中會看到各組放了幾張、是否已送出；時間到各組自動交卷，再按「揭曉答案」。揭曉後上方是各組得分，下方是每組的對錯。',
 '第一張突發狀況（1 分鐘）：都是開飯前發生的事。每組選 2 格最需要改的。揭曉後點出：問題定義不是一次定案，有新資訊就回頭修正。',
 '第二張突發狀況（1 分鐘）：系統保證和第一張不重複。檢討時可以比較：菜的狀況和人的狀況，影響的格子有什麼不同？',
 '問題敘述（1 分鐘）：三句都已經加入各組的兩項調整。揭曉後，色塊標出 S.M.A.R.T. 各元素，紅色波浪線是有問題的地方。',
 '看分數、比對各組的工作表，最後對照書中的鮭魚案例：不管問題大小，都先回答同樣六件事。'];

function save(){try{localStorage.setItem(LS,JSON.stringify(ST))}catch(e){}}
function pub(){ST.v=Date.now();save();NET.pub('state',ST);renderAll()}
const started=n=>ST.tStage===n&&ST.endAt>0;
const timeUp=n=>started(n)&&Date.now()>=ST.endAt;
const F=id=>FAM[ST.fam[id]];
const sentOf=(g,n)=>!g?false:n===2?g.sortSent:n===3?g.twSent?.[0]:n===4?g.twSent?.[1]:n===5?g.pickSent:false;
const letter=(f,si)=>'ABC'[f.ord.indexOf(si)]||'—';

/* ---------- 小元件 ---------- */
function gHead(id,right=''){
  const f=F(id);
  return `<header>${famSVG(ST.fam[id])}<div><b>${GN[id]}</b>${f?`${f.n}・${f.p} 人`:'尚未抽家庭'}</div>${right?`<span class="hs">${right}</span>`:''}</header>`;
}
function card(id,body,right){return `<div class="gc ${G[id]?'':'off'}">${gHead(id,right)}<div class="bd">${body}</div></div>`}
function status(id,n){
  const g=G[id];
  if(!g)return '<span class="tag n">未加入</span>';
  if(!F(id))return '<span class="tag n">尚未抽家庭</span>';
  if(g.auto?.[n])return '<span class="tag w">⏰ 時間到・已自動交卷</span>';
  if(sentOf(g,n))return '<span class="tag y">✓ 已送出</span>';
  if(timeUp(n))return '<span class="tag w">⏰ 時間到</span>';
  return '<span class="tag n">作答中…</span>';
}
function prog(id,n){
  const g=G[id],f=F(id);if(!g||!f)return null;
  if(n===2){const d=Object.keys(g.sort||{}).length;return {d,t:f.cards.length,l:`已放 ${d} / ${f.cards.length} 張`}}
  if(n===3||n===4){const sl=TW_ST[n],drawn=(g.tw?.[sl]??-1)>=0,d=(g.twSel?.[sl]||[]).length;return {d,t:TW_PICK,l:drawn?`已抽卡・已選 ${d} / ${TW_PICK} 格`:'還沒抽卡'}}
  if(n===5){const d=g.pick!=null?1:0;return {d,t:1,l:d?'已選好一句':'還沒選'}}
  return null;
}
function playing(n){
  const done=ids.filter(id=>sentOf(G[id],n)).length,on=ids.filter(id=>G[id]&&F(id)).length;
  return `<div class="pbar"><b>已送出 ${done} / ${on} 組</b><span class="note">作答中只顯示進度、不顯示各組答案；${timeUp(n)?'時間到了，可以按「揭曉答案」。':'時間到或全部送出後，按「揭曉答案」。'}</span></div>
   <div class="g4">${ids.map(id=>{const p=prog(id,n);return card(id,status(id,n)+(p?`<div class="pg" role="progressbar" aria-valuemin="0" aria-valuemax="${p.t}" aria-valuenow="${p.d}"><i style="width:${p.d/p.t*100}%"></i></div><span class="pgl">${p.l}</span>`:''))}).join('')}</div>`;
}
function focusBar(){
  return `<div class="focus" role="group" aria-label="檢視範圍"><span class="lab">檢視</span>${[['','全部'],...GROUPS.map(g=>[g.id,g.n])].map(([k,n])=>`<button class="${focus===k?'on':''}" data-fc="${k}" aria-pressed="${focus===k}">${n}</button>`).join('')}</div>`;
}
const shown=()=>ids.filter(id=>F(id)&&(!focus||focus===id));
const rank=(rows,key)=>rows.slice().sort((a,b)=>b[key]-a[key]);

/* ---------- 各組得分概要 ---------- */
function stScore(id,n){
  const f=F(id),g=G[id];
  if(n===2)return {got:sortPts(f,g?.sort),max:sortMax(f)};
  if(n===5)return {got:pickPts(f,g?.pick),max:PTS.pick};
  const sl=TW_ST[n];return {got:twPts(f.tw[g?.tw?.[sl]],g?.twSel?.[sl]),max:twMax()};
}
function scoreSum(n){
  const rows=ids.filter(F).map(id=>({id,...stScore(id,n)})).sort((a,b)=>b.got-a.got);
  return `<div class="agg"><h3>各組得分</h3><div class="sbars">${rows.map(r=>`<div class="sb"><b>${GN[r.id]}</b><div class="t"><i style="width:${r.max?r.got/r.max*100:0}%"></i></div><span><b>${r.got}</b> / ${r.max} 分</span></div>`).join('')}</div><p class="note">${stagePts(n,FAM[0])}</p></div>`;
}

/* ---------- 第二關檢討 ---------- */
function rvSort(id){
  const f=F(id),g=G[id],s=g?.sort||{},idx=f.cards.map((c,i)=>i);
  const ok=i=>s[i]&&okAt(f.cards[i],s[i]);
  const n=idx.filter(ok).length,rows=idx.sort((a,b)=>ok(a)-ok(b));
  return card(id,`<table class="rt"><thead><tr><th>牌卡</th><th>他們放</th><th>正確答案</th></tr></thead><tbody>${rows.map(i=>{const c=f.cards[i];return `<tr class="${ok(i)?'ok':'bad'}"><td>${ok(i)?'✓':'✗'} ${esc(c.t)}${c.bs?' <span class="bsx">腦力激盪</span>':''}</td><td>${s[i]?BN[s[i]]:'（沒放）'}</td><td>${okList(c)}</td></tr>`}).join('')}</tbody></table>`,
   `答對 ${n}/${f.cards.length}・<b>${sortPts(f,s)}</b> 分`);
}

/* ---------- 第三、四關檢討 ---------- */
function rvTw(id,sl){
  const f=F(id),g=G[id],t=f.tw[g?.tw?.[sl]];
  if(!t)return card(id,'<span class="tag n">沒有抽卡</span>','<b>0</b> 分');
  const sel=g.twSel?.[sl]||[],hit=t.k.filter(k=>sel.includes(k)).length;
  return card(id,`<div class="tc">${twIcon(t)}<div><span class="pill">${twLabel(t)}</span><br>${esc(t.t)}</div></div>
    <div class="ans"><div><span class="lab">他們選</span>${sel.map(k=>`<span class="ch ${t.k.includes(k)?'ok':'bad'}">${t.k.includes(k)?'✓':'✗'} ${BN[k]}</span>`).join('')||'<span class="note">（沒選）</span>'}</div>
    <div><span class="lab">正確答案</span>${t.k.map(k=>`<span class="ch key">${BN[k]}</span>`).join('')}</div></div>
    <p class="note">${t.w}</p>`,`選中 ${hit}/${TW_PICK}・<b>${twPts(t,sel)}</b> 分`);
}

/* ---------- 第五關檢討 ---------- */
function rvPick(id){
  const f=F(id),g=G[id],cl=onlineClauses(f,g),p=g?.pick,ch=f.st[p],best=f.st.find(x=>!x.miss),bi=f.st.indexOf(best);
  return card(id,`<div class="ans"><div><span class="lab">他們選</span>${ch?`<span class="ch ${ch.miss?'bad':'ok'}">${letter(f,p)} 句</span>`:'<span class="note">（沒選）</span>'}</div><div><span class="lab">正確答案</span><span class="ch key">${letter(f,bi)} 句</span></div></div>
    ${ch&&ch.miss?`<div class="stbox bad">${stVerdict(ch)}${stHTML(ch,cl,true)}<p class="note">${ch.w}</p></div>`:''}
    <div class="stbox ok">${stVerdict(best)}${stHTML(best,cl,true)}</div>`,`<b>${pickPts(f,p)}</b> 分`);
}

/* ---------- 總結 ---------- */
function summary(){
  const rows=ids.filter(F).map(id=>{const l=onlineScore(F(id),G[id]);return {id,l,tot:l.reduce((a,r)=>a+r.got,0),max:l.reduce((a,r)=>a+r.max,0)}}).sort((a,b)=>b.tot-a.tot);
  const head=rows[0]?.l||onlineScore(FAM[0],{});
  return `<h2>總結：計分與各組工作表</h2><p class="note">${RULES}</p>
   <div style="overflow-x:auto"><table class="board-t"><thead><tr><th>名次</th><th>組別</th>${head.map(r=>`<th>${r.n.replace(/^第.關 /,'')}<br><small>滿分 ${r.max}</small></th>`).join('')}<th>總分<br><small>滿分 ${rows[0]?.max||0}</small></th></tr></thead>
   <tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td><b>${GN[r.id]}</b><br><small>${F(r.id).n}</small></td>${r.l.map(x=>`<td>${x.got}</td>`).join('')}<td><b class="tot">${r.tot}</b></td></tr>`).join('')}</tbody></table></div>
   ${focusBar()}
   <div class="rv ${focus?'one':''}">${shown().map(id=>{const f=F(id),g=G[id],cl=onlineClauses(f,g),best=f.st.find(x=>!x.miss);
     return card(id,`<h4 class="sub">問題敘述</h4><div class="psbox" style="margin:0">${stHTML(best,cl,true)}</div>
      <h4 class="sub">他們的工作表</h4>${wsHTML(f,g?.sort)}
      <h4 class="sub">抽到的突發狀況</h4><ul>${[0,1].map(s=>{const t=f.tw[g?.tw?.[s]];return t?`<li>${twLabel(t)}：${esc(t.t)}<br><span class="note">調整：${t.c}</span></li>`:'<li class="note">（沒抽）</li>'}).join('')}</ul>`,
      `總分 <b>${onlineScore(f,g).reduce((a,r)=>a+r.got,0)}</b>`)}).join('')}</div>
   ${cmpHTML()}`;
}

function joinBox(){
  const n=ids.filter(id=>ST.claim[id]).length;
  return `<div class="joinbox"><h3>加入狀況 <span>${n} / ${ids.length} 組</span></h3><ul>${ids.map(id=>{const on=!!ST.claim[id];
    return `<li class="${on?'y':''}"><b>${GN[id]}</b><span>${on?'✓ 已加入':'等待加入…'}</span>${on?`<button class="rel" data-rel="${id}" title="換手機或選錯組時，讓這組可以重新被選">重新開放</button>`:''}</li>`}).join('')}</ul></div>`;
}
function dash(){
  const sg=ST.stage;
  if(sg===0)return `<section class="hero hhero"><div class="w">
    <div><div class="kick">《麥肯錫最強問題解決法》第一、二章 實作遊戲</div><h1>圍爐大作戰</h1><div class="sub">先把問題端上桌</div>
    ${flowHTML()}
    <p>七步驟裡，<b>第一步「定義問題」是書中最強調、也最常被跳過的一步</b>：問題定義錯了，後面分析得再漂亮也是白做。今天每組扮演一個私銀家辦客戶的家庭，練習把「如何準備年菜？」定義清楚。</p>
    ${GAME_LIST()}
    <p style="font-size:14px">計分：${RULES}</p></div>
    <div>${joinBox()}${tableSVG()}</div></div></section>
    <div class="link"><div class="note">玩家連結（傳給各組）</div><code>${esc(PLAYER_URL)}</code><button class="ghost" id="copy">複製玩家連結</button><span class="note" id="copyMsg" role="status"></span><span class="note">這是主持人頁，請勿分享此頁網址。</span></div>
`;
  if(sg===1){
    const none=ids.filter(id=>ST.fam[id]==null);
    return `<h2>第一關：抽家庭</h2>${none.length?`<div class="row"><button class="ghost" id="drawAll">幫未抽的組抽（${none.map(i=>GN[i]).join('、')}）</button></div>`:''}
    <div class="g4">${ids.map(id=>{const f=F(id);return card(id,f?`<p>${f.d}</p><span class="pill">扮演：${f.role}</span>`:'<span class="tag n">還沒抽</span>')}).join('')}</div>`;
  }
  if(sg===6)return summary();
  const title=`<h2>${STAGES[sg].replace(' ','：')}</h2><div class="meta"><span>${durTxt(sg)}</span><span>${stagePts(sg,FAM[0])}</span></div>`;
  if(!ST.rev[sg])return title+playing(sg);
  const sl=TW_ST[sg];
  const agg=scoreSum(sg);
  const one=id=>sg===2?rvSort(id):sg===5?rvPick(id):rvTw(id,sl);
  return title+`<div class="revd">✓ 已揭曉答案，玩家畫面也同步顯示</div>`+agg+focusBar()+`<div class="rv ${focus?'one':''}">${shown().map(one).join('')}</div>`;
}
function renderAll(){
  $('#stName').textContent=STAGES[ST.stage];
  $('#tabs').innerHTML=STAGES.map((s,i)=>`<button class="${ST.stage===i?'on':''}" data-st="${i}">${i}. ${s.replace(/^第.關 /,'')}</button>`).join(' ');
  $('#prev').disabled=ST.stage===0;$('#next').disabled=ST.stage===STAGES.length-1;
  const d=DUR[ST.stage],run=started(ST.stage)&&!timeUp(ST.stage);
  const tb=$('#tStart');tb.disabled=!d;tb.textContent=d?(run?'↻ 重新計時 ':'▶ 開始計時 ')+fmt(d*1000):'本關不計時';
  $('#tAdd').disabled=!started(ST.stage);$('#tmStop').disabled=!started(ST.stage);
  const canRev=REV_ST.includes(ST.stage),r=!!ST.rev[ST.stage];
  const rb=$('#reveal');rb.disabled=!canRev;rb.textContent=r?'✓ 已揭曉（再按收回）':'揭曉答案';rb.classList.toggle('on',r);rb.classList.toggle('gold',r);
  const y=scrollY;
  $('#main').innerHTML=dash()+`<div class="notes"><b>主持提示</b>　${NOTES[ST.stage]}</div>`;
  scrollTo(0,y);
  tick();
}
function tick(){
  const e=$('#cd');
  if(!started(ST.stage)){e.textContent='';e.classList.remove('end');return}
  const left=ST.endAt-Date.now();e.textContent=left>0?fmt(left):'時間到';e.classList.toggle('end',left<=0&&left>-4000);
  const k=`${ST.round}-${ST.stage}-${ST.endAt}`;
  if(left<=0&&upKey!==k){
    upKey=k;
    if(ST.stage===1){let ch=false;ids.forEach(id=>{if(G[id]&&assign(id))ch=true});if(ch)return pub()}
    renderAll();
  }
}
function assign(gid){
  if(ST.fam[gid]!=null)return false;
  const used=Object.values(ST.fam),free=FAM.map((_,i)=>i).filter(i=>!used.includes(i));
  if(!free.length)return false;
  ST.fam[gid]=free[Math.floor(Math.random()*free.length)];return true;
}
const go=n=>{ST.stage=n;ST.endAt=0;ST.tStage=-1;focus='';scrollTo(0,0);pub()};

/* ---------- controls ---------- */
document.addEventListener('click',e=>{
  const g=s=>e.target.closest(s);let x;
  if(x=g('[data-st]'))return go(+x.dataset.st);
  if(g('#prev')&&ST.stage>0)return go(ST.stage-1);
  if(g('#next')&&ST.stage<STAGES.length-1)return go(ST.stage+1);
  if(g('#tStart')&&DUR[ST.stage]){ST.tStage=ST.stage;ST.endAt=Date.now()+DUR[ST.stage]*1000;return pub()}
  if(g('#tAdd')&&started(ST.stage)){ST.endAt=Math.max(ST.endAt,Date.now())+30000;return pub()}
  if(g('#tmStop')){ST.endAt=0;ST.tStage=-1;return pub()}
  if(g('#reveal')&&REV_ST.includes(ST.stage)){ST.rev[ST.stage]=!ST.rev[ST.stage];return pub()}
  if(x=g('[data-fc]')){focus=x.dataset.fc;return renderAll()}
  if(x=g('[data-rel]')){const id=x.dataset.rel;delete ST.claim[id];ST.relAt[id]=Date.now();delete G[id];return pub()}
  if(g('#drawAll')){ids.forEach(id=>assign(id));return pub()}
  if(g('#copy')){navigator.clipboard?.writeText(PLAYER_URL).then(()=>$('#copyMsg').textContent='已複製',()=>$('#copyMsg').textContent='請手動選取複製');return}
  if(g('#reset')){
    const b=$('#reset');
    if(!resetArm){resetArm=setTimeout(()=>{resetArm=0;b.textContent='重設遊戲'},4000);b.textContent='再按一次：清空所有組的結果';return}
    clearTimeout(resetArm);resetArm=0;b.textContent='重設遊戲';
    ST=blank();G={};focus='';return pub();
  }
});

/* ---------- network ---------- */
NET.sub('state',(t,d)=>{if(typeof d.v==='number'&&d.v>ST.v&&'tStage' in d){ST=d;ST.fam=ST.fam||{};ST.rev=ST.rev||{};ST.claim=ST.claim||{};ST.relAt=ST.relAt||{};save();renderAll()}});
/* 玩家送出組別：先到先得，同一組只能有一支手機 */
NET.sub('j/+',(t,d)=>{
  const gid=d.gid;if(d.round!==ST.round||!d.cid||(gid&&!GN[gid]))return;
  if(gid&&d.at<=(ST.relAt[gid]||0))return;
  if(gid&&ST.claim[gid]===d.cid)return;
  if(gid&&ST.claim[gid])return pub();
  for(const k in ST.claim)if(ST.claim[k]===d.cid){delete ST.claim[k];delete G[k]}
  if(gid)ST.claim[gid]=d.cid;pub();
});
let rT=0;
NET.sub('g/+',(t,d)=>{
  const gid=t.slice(2);if(!GN[gid]||d.round!==ST.round||!Array.isArray(d.tw)||!d.cid||d.cid!==ST.claim[gid])return;
  if(G[gid]&&!(d.at>G[gid].at))return;
  G[gid]=d;
  if(d.drawReq&&ST.fam[gid]==null&&!timeUp(1)&&assign(gid))return pub();
  clearTimeout(rT);rT=setTimeout(renderAll,150);
});
NET.connect(n=>{$('#net').textContent=n>0?`已連線（${n}/2）`:n<0?'連線元件載入失敗':'連線中…'});
NET.onConnect(()=>NET.pub('state',ST));
injectDefs();renderAll();
setInterval(tick,500);
}
