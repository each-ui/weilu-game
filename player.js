/* 玩家端：只顯示主持人目前切到的關卡，所有操作會自動回傳主持人端 */
{
const $=s=>document.querySelector(s);
const LS='weilu-player-'+NET.ROOM;
let ST=null,net=0,sel=null,lastKey='',shufUntil=0;
const fresh=(gid,round)=>({gid,round,drawReq:0,sort:{},sortSent:false,tw:-1,twSel:[],twSent:false,pick:null,pickSent:false,at:0});
let me=(()=>{try{return JSON.parse(localStorage.getItem(LS))||fresh('',0)}catch(e){return fresh('',0)}})();

const fam=()=>ST&&me.gid?FAM[ST.fam?.[me.gid]]:null;
const rev=n=>!!ST?.rev?.[n];
let pushT=0;
function save(){try{localStorage.setItem(LS,JSON.stringify(me))}catch(e){}}
function push(){save();clearTimeout(pushT);pushT=setTimeout(()=>{if(!me.gid||!ST)return;me.at=Date.now();save();NET.pub('g/'+me.gid,me)},250)}

/* ---------- views ---------- */
function vGroup(title){
  return `<h3 style="margin-top:18px">${title}</h3><div class="grp">${GROUPS.map(g=>`<button class="${me.gid===g.id?'on':''}" data-g="${g.id}" aria-pressed="${me.gid===g.id}">${g.n}</button>`).join('')}</div>`;
}
function vIntro(){
  return `<section class="hero"><div class="w">
    <div><div class="kick">《麥肯錫最強問題解決法》第一、二章 實作遊戲</div><h1>圍爐大作戰</h1><div class="sub">先把問題端上桌</div>
    <div class="steps"><span class="on">1 定義問題</span><span>2 分解</span><span>3 排序</span><span>4 計畫</span><span>5 分析</span><span>6 統合</span><span>7 溝通</span></div>
    <p>七步驟裡，<b>第一步「定義問題」是書中最強調、也最常被跳過的一步</b>：問題定義錯了，後面分析得再漂亮也是白做。今天每組扮演一個私銀家辦客戶的家庭，練習把「如何準備年菜？」定義清楚。</p>
    <ol class="game"><li><i>一</i><span><b>抽家庭</b>　四組各抽一個不同的家庭。</span></li><li><i>二</i><span><b>牌卡歸位</b>　把家裡聽到的話放進問題定義工作表六格。</span></li><li><i>三</i><span><b>圍爐突發狀況</b>　菜或家人出狀況，哪幾格要改？</span></li><li><i>四</i><span><b>選出問題敘述</b>　三句裡哪一句最符合 S.M.A.R.T.？</span></li></ol></div>
    <div>${tableSVG()}</div></div></section>
    <div class="w stage">${vGroup('請選擇你們的組別')}<p class="note">選好後請等主持人開始。畫面會跟著主持人自動換關。</p></div>`;
}
function vFamCard(f,i){
  return `<div class="fam"><div class="pic">${famSVG(i)}</div><div class="tx"><span class="pp">${esc(GN[me.gid])}・${f.p} 人</span><h3>${f.n}</h3><p>${f.d}</p><span class="role">你們扮演：${f.role}</span></div></div>`;
}
function vDraw(){
  const taken=ST.fam||{},mine=taken[me.gid];
  const owner=i=>Object.keys(taken).find(g=>taken[g]===i);
  const shuf=mine==null&&Date.now()<shufUntil;
  let h=`<h2>第一關：抽家庭</h2><p class="lead">四個家庭都是私銀的家辦客戶，每組會抽到<b>不同的家庭</b>。抽到後，請用這家人的角度玩接下來每一關。</p>
   <div class="deck ${shuf?'shuf':''}">${FAM.map((f,i)=>{const o=owner(i);return `<div class="dc ${mine===i?'mine':''}">福${o?`<small>${esc(GN[o])}</small>`:''}</div>`}).join('')}</div>`;
  if(mine!=null)h+=vFamCard(FAM[mine],mine);
  else h+=`<div class="row"><button id="draw" ${shuf?'disabled':''}>${shuf?'洗牌中…':'抽家庭'}</button>${me.drawReq&&!shuf?'<span class="note">還沒收到結果，請再按一次或請主持人協助</span>':''}</div>`;
  return h;
}
function chip(i,f,show){
  const c=f.cards[i],p=me.sort[i],st=show&&p?(okAt(c,p)?'ok':'bad'):'';
  return `<button class="chip ${c.bs?'bs':''} ${sel===i?'on':''} ${st}" data-c="${i}">${c.t}</button>`;
}
function vSort(f){
  const show=rev(2),lock=me.sortSent||show,idx=f.cards.map((c,i)=>i),left=idx.filter(i=>!me.sort[i]);
  let h=`<h2>第二關：牌卡歸位</h2><p class="lead">這些都是<b>${f.n}</b>過年前會聽到的話。黃色牌卡各有一個正確位置；紫色<b>腦力激盪卡</b>放好幾格都說得通，要能說出理由。<b>先點一張卡，再點要放的格子。</b></p>
   ${lock?'':`<div class="pool">${left.length?left.map(i=>chip(i,f,false)).join(''):'<span class="note">全部放好了，確認後按「送出答案」。</span>'}</div>`}
   <div class="board">${BOX.map(b=>`<div class="box ${sel!=null&&!lock?'target':''}" data-b="${b.k}" role="button" tabindex="0" aria-label="放到 ${b.n}"><h4>${b.n}</h4><p>${b.q}</p><div class="drop">${idx.filter(i=>me.sort[i]===b.k).map(i=>chip(i,f,show)).join('')}</div></div>`).join('')}</div>`;
  if(!lock)h+=`<div class="row"><button id="sortSend" ${left.length?'disabled':''}>送出答案</button><span class="note">${left.length?`還有 ${left.length} 張沒放`:''}</span></div>`;
  else if(!show)h+=`<div class="wait">已送出，等主持人揭曉答案…</div>`;
  else{
    const placed=idx.filter(i=>me.sort[i]),ok=placed.filter(i=>okAt(f.cards[i],me.sort[i]));
    const rank=i=>f.cards[i].bs?1:okAt(f.cards[i],me.sort[i])?2:0;
    h+=`<div class="row"><span class="score">答對 ${ok.length} / ${f.cards.length}</span></div><ul class="why">${idx.sort((a,b)=>rank(a)-rank(b)).map(i=>{const c=f.cards[i],p=me.sort[i],g=p&&okAt(c,p);
      if(c.bs)return `<li class="b"><b>腦力激盪：${c.t}</b>${p?`（你們放在「${BN[p]}」）`:''}<br>${c.w}</li>`;
      return `<li class="${g?'g':''}"><b>${c.t}</b> → ${g?'':`應放「${BN[c.k]}」，`}${c.w}</li>`}).join('')}</ul>`;
  }
  return h;
}
function vTwist(f){
  const t=f.tw[me.tw],show=rev(3),lock=me.twSent||show;
  let h=`<h2>第三關：圍爐突發狀況</h2><p class="lead">年夜飯桌上，菜會出狀況，人也會。抽一張屬於<b>${f.n}</b>的突發狀況卡，討論：<b>工作表的哪幾格需要改？</b></p>
   <div class="twist"><div class="tw-table">${tableSVG({dish:1,hi:t?.d,person:t?.p})}</div><div>`;
  if(!t)return h+`<div class="empty">按下面的按鈕抽一張卡</div><div class="row"><button id="tdraw">抽突發狀況</button></div></div></div>`;
  h+=`<div class="tcard">${twIcon(t)}<div><span class="k">${twLabel(t)}</span><p>${t.t}</p></div></div>
    <h3 style="margin-top:16px">要改哪幾格？（可複選）</h3>
    <div class="opts">${[...BOX.map(b=>b.k),'ps'].map(k=>`<button class="${me.twSel.includes(k)?'on':''} ${show&&t.k.includes(k)?'hit':''}" data-tk="${k}" ${lock?'disabled':''} aria-pressed="${me.twSel.includes(k)}">${BN[k]}</button>`).join('')}</div>`;
  if(!lock)h+=`<div class="row"><button id="twSend" ${me.twSel.length?'':'disabled'}>送出答案</button></div>`;
  else if(!show)h+=`<div class="wait">已送出，等主持人揭曉建議…</div>`;
  else h+=`<div class="advice"><b>建議修改：${t.k.map(k=>BN[k]).join('、')}</b><br>${t.w}<br><span class="note">你們選中 ${t.k.filter(k=>me.twSel.includes(k)).length} / ${t.k.length} 格。答案不唯一，說得出理由最重要。</span></div>`;
  return h+`</div></div>`;
}
function vSmart(){return `<div class="smart">${SMART.map(m=>`<div><b>${m[0]}</b><i>${m[1]}</i>${m[2]}</div>`).join('')}</div>`}
function vPick(f){
  const show=rev(4),lock=me.pickSent||show;
  let h=`<h2>第四關：哪一句最符合 S.M.A.R.T.？</h2><p class="lead">根據<b>${f.n}</b>的牌卡與突發狀況，系統整理出三句問題敘述。其中只有一句五個條件都具備，另外兩句各少了一個。先看提示，再選一句送出。</p>${vSmart()}
   <div class="sts">${f.ord.map((si,n)=>{const s=f.st[si],on=me.pick===si;
     const cls=show?(s.miss?'miss':'good'):'';
     return `<button class="stc ${on?'on':''} ${cls}" data-p="${si}" ${lock?'disabled':''} aria-pressed="${on}"><span class="n">${'ABC'[n]}</span><span>${s.t}${show?`<span class="an"><b>${s.miss?'少了 '+s.miss+'：'+SMART.find(m=>m[0]===s.miss)[1]:'五項都具備'}</b>　${s.w}</span>`:''}</span></button>`}).join('')}</div>`;
  if(!lock)h+=`<div class="row"><button id="pickSend" ${me.pick==null?'disabled':''}>送出答案</button></div>`;
  else if(!show)h+=`<div class="wait">已送出，等主持人揭曉…</div>`;
  else h+=`<div class="row"><span class="score">${f.st[me.pick]&&!f.st[me.pick].miss?'選對了！':'再看一次差在哪裡'}</span></div>`;
  return h;
}
function vSummary(f,fi){
  const s=scoreOf(me.gid,me,ST),best=f.st.find(x=>!x.miss);
  return `<h2>總結：${esc(GN[me.gid])}的問題定義工作表</h2><p class="lead">把牌卡放回正確位置，就是一張完整的問題定義工作表。最上面那句，就是你們家的問題敘述。</p>
   <div class="fam mini"><div class="pic">${famSVG(fi)}</div><div class="tx"><h3>${f.n}</h3><span class="pp">你們扮演：${f.role}</span></div></div>
   <div class="psbox">問題敘述：${best.t}</div>
   <div class="sheet">${BOX.map(b=>`<div><h4>${b.n}</h4><ul>${f.cards.filter(c=>c.k===b.k).map(c=>`<li>${c.t}</li>`).join('')}</ul></div>`).join('')}</div>
   <h3 style="margin-top:22px">本組得分 <span class="score">${s.total}</span></h3>
   <p class="note">牌卡 ${s.sort} 分・突發狀況 ${s.tw} 分・問題敘述 ${s.pick} 分</p>`;
}
function render(){
  const m=$('#main');
  if(!ST){m.innerHTML=vIntro().replace('請等主持人開始','正在連線主持人…');return}
  const sg=ST.stage|0;
  $('#stName').textContent=STAGES[sg]||'';
  $('#who').textContent=me.gid?GN[me.gid]:'';
  if(sg===0){m.innerHTML=vIntro();return}
  if(!me.gid){m.innerHTML=`<div class="w stage"><h2>${STAGES[sg]}</h2>${vGroup('請先選擇你們的組別')}</div>`;return}
  const fi=ST.fam?.[me.gid],f=FAM[fi];
  let h;
  if(sg===1)h=vDraw();
  else if(!f)h=`<h2>${STAGES[sg]}</h2><div class="empty">你們還沒有抽到家庭，請舉手請主持人協助。</div>`;
  else h=[,,vSort,vTwist,vPick][sg]?.(f)||vSummary(f,fi);
  m.innerHTML=`<div class="w stage">${h}</div>`;
}
function tick(){
  const e=$('#cd'),end=ST?.endAt||0;
  if(!end){e.textContent='';e.classList.remove('end');return}
  const left=end-Date.now();
  e.textContent=left>0?fmt(left):'時間到';e.classList.toggle('end',left<=0&&left>-4000);
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const g=s=>e.target.closest(s);let x;
  if(x=g('[data-g]')){
    const id=x.dataset.g;if(id===me.gid)return;
    me=fresh(id,ST?.round||0);sel=null;push();render();return;
  }
  const f=fam();
  if(g('#draw')){me.drawReq=Date.now();shufUntil=Date.now()+1600;push();render();setTimeout(render,1700);setTimeout(render,8000);return}
  if(!f)return;
  const sg=ST.stage|0;
  if(sg===2&&!me.sortSent&&!rev(2)){
    if(x=g('[data-c]')){const i=+x.dataset.c;if(me.sort[i]){delete me.sort[i];sel=null;push()}else sel=sel===i?null:i;return render()}
    if(x=g('[data-b]')){if(sel!=null){me.sort[sel]=x.dataset.b;sel=null;push();render()}return}
    if(g('#sortSend')){me.sortSent=true;push();return render()}
  }
  if(sg===3&&!me.twSent&&!rev(3)){
    if(g('#tdraw')){me.tw=Math.floor(Math.random()*f.tw.length);me.twSel=[];push();return render()}
    if(x=g('[data-tk]')){const k=x.dataset.tk;me.twSel=me.twSel.includes(k)?me.twSel.filter(a=>a!==k):[...me.twSel,k];push();return render()}
    if(g('#twSend')){me.twSent=true;push();return render()}
  }
  if(sg===4&&!me.pickSent&&!rev(4)){
    if(x=g('[data-p]')){me.pick=+x.dataset.p;push();return render()}
    if(g('#pickSend')){me.pickSent=true;push();return render()}
  }
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;
  const x=e.target.closest('[data-b]');
  if(x&&!e.target.closest('[data-c]')){e.preventDefault();x.click()}
});

/* ---------- network ---------- */
function onState(t,d){
  if(typeof d.v!=='number'||(ST&&d.v<=ST.v))return;
  const prev=ST;ST=d;
  if(me.round!==ST.round){me=fresh(me.gid,ST.round);sel=null;save();if(me.gid)push()}
  const key=JSON.stringify([ST.round,ST.stage,ST.fam,ST.rev]);
  if(key!==lastKey||!prev){lastKey=key;render()}
  tick();
}
function onGroup(t,d){
  if(!ST||t!=='g/'+me.gid||d.round!==ST.round||!(d.at>me.at))return;
  me={...fresh(me.gid,ST.round),...d,gid:me.gid};save();render();
}
injectDefs();render();
NET.sub('state',onState);
NET.connect(n=>{net=n;if(!ST)$('#stName').textContent=n>0?'等待主持人…':n<0?'無法載入連線元件':'連線中…'});
NET.onConnect(()=>{if(me.gid&&ST){NET.pub('g/'+me.gid,me)}});
let subbed='';
setInterval(()=>{tick();if(me.gid&&subbed!==me.gid){subbed=me.gid;NET.sub('g/'+me.gid,onGroup)}},500);
}
