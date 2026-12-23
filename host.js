/* 主持人端：切換關卡、計時、揭曉答案、音樂；即時看到四組結果 */
{
const $=s=>document.querySelector(s);
const LS='weilu-host-'+NET.ROOM;
const PLAYER_URL=new URL('./',location.href).href+(NET.ROOM!=='main'?'?room='+NET.ROOM:'');
let ST=(()=>{try{return JSON.parse(localStorage.getItem(LS))}catch(e){return null}})()||{round:Date.now(),stage:0,endAt:0,fam:{},rev:{},v:0};
let G={},resetArm=0;
const NOTES=[
 '說明遊戲名稱與規則，強調「定義問題」是七步驟裡最重要的一步。請各組用手機掃 QR Code、選好組別，下方會顯示已加入的組。',
 '請各組按「抽家庭」，系統保證四組家庭不重複。抽完請各組唸一下自己的家庭故事。若有組抽不到，可按「幫未抽的組抽」。',
 '建議按「3 分」開始計時。各組送出後，按「揭曉答案」讓大家看到對錯；檢討時挑一張紫色腦力激盪卡，請該組說明理由。',
 '各組抽一張屬於自己家庭的菜色卡或人物卡，判斷要改哪幾格。揭曉後點出：問題定義不是一次定案，有新資訊就回頭修正。',
 '三句問題敘述只有一句五項都具備。揭曉後請各組說：另外兩句少了哪一個字母？這三句都是從各組的牌卡內容組出來的。',
 '看分數、讀出各組的完整問題敘述，最後對照書中的鮭魚案例：不管問題大小，都先回答同樣六件事。'];

function save(){try{localStorage.setItem(LS,JSON.stringify(ST))}catch(e){}}
function pub(){ST.v=Date.now();save();NET.pub('state',ST);renderAll()}

/* ---------- group cards ---------- */
function gHead(gid){
  const fi=ST.fam[gid],f=FAM[fi];
  return `<header>${famSVG(fi)}<div><b>${GN[gid]}</b>${f?`${f.n}・${f.p} 人`:'尚未抽家庭'}</div></header>`;
}
function card(gid,body){const on=!!G[gid];return `<div class="gc ${on?'':'off'}">${gHead(gid)}<div class="bd">${body}</div></div>`}
function dash(){
  const sg=ST.stage,ids=GROUPS.map(g=>g.id);
  if(sg===0)return `<h2>開場：掃碼加入</h2>
    <div class="link"><div class="qr" id="qr"></div><div><div class="note">玩家連結（請投影或貼到群組）</div><code>${esc(PLAYER_URL)}</code><div class="row"><button class="ghost" id="copy">複製玩家連結</button><span class="note" id="copyMsg" role="status"></span></div><p class="note">這是主持人頁，請勿分享此頁網址。</p></div></div>
    <div class="g4">${ids.map(id=>card(id,G[id]?'<span class="tag y">✓ 已加入</span>':'<span class="tag n">等待加入…</span>')).join('')}</div>`;
  if(sg===1){
    const none=ids.filter(id=>ST.fam[id]==null);
    return `<h2>第一關：抽家庭</h2>${none.length?`<div class="row"><button class="ghost" id="drawAll">幫未抽的組抽（${none.map(i=>GN[i]).join('、')}）</button></div>`:''}
    <div class="g4">${ids.map(id=>{const f=FAM[ST.fam[id]];return card(id,f?`<p>${f.d}</p><span class="pill">扮演：${f.role}</span>`:'<span class="tag n">還沒抽</span>')}).join('')}</div>`;
  }
  if(sg===2)return `<h2>第二關：牌卡歸位</h2><div class="g4">${ids.map(id=>{
    const f=FAM[ST.fam[id]],g=G[id];if(!f)return card(id,'<span class="tag n">尚未抽家庭</span>');
    const n=Object.keys(g?.sort||{}).length,sc=f.cards.filter((c,i)=>g?.sort?.[i]&&okAt(c,g.sort[i])).length;
    return card(id,`<span class="tag ${g?.sortSent?'y':'n'}">${g?.sortSent?`✓ 已送出・答對 ${sc} / ${f.cards.length}`:`進行中 ${n} / ${f.cards.length}`}</span>
      <dl>${BOX.map(b=>{const its=f.cards.map((c,i)=>i).filter(i=>g?.sort?.[i]===b.k);return `<dt>${b.n}</dt><dd><ul>${its.map(i=>`<li class="${okAt(f.cards[i],b.k)?'ok':'bad'}">${f.cards[i].bs?'（激盪）':''}${f.cards[i].t}</li>`).join('')||'<li class="note">—</li>'}</ul></dd>`}).join('')}</dl>`)}).join('')}</div>`;
  if(sg===3)return `<h2>第三關：圍爐突發狀況</h2><div class="g4">${ids.map(id=>{
    const f=FAM[ST.fam[id]],g=G[id];if(!f)return card(id,'<span class="tag n">尚未抽家庭</span>');
    const t=f.tw[g?.tw];if(!t)return card(id,'<span class="tag n">還沒抽卡</span>');
    const sel=g.twSel||[];
    return card(id,`<div class="tc">${twIcon(t)}<div><span class="pill">${twLabel(t)}</span><br>${t.t}</div></div>
      <span class="tag ${g.twSent?'y':'n'}">${g.twSent?'✓ 已送出':'討論中'}</span>
      <div class="chips">選了：${sel.map(k=>`<span class="${t.k.includes(k)?'hit':'x'}">${BN[k]}</span>`).join('')||'—'}</div>
      <div class="chips">建議：${t.k.map(k=>`<span class="${sel.includes(k)?'hit':'miss'}">${BN[k]}</span>`).join('')}</div>
      <p class="note">${t.w}</p>`)}).join('')}</div>`;
  if(sg===4)return `<h2>第四關：選出問題敘述</h2><div class="g4">${ids.map(id=>{
    const f=FAM[ST.fam[id]],g=G[id];if(!f)return card(id,'<span class="tag n">尚未抽家庭</span>');
    const picked=g?.pick!=null?f.st[g.pick]:null;
    return card(id,`<span class="tag ${g?.pickSent?'y':'n'}">${g?.pickSent?(picked&&!picked.miss?'✓ 已送出・選對':'已送出・選錯'):'討論中'}</span>
      ${f.ord.map((si,n)=>{const s=f.st[si];return `<div style="${g?.pick===si?'outline:3px solid var(--gold);':''}border-radius:8px;padding:6px 8px;background:${s.miss?'#fff6f5':'#eef8f3'}"><b>${'ABC'[n]}</b>　${s.t}<br><span class="note">${s.miss?'少了 '+s.miss:'五項都具備'}</span></div>`}).join('')}`)}).join('')}</div>`;
  const sc=ids.map(id=>({id,...scoreOf(id,G[id],ST)})).sort((a,b)=>b.total-a.total),max=Math.max(1,...sc.map(s=>s.total));
  return `<h2>總結：計分板</h2><div class="bars">${sc.map(s=>`<div class="b"><b>${GN[s.id]}</b><div class="t" style="width:${s.total/max*100}%"></div><span class="v">${s.total}</span></div>`).join('')}</div>
   <p class="note">牌卡每張 1 分；突發狀況選中建議格每格 2 分、多選一格扣 1 分；問題敘述選對 5 分。</p>
   <div class="g4">${ids.map(id=>{const f=FAM[ST.fam[id]];if(!f)return card(id,'—');const s=sc.find(x=>x.id===id);return card(id,`<div class="psbox" style="margin:0;font-size:15px">${f.st.find(x=>!x.miss).t}</div><span class="note">牌卡 ${s.sort}・突發 ${s.tw}・敘述 ${s.pick}</span>`)}).join('')}</div>
   <h3 style="margin-top:24px">對照：鮭魚案例與年菜</h3>
   <div style="overflow-x:auto"><table><thead><tr><th>工作表欄位</th><th>鮭魚案例（書中）</th><th>四個家庭的年菜</th></tr></thead><tbody>${CMP.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div>`;
}
function renderAll(){
  $('#stName').textContent=STAGES[ST.stage];
  $('#tabs').innerHTML=STAGES.map((s,i)=>`<button class="${ST.stage===i?'on':''}" data-st="${i}">${i}. ${s.replace(/^第.關 /,'')}</button>`).join(' ');
  $('#prev').disabled=ST.stage===0;$('#next').disabled=ST.stage===STAGES.length-1;
  const canRev=[2,3,4].includes(ST.stage),r=!!ST.rev[ST.stage];
  const rb=$('#reveal');rb.disabled=!canRev;rb.textContent=r?'✓ 已揭曉（再按收回）':'揭曉答案';rb.classList.toggle('on',r);rb.classList.toggle('gold',r);
  $('#main').innerHTML=dash()+`<div class="notes"><b>主持提示</b>　${NOTES[ST.stage]}</div>`;
  if(ST.stage===0&&window.qrcode){try{const q=qrcode(0,'M');q.addData(PLAYER_URL);q.make();$('#qr').innerHTML=q.createSvgTag(5,2)}catch(e){}}
  tick();
}
function tick(){
  const e=$('#cd'),end=ST.endAt;
  if(!end){e.textContent='';return}
  const left=end-Date.now();e.textContent=left>0?fmt(left):'時間到';e.classList.toggle('end',left<=0&&left>-4000);
}
function assign(gid){
  if(ST.fam[gid]!=null)return false;
  const used=Object.values(ST.fam),free=FAM.map((_,i)=>i).filter(i=>!used.includes(i));
  if(!free.length)return false;
  ST.fam[gid]=free[Math.floor(Math.random()*free.length)];return true;
}

/* ---------- controls ---------- */
document.addEventListener('click',e=>{
  const g=s=>e.target.closest(s);let x;
  if(x=g('[data-st]')){ST.stage=+x.dataset.st;ST.endAt=0;return pub()}
  if(g('#prev')&&ST.stage>0){ST.stage--;ST.endAt=0;return pub()}
  if(g('#next')&&ST.stage<STAGES.length-1){ST.stage++;ST.endAt=0;return pub()}
  if(x=g('[data-tm]')){ST.endAt=Date.now()+(+x.dataset.tm)*1000;return pub()}
  if(g('#tmStop')){ST.endAt=0;return pub()}
  if(g('#reveal')){ST.rev[ST.stage]=!ST.rev[ST.stage];return pub()}
  if(g('#drawAll')){GROUPS.forEach(gr=>assign(gr.id));return pub()}
  if(g('#copy')){navigator.clipboard?.writeText(PLAYER_URL).then(()=>$('#copyMsg').textContent='已複製',()=>$('#copyMsg').textContent='請手動選取複製');return}
  if(g('#reset')){
    const b=$('#reset');
    if(!resetArm){resetArm=setTimeout(()=>{resetArm=0;b.textContent='重設遊戲'},4000);b.textContent='再按一次：清空所有組的結果';return}
    clearTimeout(resetArm);resetArm=0;b.textContent='重設遊戲';
    ST={round:Date.now(),stage:0,endAt:0,fam:{},rev:{},v:0};G={};return pub();
  }
});

/* ---------- network ---------- */
NET.sub('state',(t,d)=>{if(typeof d.v==='number'&&d.v>ST.v){ST=d;ST.fam=ST.fam||{};ST.rev=ST.rev||{};save();renderAll()}});
NET.sub('g/+',(t,d)=>{
  const gid=t.slice(2);if(!GN[gid]||d.round!==ST.round)return;
  if(G[gid]&&!(d.at>G[gid].at))return;
  G[gid]=d;
  if(d.drawReq&&ST.fam[gid]==null&&assign(gid))return pub();
  renderAll();
});
NET.connect(n=>{$('#net').textContent=n>0?`已連線（${n}/2）`:n<0?'連線元件載入失敗':'連線中…'});
NET.onConnect(()=>NET.pub('state',ST));
injectDefs();renderAll();
setInterval(tick,500);

/* ---------- music: 新年好（傳統民謠旋律，即時合成） ---------- */
const M={ctx:null,out:null,on:false,timer:0,loop:0,el:null,noise:null};
const MEL=[[0,.5],[0,.5],[0,1],[-5,1],[4,.5],[4,.5],[4,1],[0,1],[0,.5],[4,.5],[7,1],[7,1],[5,.5],[4,.5],[2,2],[2,.5],[4,.5],[5,1],[5,1],[4,.5],[2,.5],[4,1],[0,1],[0,.5],[4,.5],[2,1],[-5,1],[-1,.5],[2,.5],[0,2]];
const ROOT=[0,0,0,-5,-5,0,-5,0];
function tone(f,t,d,type,v){const c=M.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(M.out);o.start(t);o.stop(t+d+.05)}
function hit(t,f,v,d){const c=M.ctx,s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();s.buffer=M.noise;bp.type='bandpass';bp.frequency.value=f;bp.Q.value=4;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(bp);bp.connect(g);g.connect(M.out);s.start(t);s.stop(t+d+.02)}
function playLoop(){
  if(!M.on)return;
  const c=M.ctx,B=.4,t0=c.currentTime+.08,up=M.loop%2===1;let t=t0;
  MEL.forEach(([s,b])=>{const f=523.25*2**(s/12);tone(f,t,b*B*1.7,'triangle',.2);tone(f*2,t,b*B*.9,'sine',up?.09:.04);if(up)tone(f*1.26,t,b*B,'sine',.04);t+=b*B});
  ROOT.forEach((r,i)=>{const tb=t0+i*3*B,f=130.81*2**(r/12);tone(f,tb,B*2.6,'sine',.28);tone(f*1.5,tb+B,B*.9,'sine',.07);tone(f*1.5,tb+2*B,B*.9,'sine',.07);hit(tb,700,.35,.09);hit(tb+B,2600,.1,.04);hit(tb+2*B,2600,.1,.04)});
  if(M.loop%2===0){tone(98,t0,3.2,'sine',.22);tone(147,t0,2.4,'sine',.08);hit(t0,300,.25,.6)}
  M.loop++;M.timer=setTimeout(playLoop,Math.max(200,(t-c.currentTime-.25)*1000));
}
function synthOn(){
  if(!M.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;M.ctx=new AC();const n=M.ctx.createBuffer(1,M.ctx.sampleRate*.7,M.ctx.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;M.noise=n}
  M.ctx.resume();M.out=M.ctx.createGain();M.out.gain.value=.45;M.out.connect(M.ctx.destination);M.on=true;M.loop=0;playLoop();return true;
}
function synthOff(){M.on=false;clearTimeout(M.timer);if(M.out){M.out.gain.setTargetAtTime(0,M.ctx.currentTime,.05);const o=M.out;setTimeout(()=>o.disconnect(),300);M.out=null}}
const setMu=on=>{const b=$('#mBtn');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.textContent=on?'♪ 播放中':'♪ 過年音樂'};
$('#mBtn').addEventListener('click',async()=>{
  try{
    if(M.el){if(M.el.paused){await M.el.play();setMu(true)}else{M.el.pause();setMu(false)}return}
    if(M.on){synthOff();setMu(false)}else setMu(synthOn());
  }catch(e){setMu(false)}
});
$('#mFileBtn').addEventListener('click',()=>$('#mFile').click());
$('#mFile').addEventListener('change',async e=>{
  const f=e.target.files[0];if(!f)return;
  synthOff();if(M.el){M.el.pause();URL.revokeObjectURL(M.el.src)}
  M.el=new Audio(URL.createObjectURL(f));M.el.loop=true;M.el.volume=.6;
  $('#mFileBtn').textContent='換歌 ✓';
  try{await M.el.play();setMu(true)}catch(err){setMu(false)}
});
}
