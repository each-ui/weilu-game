/* 玩家端：只顯示主持人目前切到的關卡；作答會自動回傳主持人端。
   時間到或已送出就不能再改，答案要等主持人按「揭曉答案」才會出現。 */
{
const $=s=>document.querySelector(s);
const LS='weilu-player2-'+NET.ROOM;
let ST=null,sel=null,lastKey='',shufUntil=0,upKey='',pend='',gMsg='',gWait=0;
const CID=(()=>{try{let c=localStorage.getItem('weilu-cid');if(!c){c='c'+Math.random().toString(36).slice(2,12);localStorage.setItem('weilu-cid',c)}return c}catch(e){return 'c'+Math.random().toString(36).slice(2,12)}})();
const claimOf=g=>ST?.claim?.[g];
const myClaim=()=>Object.keys(ST?.claim||{}).find(k=>ST.claim[k]===CID)||'';
const fresh=(gid,round)=>({gid,cid:CID,round,drawReq:0,sort:{},sortSent:false,tw:[-1,-1],twSel:[[],[]],twSent:[false,false],pick:null,pickSent:false,auto:{},at:0});
let me=(()=>{try{const d=JSON.parse(localStorage.getItem(LS));if(d&&Array.isArray(d.tw))return d}catch(e){}return fresh('',0)})();

const rev=n=>!!ST?.rev?.[n];
const started=n=>!!ST&&ST.tStage===n&&ST.endAt>0;
const timeUp=n=>started(n)&&Date.now()>=ST.endAt;
const sentOf=n=>n===2?me.sortSent:n===3?me.twSent[0]:n===4?me.twSent[1]:n===5?me.pickSent:false;
function setSent(n){if(n===2)me.sortSent=true;else if(n===3)me.twSent[0]=true;else if(n===4)me.twSent[1]=true;else if(n===5)me.pickSent=true}
const locked=n=>rev(n)||timeUp(n)||sentOf(n);
let pushT=0;
function save(){try{localStorage.setItem(LS,JSON.stringify(me))}catch(e){}}
function push(){save();clearTimeout(pushT);pushT=setTimeout(()=>{if(!me.gid||!ST||myClaim()!==me.gid)return;me.at=Date.now();save();NET.pub('g/'+me.gid,me)},250)}

/* ---------- 共用區塊 ---------- */
function meta(n,f){return `<div class="meta">${DUR[n]?`<span>${durTxt(n)}</span>`:''}${f&&stagePts(n,f)?`<span>${stagePts(n,f)}</span>`:''}${DUR[n]&&!started(n)&&!rev(n)?'<span class="note" style="background:none">主持人按「開始」後才計時</span>':''}</div>`}
function lockMsg(n){
  if(rev(n))return '';
  if(timeUp(n))return `<div class="lockmsg">⏰ 時間到，無法再作答<small>${sentOf(n)?'作答已自動送出，':''}等主持人揭曉答案…</small></div>`;
  if(sentOf(n))return `<div class="wait">✓ 已送出，等主持人揭曉答案…</div>`;
  return '';
}
function vGroup(title){
  const cur=pend||me.gid;
  return `<h3 style="margin-top:18px">${title}</h3><div class="grp">${GROUPS.map(g=>{const c=claimOf(g.id),mine=c===CID,taken=c&&!mine;
    return `<button class="${cur===g.id?'on':''} ${taken?'taken':''}" data-g="${g.id}" aria-pressed="${cur===g.id}" ${taken?'aria-disabled="true"':''}>${g.n}${taken?'<small>已被選走</small>':mine?'<small>✓ 你們的組</small>':''}</button>`}).join('')}</div>
   <div class="row"><button id="gSend" ${pend&&pend!==me.gid?'':'disabled'}>送出組別</button><span class="gmsg ${/被別人/.test(gMsg)?'bad':''}" role="status">${esc(gMsg|| (me.gid?`你們是「${GN[me.gid]}」`:'先點一個組別，再按「送出組別」'))}</span></div>`;
}
function vIntro(){
  return `<section class="hero"><div class="w">
    <div><div class="kick">《麥肯錫最強問題解決法》第一、二章 實作遊戲</div><h1>圍爐大作戰</h1><div class="sub">先把問題端上桌</div>
    ${flowHTML()}
    <p>七步驟裡，<b>第一步「定義問題」是書中最強調、也最常被跳過的一步</b>：問題定義錯了，後面分析得再漂亮也是白做。今天每組扮演一個私銀家辦客戶的家庭，練習把「如何準備年菜？」定義清楚。</p>
    ${GAME_LIST()}
    <p style="font-size:14px">計分：${RULES}</p></div>
    <div>${tableSVG()}</div></div></section>
    <div class="w stage">${vGroup('請選擇你們的組別')}<p class="note">選好後請等主持人開始。畫面會跟著主持人自動換關。</p></div>`;
}
function vFamCard(f,i){
  return `<div class="fam"><div class="pic">${famSVG(i)}</div><div class="tx"><span class="pp">${esc(GN[me.gid])}・${f.p} 人</span><h3>${f.n}</h3><p>${f.d}</p><span class="role">你們扮演：${f.role}</span></div></div>`;
}

/* ---------- 第一關 ---------- */
function vDraw(){
  const taken=ST.fam||{},mine=taken[me.gid];
  const owner=i=>Object.keys(taken).find(g=>taken[g]===i);
  const shuf=mine==null&&Date.now()<shufUntil;
  let h=`<h2>第一關：抽家庭</h2>${meta(1)}<p class="lead">四個家庭都是私銀的家辦客戶，每組會抽到<b>不同的家庭</b>。抽到後，請用這家人的角度玩接下來每一關。</p>
   <div class="deck ${shuf?'shuf':''}">${FAM.map((f,i)=>{const o=owner(i);return `<div class="dc ${mine===i?'mine':''}">福${o?`<small>${esc(GN[o])}</small>`:''}</div>`}).join('')}</div>`;
  if(mine!=null)return h+vFamCard(FAM[mine],mine);
  if(timeUp(1))return h+`<div class="lockmsg">⏰ 時間到<small>主持人會幫你們抽一個家庭，請稍候…</small></div>`;
  return h+`<div class="row"><button id="draw" ${shuf?'disabled':''}>${shuf?'洗牌中…':'抽家庭'}</button>${me.drawReq&&!shuf?'<span class="note">還沒收到結果，請再按一次或請主持人協助</span>':''}</div>`;
}

/* ---------- 第二關 ---------- */
function chip(i,f,show){
  const c=f.cards[i],p=me.sort[i],st=show&&p?(okAt(c,p)?'ok':'bad'):'';
  return `<button class="chip ${c.bs?'bs':''} ${sel===i?'on':''} ${st}" data-c="${i}">${esc(c.t)}</button>`;
}
function vSort(f){
  const show=rev(2),lock=locked(2),idx=f.cards.map((c,i)=>i),left=idx.filter(i=>!me.sort[i]);
  let h=`<h2>第二關：牌卡歸位</h2>${meta(2,f)}<p class="lead">這些都是<b>${f.n}</b>過年前會聽到的話。黃色牌卡各有一個正確位置；紫色<b>腦力激盪卡</b>放好幾格都說得通，要能說出理由。<b>先點一張卡，再點要放的格子</b>；點已放好的卡可以拿回來。</p>
   ${lock?'':`<div class="pool">${left.length?left.map(i=>chip(i,f,false)).join(''):'<span class="note">全部放好了，確認後按「送出答案」。</span>'}</div>`}
   ${lockMsg(2)}
   <div class="board">${BOX.map(b=>`<div class="box ${sel!=null&&!lock?'target':''}" data-b="${b.k}" role="button" tabindex="0" aria-label="放到 ${b.n}">${boxBody(b)}<div class="drop">${idx.filter(i=>me.sort[i]===b.k).map(i=>chip(i,f,show)).join('')}</div></div>`).join('')}</div>`;
  if(!lock)h+=`<div class="row"><button id="sortSend" ${left.length?'disabled':''}>送出答案</button><span class="note">${left.length?`還有 ${left.length} 張沒放`:''}</span></div>`;
  if(show){
    const ok=idx.filter(i=>me.sort[i]&&okAt(f.cards[i],me.sort[i])).length;
    const rank=i=>f.cards[i].bs?1:okAt(f.cards[i],me.sort[i])?2:0;
    h+=`<div class="row"><span class="got">答對 ${ok} / ${f.cards.length} 張・得 ${sortPts(f,me.sort)} 分 <small>（滿分 ${sortMax(f)}）</small></span></div>
     <ul class="why">${idx.sort((a,b)=>rank(a)-rank(b)).map(i=>{const c=f.cards[i],p=me.sort[i],g=p&&okAt(c,p);
      if(c.bs)return `<li class="b ${g?'':'x'}"><b>${g?'✓':'✗'} 腦力激盪：${esc(c.t)}</b>${p?`（你們放在「${BN[p]}」）`:'（沒放）'}<br>可放：${okList(c)}。${c.w}</li>`;
      return `<li class="${g?'g':''}"><b>${g?'✓':'✗'} ${esc(c.t)}</b> → ${g?'':`你們放「${p?BN[p]:'沒放'}」，應放「${BN[c.k]}」。`}${c.w}</li>`}).join('')}</ul>`;
  }
  return h;
}

/* ---------- 第三、四關 ---------- */
function vTwist(f,s){
  const n=3+s,t=f.tw[me.tw[s]],show=rev(n),lock=locked(n),selK=me.twSel[s]||[];
  let h=`<h2>${STAGES[n].replace(' ','：')}</h2>${meta(n,f)}<p class="lead">年夜飯開飯前，菜會出狀況，人也會。抽一張屬於<b>${f.n}</b>的突發狀況卡${s?'（不會和上一張重複）':''}，討論：<b>工作表的哪 ${TW_PICK} 格最需要修改？</b></p>
   <div class="twist"><div class="tw-table">${tableSVG({dish:1,hi:t?.d,person:t?.p})}</div><div>`;
  if(!t){
    if(lock)return h+lockMsg(n)+(show?'<div class="empty">這一關你們沒有抽卡。</div>':'')+`</div></div>`;
    return h+`<div class="empty">按下面的按鈕抽一張卡</div><div class="row"><button id="tdraw">抽突發狀況</button></div></div></div>`;
  }
  h+=`<div class="tcard">${twIcon(t)}<div><span class="k">${twLabel(t)}</span><p>${esc(t.t)}</p></div></div>
    <h3 style="margin-top:16px">要改哪 ${TW_PICK} 格？<span class="note">（已選 ${selK.length} / ${TW_PICK}）</span></h3>
    <div class="opts">${BOX.map(b=>b.k).map(k=>`<button class="${selK.includes(k)?'on':''} ${show&&t.k.includes(k)?'hit':''}" data-tk="${k}" ${lock?'disabled':''} aria-pressed="${selK.includes(k)}">${BN[k]}</button>`).join('')}</div>${lockMsg(n)}`;
  if(!lock)h+=`<div class="row"><button id="twSend" ${selK.length===TW_PICK?'':'disabled'}>送出答案</button>${selK.length<TW_PICK?`<span class="note">請選 ${TW_PICK} 格</span>`:''}</div>`;
  if(show){const hit=t.k.filter(k=>selK.includes(k)).length;
    h+=`<div class="advice"><b>建議修改：${t.k.map(k=>BN[k]).join('、')}</b><br>${t.w}<br><span class="got" style="margin-top:8px">選中 ${hit} / ${TW_PICK} 格・得 ${twPts(t,selK)} 分 <small>（滿分 ${twMax()}）</small></span>
    <p class="note" style="margin-top:8px">問題敘述會加入這項調整：「${t.c}」</p></div>`}
  return h+`</div></div>`;
}

/* ---------- 第五關 ---------- */
function vPick(f){
  const show=rev(5),lock=locked(5),cl=onlineClauses(f,me);
  let h=`<h2>第五關：哪一句最符合 S.M.A.R.T.？</h2>${meta(5,f)}<p class="lead">根據<b>${f.n}</b>的牌卡和你們抽到的突發狀況，系統整理出三句問題敘述。只有一句五個條件都具備，另外兩句各少了一個。先看提示，再選一句送出。</p>${smartHint()}
   <div class="sts">${f.ord.map((si,k)=>{const s=f.st[si],on=me.pick===si;
     return `<button class="stc ${on?'on':''} ${show?(s.miss?'miss':'good'):''}" data-p="${si}" ${lock?'disabled':''} aria-pressed="${on}"><span class="n">${'ABC'[k]}</span><span>${stHTML(s,cl,show)}${show?`<span class="an">${stVerdict(s)}${s.w}</span>`:''}</span></button>`}).join('')}</div>${lockMsg(5)}`;
  if(!lock)h+=`<div class="row"><button id="pickSend" ${me.pick==null?'disabled':''}>送出答案</button></div>`;
  if(show)h+=`<div class="row"><span class="got">${pickPts(f,me.pick)?'選對了！':'選錯了，看看差在哪裡'}・得 ${pickPts(f,me.pick)} 分 <small>（滿分 ${PTS.pick}）</small></span></div><p class="note">色塊代表 S.M.A.R.T. 的元素；紅色波浪線是有問題的地方。</p>`;
  return h;
}

/* ---------- 總結 ---------- */
function vSummary(f,fi){
  const best=f.st.find(x=>!x.miss),cl=onlineClauses(f,me);
  return `<h2>總結：${esc(GN[me.gid])}的問題定義工作表</h2>
   <div class="fam mini"><div class="pic">${famSVG(fi)}</div><div class="tx"><h3>${f.n}</h3><span class="pp">你們扮演：${f.role}</span></div></div>
   <h3 style="margin-top:20px">問題敘述</h3><div class="psbox">${stHTML(best,cl,true)}</div>
   <h3 style="margin-top:20px">你們的工作表</h3><p class="note">✓ 放對、✗ 放錯（後面寫出應放的格子）。這份也同步在主持人畫面上檢討。</p>
   ${wsHTML(f,me.sort)}
   <h3 style="margin-top:20px">你們抽到的突發狀況</h3>
   <ul>${[0,1].map(s=>{const t=f.tw[me.tw[s]];return t?`<li><b>${twLabel(t)}</b>：${esc(t.t)}<br><span class="note">調整：${t.c}</span></li>`:`<li class="note">（第 ${s+1} 張沒抽）</li>`}).join('')}</ul>
   <h3 style="margin-top:20px">得分</h3>${scoreTable(onlineScore(f,me))}<p class="note">${RULES}</p>
   ${cmpHTML()}`;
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
  else if(sg===2)h=vSort(f);
  else if(sg===3||sg===4)h=vTwist(f,TW_ST[sg]);
  else if(sg===5)h=vPick(f);
  else h=vSummary(f,fi);
  m.innerHTML=`<div class="w stage">${h}</div>`;
}
function tick(){
  const e=$('#cd');
  if(!ST||!ST.endAt||ST.tStage!==ST.stage){e.textContent='';e.classList.remove('end');return}
  const left=ST.endAt-Date.now();
  e.textContent=left>0?fmt(left):'時間到';e.classList.toggle('end',left<=0&&left>-4000);
  const n=ST.stage,k=`${ST.round}-${n}-${ST.endAt}`;
  if(left<=0&&upKey!==k){
    upKey=k;sel=null;
    if(me.gid&&[2,3,4,5].includes(n)&&!sentOf(n)&&FAM[ST.fam?.[me.gid]]){setSent(n);me.auto[n]=1;push()}
    render();
  }
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const g=s=>e.target.closest(s);let x;
  if(x=g('[data-g]')){
    const id=x.dataset.g,c=claimOf(id);
    if(c&&c!==CID){pend='';gMsg=`「${GN[id]}」已被別人選走，請選擇自己的組別。`;return render()}
    pend=id===me.gid?'':id;gMsg='';return render();
  }
  if(g('#gSend')&&pend){
    if(!ST){gMsg='還在連線主持人，請稍候再按。';return render()}
    NET.pub('j/'+CID,{cid:CID,gid:pend,round:ST.round,at:Date.now()});
    gMsg='送出中…';clearTimeout(gWait);gWait=setTimeout(()=>{if(pend){gMsg='還沒收到主持人確認，請再按一次「送出組別」。';render()}},7000);
    return render();
  }
  if(!ST)return;
  const f=FAM[ST.fam?.[me.gid]],sg=ST.stage|0;
  if(g('#draw')&&!timeUp(1)){me.drawReq=Date.now();shufUntil=Date.now()+1600;push();render();setTimeout(render,1700);setTimeout(render,8000);return}
  if(!f||locked(sg))return;
  if(sg===2){
    if(x=g('[data-c]')){const i=+x.dataset.c;if(me.sort[i]){delete me.sort[i];sel=null;push()}else sel=sel===i?null:i;return render()}
    if(x=g('[data-b]')){if(sel!=null){me.sort[sel]=x.dataset.b;sel=null;push();render()}return}
    if(g('#sortSend')){me.sortSent=true;push();return render()}
  }
  if(sg===3||sg===4){
    const s=TW_ST[sg];
    if(g('#tdraw')&&me.tw[s]<0){const pool=f.tw.map((_,i)=>i).filter(i=>i!==me.tw[1-s]);me.tw[s]=pool[Math.floor(Math.random()*pool.length)];me.twSel[s]=[];push();return render()}
    if(x=g('[data-tk]')){const k=x.dataset.tk,a=me.twSel[s]||[];me.twSel[s]=a.includes(k)?a.filter(q=>q!==k):[...a,k].slice(-TW_PICK);push();return render()}
    if(g('#twSend')&&(me.twSel[s]||[]).length===TW_PICK){me.twSent[s]=true;push();return render()}
  }
  if(sg===5){
    if(x=g('[data-p]')){me.pick=+x.dataset.p;push();return render()}
    if(g('#pickSend')&&me.pick!=null){me.pickSent=true;push();return render()}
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
  const prev=ST;ST=d;ST.fam=ST.fam||{};ST.rev=ST.rev||{};
  const mine=myClaim();
  if(me.round!==ST.round||mine!==me.gid){if(me.gid&&!mine&&!pend)gMsg='組別已重新開放，請重新選擇你們的組別。';me=fresh(mine,ST.round);sel=null;save();if(mine)push()}
  if(pend&&pend===mine){pend='';gMsg=`✓ 已加入「${GN[mine]}」`;clearTimeout(gWait)}
  else if(pend&&claimOf(pend)&&claimOf(pend)!==CID){gMsg=`「${GN[pend]}」已被別人選走，請選擇自己的組別。`;pend='';clearTimeout(gWait)}
  const key=JSON.stringify([ST.round,ST.stage,ST.fam,ST.rev,ST.tStage,ST.endAt,ST.claim]);
  if(key!==lastKey||!prev){lastKey=key;if(prev&&prev.stage!==ST.stage)sel=null;render()}
  tick();
}
function onGroup(t,d){
  if(!ST||t!=='g/'+me.gid||d.round!==ST.round||!(d.at>me.at)||!Array.isArray(d.tw))return;
  me={...fresh(me.gid,ST.round),...d,gid:me.gid};save();render();
}
injectDefs();render();
NET.sub('state',onState);
NET.connect(n=>{if(!ST)$('#stName').textContent=n>0?'等待主持人…':n<0?'無法載入連線元件':'連線中…'});
NET.onConnect(()=>{if(me.gid&&ST&&myClaim()===me.gid){NET.pub('g/'+me.gid,me)}});
let subbed='';
setInterval(()=>{tick();if(me.gid&&subbed!==me.gid){subbed=me.gid;NET.sub('g/'+me.gid,onGroup)}},500);
}
