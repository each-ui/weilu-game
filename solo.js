/* 單機版：不連線，自己選家庭、自己揭曉答案、自己換關；突發狀況五張都能玩 */
{
const $=s=>document.querySelector(s);
const LS='weilu-solo-v3';
try{localStorage.removeItem('weilu-solo-v1');localStorage.removeItem('weilu-solo-v2')}catch(e){}
const SST=['抽家庭','牌卡歸位','突發狀況 ×5','問題敘述','總結'];
const fresh=(fam=-1)=>({fam,stage:fam<0?0:1,sort:{},sortRev:false,tws:[],cur:-1,twSel:{},twRev:{},pick:null,pickRev:false});
let S=(()=>{try{const d=JSON.parse(localStorage.getItem(LS));if(d&&Array.isArray(d.tws))return d}catch(e){}return fresh()})();
let sel=null;
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}};
const F=()=>FAM[S.fam];
const clauses=f=>S.tws.map(i=>f.tw[i].c);
const twTotal=f=>S.tws.reduce((a,i)=>a+(S.twRev[i]?twPts(f.tw[i],S.twSel[i]):0),0);
const scoreList=f=>[
 {n:'牌卡歸位',got:S.sortRev?sortPts(f,S.sort):0,max:sortMax(f)},
 {n:'突發狀況（5 題）',got:twTotal(f),max:f.tw.length*twMax(),d:`揭曉了 ${S.tws.filter(i=>S.twRev[i]).length} / ${f.tw.length} 題`},
 {n:'問題敘述',got:S.pickRev?pickPts(f,S.pick):0,max:PTS.pick}];
const meta=t=>`<div class="meta"><span>${t}</span></div>`;

function nav(prev,next,extra=''){
  return `<div class="nav"><div>${prev?`<button class="ghost" id="prev">◀ 上一關</button>`:''}</div><div class="row" style="margin:0">${extra}${next?`<button id="next">${next} ▶</button>`:''}</div></div>`;
}
function vChoose(){
  return `<section class="hero"><div class="w">
    <div><div class="kick">《麥肯錫最強問題解決法》第一、二章 實作遊戲</div><h1>圍爐大作戰</h1><div class="sub">自己玩-單機版</div>
    ${flowHTML()}
    <p>七步驟裡，<b>第一步「定義問題」是書中最強調、也最常被跳過的一步</b>。選一個私銀家辦客戶的家庭，把「如何準備年菜？」定義清楚。每一關都由你自己揭曉答案、自己按下一關，四個家庭可以輪流玩，看看不同的組合。</p>
    <p style="font-size:14px">計分：${RULES}</p></div>
    <div>${tableSVG()}</div></div></section>
    <div class="w stage"><h2>選一個家庭</h2><p class="lead">也可以按「隨機抽一個」。</p>
    <div class="row"><button id="rand">隨機抽一個</button></div>
    <div class="pick4">${FAM.map((f,i)=>`<button class="fc" data-f="${i}"><span class="pic">${famSVG(i)}</span><span><b>${f.n}</b><small>${f.p} 人・你扮演 ${f.role}</small></span></button>`).join('')}</div></div>`;
}
function vFam(f){
  return `<h2>第一關：你們家</h2><div class="fam"><div class="pic">${famSVG(S.fam)}</div><div class="tx"><span class="pp">${f.p} 人</span><h3>${f.n}</h3><p>${f.d}</p><span class="role">你扮演：${f.role}</span></div></div>
    <p class="lead">接下來用這家人的角度，把「如何準備年菜？」定義清楚。</p>${nav(true,'開始牌卡歸位')}`;
}
function chip(i,f){
  const c=f.cards[i],p=S.sort[i],st=S.sortRev&&p?(okAt(c,p)?'ok':'bad'):'';
  return `<button class="chip ${c.bs?'bs':''} ${sel===i?'on':''} ${st}" data-c="${i}">${esc(c.t)}</button>`;
}
function vSort(f){
  const idx=f.cards.map((c,i)=>i),left=idx.filter(i=>!S.sort[i]),R=S.sortRev;
  let h=`<h2>第二關：牌卡歸位</h2>${meta(stagePts(2,f))}<p class="lead">這些都是<b>${f.n}</b>過年前會聽到的話。黃色牌卡各有一個正確位置；紫色<b>腦力激盪卡</b>放好幾格都說得通，想想你的理由。<b>先點一張卡，再點要放的格子</b>；點已放好的卡可以拿回來。</p>
   ${R?'':`<div class="pool">${left.length?left.map(i=>chip(i,f)).join(''):'<span class="note">全部放好了，可以揭曉答案。</span>'}</div>`}
   <div class="board">${BOX.map(b=>`<div class="box ${sel!=null&&!R?'target':''}" data-b="${b.k}" role="button" tabindex="0" aria-label="放到 ${b.n}">${boxBody(b)}<div class="drop">${idx.filter(i=>S.sort[i]===b.k).map(i=>chip(i,f)).join('')}</div></div>`).join('')}</div>`;
  let extra='';
  if(!R)extra=`<button class="ghost" id="sortRev" ${left.length?'disabled':''}>${left.length?`還有 ${left.length} 張沒放`:'揭曉答案'}</button>`;
  else{
    const ok=idx.filter(i=>S.sort[i]&&okAt(f.cards[i],S.sort[i])).length,rank=i=>f.cards[i].bs?1:okAt(f.cards[i],S.sort[i])?2:0;
    h+=`<div class="row"><span class="got">答對 ${ok} / ${f.cards.length} 張・得 ${sortPts(f,S.sort)} 分 <small>（滿分 ${sortMax(f)}）</small></span><button class="ghost" id="sortAgain">重新排一次</button></div><ul class="why">${idx.sort((a,b)=>rank(a)-rank(b)).map(i=>{const c=f.cards[i],p=S.sort[i],g=p&&okAt(c,p);
      if(c.bs)return `<li class="b"><b>${g?'✓':'✗'} 腦力激盪：${esc(c.t)}</b>（你放在「${BN[p]}」）<br>可放：${okList(c)}。${c.w}</li>`;
      return `<li class="${g?'g':''}"><b>${g?'✓':'✗'} ${esc(c.t)}</b> → ${g?'':`你放「${BN[p]}」，應放「${BN[c.k]}」。`}${c.w}</li>`}).join('')}</ul>`;
  }
  return h+nav(true,'下一關',extra);
}
function vTwist(f){
  const id=S.tws[S.cur],t=f.tw[id],R=!!S.twRev[id],selK=S.twSel[id]||[],more=S.tws.length<f.tw.length;
  let h=`<h2>第三關：突發狀況 ×5</h2>${meta(`每題${stagePts(3,f)}・5 題共 ${f.tw.length*twMax()} 分`)}<p class="lead">年夜飯開飯前，菜會出狀況，人也會。<b>${f.n}</b>有 ${f.tw.length} 張突發狀況卡，一次抽一張，想想<b>工作表的哪 ${TW_PICK} 格最需要修改？</b>揭曉後再抽下一張。</p>
   <div class="twl">進度：${f.tw.map((x,i)=>{const k=S.tws[i];return k==null?`<span>${i+1}. ？</span>`:`<button class="tv ${S.cur===i?'on':''}" data-tv="${i}">${i+1}. ${twLabel(f.tw[k])}${S.twRev[k]?` ・${twPts(f.tw[k],S.twSel[k])} 分`:''}</button>`}).join('')}</div>
   <div class="twist"><div class="tw-table">${tableSVG({dish:1,hi:t?.d,person:t?.p})}</div><div>`;
  if(!t)return h+`<div class="empty">按下面的按鈕抽第一張卡</div><div class="row"><button id="tdraw">抽突發狀況</button></div></div></div>`+nav(true,'下一關');
  h+=`<div class="tcard">${twIcon(t)}<div><span class="k">${twLabel(t)}</span><p>${esc(t.t)}</p></div></div>
    <h3 style="margin-top:14px">要改哪 ${TW_PICK} 格？<span class="note">（已選 ${selK.length} / ${TW_PICK}）</span></h3>
    <div class="opts">${BOX.map(b=>b.k).map(k=>`<button class="${selK.includes(k)?'on':''} ${R&&t.k.includes(k)?'hit':''}" data-tk="${k}" ${R?'disabled':''} aria-pressed="${selK.includes(k)}">${BN[k]}</button>`).join('')}</div>`;
  if(R){const hit=t.k.filter(k=>selK.includes(k)).length;
    h+=`<div class="advice"><b>建議修改：${t.k.map(k=>BN[k]).join('、')}</b><br>${t.w}<br><span class="got" style="margin-top:8px">選中 ${hit} / ${TW_PICK} 格・得 ${twPts(t,selK)} 分 <small>（滿分 ${twMax()}）</small></span><p class="note" style="margin-top:8px">問題敘述會加入這項調整：「${t.c}」</p></div>`}
  const extra=R?(more?`<button class="ghost" id="tnext">抽下一張（${S.tws.length+1} / ${f.tw.length}）</button>`:'<span class="note">五張都玩過了！</span>'):`<button class="ghost" id="twRev" ${selK.length===TW_PICK?'':'disabled'}>${selK.length===TW_PICK?'揭曉建議':`請選 ${TW_PICK} 格`}</button>`;
  return h+`</div></div>`+nav(true,'下一關',extra);
}
function vPick(f){
  const R=S.pickRev,cl=clauses(f);
  let h=`<h2>第四關：哪一句最符合 S.M.A.R.T.？</h2>${meta(stagePts(5,f))}<p class="lead">根據<b>${f.n}</b>的牌卡和你抽到的突發狀況，整理出三句問題敘述。只有一句五個條件都具備，另外兩句各少了一個。</p>
   ${smartHint()}
   <div class="sts">${f.ord.map((si,n)=>{const s=f.st[si],on=S.pick===si;
     return `<button class="stc ${on?'on':''} ${R?(s.miss?'miss':'good'):''}" data-p="${si}" ${R?'disabled':''} aria-pressed="${on}"><span class="n">${'ABC'[n]}</span><span>${stHTML(s,cl,R)}${R?`<span class="an">${stVerdict(s)}${s.w}</span>`:''}</span></button>`}).join('')}</div>`;
  if(R)h+=`<div class="row"><span class="got">${pickPts(f,S.pick)?'選對了！':'選錯了，看看差在哪裡'}・得 ${pickPts(f,S.pick)} 分 <small>（滿分 ${PTS.pick}）</small></span><button class="ghost" id="pickAgain">重選</button></div><p class="note">色塊代表 S.M.A.R.T. 的元素；紅色波浪線是有問題的地方。</p>`;
  return h+nav(true,'看總結',R?'':`<button class="ghost" id="pickRev" ${S.pick==null?'disabled':''}>揭曉答案</button>`);
}
function vSummary(f){
  const best=f.st.find(x=>!x.miss),others=FAM.map((x,i)=>i).filter(i=>i!==S.fam);
  return `<h2>總結：${f.n}的問題定義工作表</h2>
   <h3 style="margin-top:16px">問題敘述</h3><div class="psbox">${stHTML(best,clauses(f),true)}</div>
   <h3 style="margin-top:20px">你的工作表</h3><p class="note">✓ 放對、✗ 放錯（後面寫出應放的格子）。</p>
   ${wsHTML(f,S.sort)}
   <h3 style="margin-top:20px">得分</h3>${scoreTable(scoreList(f))}<p class="note">${RULES}沒有揭曉的題目不計分。</p>
   <h3 style="margin-top:22px">換一個家庭試試</h3>
   <div class="pick4">${others.map(i=>`<button class="fc" data-f="${i}"><span class="pic">${famSVG(i)}</span><span><b>${FAM[i].n}</b><small>${FAM[i].p} 人</small></span></button>`).join('')}</div>
   ${cmpHTML()}
   ${nav(true,'',`<button class="ghost" id="replay">重玩這個家庭</button><button class="ghost" id="home">回到首頁</button>`)}`;
}
function render(){
  const f=F(),sg=f?S.stage:0;
  $('#prog').innerHTML=SST.map((n,i)=>`<li class="${sg===i+1?'on':sg>i+1?'done':''}">${n}</li>`).join('');
  if(!f){$('#main').innerHTML=vChoose();return}
  $('#main').innerHTML=`<div class="w stage">${[,vFam,vSort,vTwist,vPick,vSummary][sg](f)}</div>`;
}
function go(n){S.stage=n;sel=null;save();render();scrollTo(0,0)}
function startFam(i){S=fresh(i);sel=null;save();render();scrollTo(0,0)}
function drawTw(f){const left=f.tw.map((x,i)=>i).filter(i=>!S.tws.includes(i));if(!left.length)return;S.tws.push(left[Math.floor(Math.random()*left.length)]);S.cur=S.tws.length-1}

document.addEventListener('click',e=>{
  const g=s=>e.target.closest(s);let x;
  if(x=g('[data-f]'))return startFam(+x.dataset.f);
  if(g('#rand'))return startFam(Math.floor(Math.random()*FAM.length));
  if(g('#home')){S.fam=-1;save();render();return scrollTo(0,0)}
  const f=F();if(!f)return;
  if(g('#prev'))return S.stage<=1?(S.fam=-1,save(),render()):go(S.stage-1);
  if(g('#next'))return go(S.stage+1);
  if(g('#replay'))return startFam(S.fam);
  if(S.stage===2){
    if(g('#sortAgain')){S.sort={};S.sortRev=false;save();return render()}
    if(S.sortRev)return;
    if(x=g('[data-c]')){const i=+x.dataset.c;if(S.sort[i]){delete S.sort[i];sel=null}else sel=sel===i?null:i;save();return render()}
    if(x=g('[data-b]')){if(sel!=null){S.sort[sel]=x.dataset.b;sel=null;save();render()}return}
    if(g('#sortRev')){S.sortRev=true;save();return render()}
  }
  if(S.stage===3){
    if(g('#tdraw')||g('#tnext')){drawTw(f);save();return render()}
    if(x=g('[data-tv]')){S.cur=+x.dataset.tv;save();return render()}
    const id=S.tws[S.cur];if(id==null||S.twRev[id])return;
    if(x=g('[data-tk]')){const k=x.dataset.tk,a=S.twSel[id]||[];S.twSel[id]=a.includes(k)?a.filter(q=>q!==k):[...a,k].slice(-TW_PICK);save();return render()}
    if(g('#twRev')&&(S.twSel[id]||[]).length===TW_PICK){S.twRev[id]=true;save();return render()}
  }
  if(S.stage===4){
    if(g('#pickAgain')){S.pick=null;S.pickRev=false;save();return render()}
    if(S.pickRev)return;
    if(x=g('[data-p]')){S.pick=+x.dataset.p;save();return render()}
    if(g('#pickRev')){S.pickRev=true;save();return render()}
  }
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;
  const x=e.target.closest('[data-b]');
  if(x&&!e.target.closest('[data-c]')){e.preventDefault();x.click()}
});
injectDefs();render();
}
