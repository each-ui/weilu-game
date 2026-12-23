/* 單機自玩版：不連線，自己選家庭、自己揭曉答案、自己換關 */
{
const $=s=>document.querySelector(s);
const LS='weilu-solo-v1';
const fresh=(fam=-1,done=[])=>({fam,stage:fam<0?0:1,sort:{},sortRev:false,tw:-1,seen:[],twSel:[],twRev:false,pick:null,pickRev:false,done});
let S=(()=>{try{return {...fresh(),...JSON.parse(localStorage.getItem(LS))}}catch(e){return fresh()}})();
let sel=null;
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}};
const F=()=>FAM[S.fam];
const score=()=>scoreOf('me',{sort:S.sort,sortSent:S.sortRev,tw:S.tw,twSel:S.twSel,twSent:S.twRev,pick:S.pick,pickSent:S.pickRev},{fam:{me:S.fam}});

function nav(prev,next,extra=''){
  return `<div class="nav"><div>${prev?`<button class="ghost" id="prev">◀ 上一關</button>`:''}</div><div class="row" style="margin:0">${extra}${next?`<button id="next">${next} ▶</button>`:''}</div></div>`;
}
function vChoose(){
  return `<section class="hero"><div class="w">
    <div><div class="kick">《麥肯錫最強問題解決法》第一、二章 實作遊戲</div><h1>圍爐大作戰</h1><div class="sub">自己玩版</div>
    <div class="steps"><span class="on">1 定義問題</span><span>2 分解</span><span>3 排序</span><span>4 計畫</span><span>5 分析</span><span>6 統合</span><span>7 溝通</span></div>
    <p>七步驟裡，<b>第一步「定義問題」是書中最強調、也最常被跳過的一步</b>。選一個私銀家辦客戶的家庭，把「如何準備年菜？」定義清楚。每一關都由你自己揭曉答案、自己按下一關，四個家庭可以輪流玩，看看不同的組合。</p></div>
    <div>${tableSVG()}</div></div></section>
    <div class="w stage"><h2>選一個家庭</h2><p class="lead">也可以按「隨機抽一個」。玩過的家庭會打勾。</p>
    <div class="row"><button id="rand">隨機抽一個</button></div>
    <div class="pick4">${FAM.map((f,i)=>`<button class="fc" data-f="${i}"><span class="pic">${famSVG(i)}</span><span><b>${f.n}</b><small>${f.p} 人・你扮演 ${f.role}</small>${S.done.includes(i)?'<br><span class="done">✓ 玩過了</span>':''}</span></button>`).join('')}</div></div>`;
}
function vFam(f){
  return `<h2>第一關：你們家</h2><div class="fam"><div class="pic">${famSVG(S.fam)}</div><div class="tx"><span class="pp">${f.p} 人</span><h3>${f.n}</h3><p>${f.d}</p><span class="role">你扮演：${f.role}</span></div></div>
    <p class="lead">接下來用這家人的角度，把「如何準備年菜？」定義清楚。</p>${nav(true,'開始牌卡歸位')}`;
}
function chip(i,f){
  const c=f.cards[i],p=S.sort[i],st=S.sortRev&&p?(okAt(c,p)?'ok':'bad'):'';
  return `<button class="chip ${c.bs?'bs':''} ${sel===i?'on':''} ${st}" data-c="${i}">${c.t}</button>`;
}
function vSort(f){
  const idx=f.cards.map((c,i)=>i),left=idx.filter(i=>!S.sort[i]),R=S.sortRev;
  let h=`<h2>第二關：牌卡歸位</h2><p class="lead">這些都是<b>${f.n}</b>過年前會聽到的話。黃色牌卡各有一個正確位置；紫色<b>腦力激盪卡</b>放好幾格都說得通，想想你的理由。<b>先點一張卡，再點要放的格子</b>；點已放好的卡可以拿回來。</p>
   ${R?'':`<div class="pool">${left.length?left.map(i=>chip(i,f)).join(''):'<span class="note">全部放好了，可以揭曉答案。</span>'}</div>`}
   <div class="board">${BOX.map(b=>`<div class="box ${sel!=null&&!R?'target':''}" data-b="${b.k}" role="button" tabindex="0" aria-label="放到 ${b.n}"><h4>${b.n}</h4><p>${b.q}</p><div class="drop">${idx.filter(i=>S.sort[i]===b.k).map(i=>chip(i,f)).join('')}</div></div>`).join('')}</div>`;
  let extra='';
  if(!R)extra=`<button class="ghost" id="sortRev" ${left.length?'disabled':''}>${left.length?`還有 ${left.length} 張沒放`:'揭曉答案'}</button>`;
  else{
    const ok=idx.filter(i=>S.sort[i]&&okAt(f.cards[i],S.sort[i])).length,rank=i=>f.cards[i].bs?1:okAt(f.cards[i],S.sort[i])?2:0;
    h+=`<div class="row"><span class="score">答對 ${ok} / ${f.cards.length}</span><button class="ghost" id="sortAgain">重新排一次</button></div><ul class="why">${idx.sort((a,b)=>rank(a)-rank(b)).map(i=>{const c=f.cards[i],p=S.sort[i],g=p&&okAt(c,p);
      if(c.bs)return `<li class="b"><b>腦力激盪：${c.t}</b>${p?`（你放在「${BN[p]}」）`:''}<br>${c.w}</li>`;
      return `<li class="${g?'g':''}"><b>${c.t}</b> → ${g?'':`應放「${BN[c.k]}」，`}${c.w}</li>`}).join('')}</ul>`;
  }
  return h+nav(true,'下一關',extra);
}
function vTwist(f){
  const t=f.tw[S.tw],R=S.twRev;
  let h=`<h2>第三關：圍爐突發狀況</h2><p class="lead">年夜飯桌上，菜會出狀況，人也會。<b>${f.n}</b>有 ${f.tw.length} 張突發狀況卡，抽一張，想想<b>工作表的哪幾格需要改？</b>揭曉後可以再抽下一張。</p>
   <div class="twist"><div class="tw-table">${tableSVG({dish:1,hi:t?.d,person:t?.p})}</div><div>`;
  if(!t)return h+`<div class="empty">按下面的按鈕抽一張卡</div><div class="row"><button id="tdraw">抽突發狀況</button></div></div></div>`+nav(true,'下一關');
  h+=`<div class="tcard">${twIcon(t)}<div><span class="k">${twLabel(t)}</span><p>${t.t}</p></div></div>
    <div class="twl">已抽過：${f.tw.map((x,i)=>`<span class="${i===S.tw?'on':''}">${S.seen.includes(i)?twLabel(x):'？'}</span>`).join('')}</div>
    <h3 style="margin-top:14px">要改哪幾格？（可複選）</h3>
    <div class="opts">${[...BOX.map(b=>b.k),'ps'].map(k=>`<button class="${S.twSel.includes(k)?'on':''} ${R&&t.k.includes(k)?'hit':''}" data-tk="${k}" ${R?'disabled':''} aria-pressed="${S.twSel.includes(k)}">${BN[k]}</button>`).join('')}</div>`;
  if(R)h+=`<div class="advice"><b>建議修改：${t.k.map(k=>BN[k]).join('、')}</b><br>${t.w}<br><span class="note">你選中 ${t.k.filter(k=>S.twSel.includes(k)).length} / ${t.k.length} 格。答案不唯一，說得出理由最重要。</span></div>`;
  const more=S.seen.length<f.tw.length;
  const extra=R?(more?`<button class="ghost" id="tnext">再抽一張</button>`:''):`<button class="ghost" id="twRev" ${S.twSel.length?'':'disabled'}>揭曉建議</button>`;
  return h+`</div></div>`+nav(true,'下一關',extra);
}
function vPick(f){
  const R=S.pickRev;
  let h=`<h2>第四關：哪一句最符合 S.M.A.R.T.？</h2><p class="lead">根據<b>${f.n}</b>的牌卡與突發狀況整理出三句問題敘述。只有一句五個條件都具備，另外兩句各少了一個。</p>
   <div class="smart">${SMART.map(m=>`<div><b>${m[0]}</b><i>${m[1]}</i>${m[2]}</div>`).join('')}</div>
   <div class="sts">${f.ord.map((si,n)=>{const s=f.st[si],on=S.pick===si;
     return `<button class="stc ${on?'on':''} ${R?(s.miss?'miss':'good'):''}" data-p="${si}" ${R?'disabled':''} aria-pressed="${on}"><span class="n">${'ABC'[n]}</span><span>${s.t}${R?`<span class="an"><b>${s.miss?'少了 '+s.miss+'：'+SMART.find(m=>m[0]===s.miss)[1]:'五項都具備'}</b>　${s.w}</span>`:''}</span></button>`}).join('')}</div>`;
  if(R)h+=`<div class="row"><span class="score">${f.st[S.pick]&&!f.st[S.pick].miss?'選對了！':'再看一次差在哪裡'}</span><button class="ghost" id="pickAgain">重選</button></div>`;
  return h+nav(true,'看總結',R?'':`<button class="ghost" id="pickRev" ${S.pick==null?'disabled':''}>揭曉答案</button>`);
}
function vSummary(f){
  const s=score(),best=f.st.find(x=>!x.miss),others=FAM.map((x,i)=>i).filter(i=>i!==S.fam);
  return `<h2>總結：${f.n}的問題定義工作表</h2><p class="lead">把牌卡放回正確位置，就是一張完整的問題定義工作表。最上面那句，就是這一家的問題敘述。</p>
   <div class="psbox">問題敘述：${best.t}</div>
   <div class="sheet">${BOX.map(b=>`<div><h4>${b.n}</h4><ul>${f.cards.filter(c=>c.k===b.k).map(c=>`<li>${c.t}</li>`).join('')}</ul></div>`).join('')}</div>
   <h3 style="margin-top:22px">得分 <span class="score">${s.total}</span></h3>
   <p class="note">牌卡 ${s.sort} 分・突發狀況 ${s.tw} 分・問題敘述 ${s.pick} 分（沒有揭曉的關卡不計分）</p>
   <h3 style="margin-top:22px">換一個家庭試試</h3>
   <div class="pick4">${others.map(i=>`<button class="fc" data-f="${i}"><span class="pic">${famSVG(i)}</span><span><b>${FAM[i].n}</b><small>${FAM[i].p} 人</small>${S.done.includes(i)?'<br><span class="done">✓ 玩過了</span>':''}</span></button>`).join('')}</div>
   ${nav(true,'',`<button class="ghost" id="replay">重玩這個家庭</button><button class="ghost" id="home">回到首頁</button>`)}`;
}
function render(){
  const f=F(),sg=f?S.stage:0;
  $('#prog').innerHTML=STAGES.slice(1).map((n,i)=>`<li class="${sg===i+1?'on':sg>i+1?'done':''}">${n.replace(/^第.關 /,'')}</li>`).join('');
  if(!f){$('#main').innerHTML=vChoose();return}
  $('#main').innerHTML=`<div class="w stage">${[,vFam,vSort,vTwist,vPick,vSummary][sg](f)}</div>`;
}
function go(n){S.stage=n;sel=null;if(n===5&&!S.done.includes(S.fam))S.done.push(S.fam);save();render();scrollTo(0,0)}
function startFam(i){S=fresh(i,S.done);sel=null;save();render();scrollTo(0,0)}
function drawTw(f){const left=f.tw.map((x,i)=>i).filter(i=>!S.seen.includes(i));const i=left[Math.floor(Math.random()*left.length)];S.tw=i;S.seen.push(i);S.twSel=[];S.twRev=false}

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
    if(S.twRev)return;
    if(x=g('[data-tk]')){const k=x.dataset.tk;S.twSel=S.twSel.includes(k)?S.twSel.filter(a=>a!==k):[...S.twSel,k];save();return render()}
    if(g('#twRev')){S.twRev=true;save();return render()}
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
