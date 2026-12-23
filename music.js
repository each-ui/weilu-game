/* 自玩版背景音樂：〈新年好〉（傳統民謠旋律）即時合成，音量偏小。
   瀏覽器不允許有聲音的自動播放，所以在玩家第一次點擊或按鍵時開始播放。
   右上角按鈕可關閉，選擇會記在這台裝置上。 */
{
const KEY='weilu-solo-music';
const M={ctx:null,out:null,on:false,timer:0,loop:0,noise:null};
let want=(()=>{try{return localStorage.getItem(KEY)!=='off'}catch(e){return true}})();
const MEL=[[0,.5],[0,.5],[0,1],[-5,1],[4,.5],[4,.5],[4,1],[0,1],[0,.5],[4,.5],[7,1],[7,1],[5,.5],[4,.5],[2,2],[2,.5],[4,.5],[5,1],[5,1],[4,.5],[2,.5],[4,1],[0,1],[0,.5],[4,.5],[2,1],[-5,1],[-1,.5],[2,.5],[0,2]];
const ROOT=[0,0,0,-5,-5,0,-5,0];
function tone(f,t,d,type,v){const c=M.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(M.out);o.start(t);o.stop(t+d+.05)}
function hit(t,f,v,d){const c=M.ctx,s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();s.buffer=M.noise;bp.type='bandpass';bp.frequency.value=f;bp.Q.value=4;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(bp);bp.connect(g);g.connect(M.out);s.start(t);s.stop(t+d+.02)}
function playLoop(){
  if(!M.on)return;
  const c=M.ctx,B=.42,t0=c.currentTime+.08,up=M.loop%2===1;let t=t0;
  MEL.forEach(([s,b])=>{const f=523.25*2**(s/12);tone(f,t,b*B*1.7,'triangle',.2);tone(f*2,t,b*B*.9,'sine',up?.08:.04);if(up)tone(f*1.26,t,b*B,'sine',.035);t+=b*B});
  ROOT.forEach((r,i)=>{const tb=t0+i*3*B,f=130.81*2**(r/12);tone(f,tb,B*2.6,'sine',.26);tone(f*1.5,tb+B,B*.9,'sine',.06);tone(f*1.5,tb+2*B,B*.9,'sine',.06);hit(tb,700,.3,.09);hit(tb+B,2600,.08,.04);hit(tb+2*B,2600,.08,.04)});
  if(M.loop%2===0){tone(98,t0,3.2,'sine',.2);tone(147,t0,2.4,'sine',.07);hit(t0,300,.22,.6)}
  M.loop++;M.timer=setTimeout(playLoop,Math.max(200,(t-c.currentTime-.25)*1000));
}
function start(){
  if(M.on)return;
  if(!M.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;M.ctx=new AC();const n=M.ctx.createBuffer(1,M.ctx.sampleRate*.7,M.ctx.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;M.noise=n}
  M.ctx.resume();
  M.out=M.ctx.createGain();M.out.gain.value=.16;M.out.connect(M.ctx.destination);
  M.on=true;M.loop=0;playLoop();ui();
}
function stop(){M.on=false;clearTimeout(M.timer);if(M.out){M.out.gain.setTargetAtTime(0,M.ctx.currentTime,.05);const o=M.out;setTimeout(()=>o.disconnect(),300);M.out=null}ui()}
function ui(){const b=document.getElementById('mBtn');if(!b)return;b.textContent=M.on?'♪ 音樂：開':'♪ 音樂：關';b.setAttribute('aria-pressed',M.on);b.classList.toggle('off',!M.on)}
document.getElementById('mBtn').addEventListener('click',e=>{
  e.stopPropagation();want=!M.on;try{localStorage.setItem(KEY,want?'on':'off')}catch(err){}
  want?start():stop();
});
/* 第一次點擊或按鍵就開始（自動播放的瀏覽器限制） */
const first=e=>{removeEventListener('pointerdown',first,true);removeEventListener('keydown',first,true);if(e.target.closest?.('#mBtn'))return;if(want)start()};
addEventListener('pointerdown',first,true);addEventListener('keydown',first,true);
/* 有些瀏覽器允許直接播放，先試一次 */
if(want){try{const AC=window.AudioContext||window.webkitAudioContext;if(AC){const c=new AC();if(c.state==='running'){M.ctx=c;const n=c.createBuffer(1,c.sampleRate*.7,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;M.noise=n;start()}else c.close()}}catch(e){}}
ui();
}
