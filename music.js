/* 自玩版背景音樂：bgm.m4a（無版權春節音樂），循環播放、音量偏小。
   瀏覽器不允許有聲音的自動播放時，會在玩家第一次點擊或按鍵時開始。
   右上角按鈕可開關。 */
{
const VOL=+(document.getElementById("mBtn")?.dataset.vol||0.25);
const a=new Audio('bgm.m4a');
a.loop=true;a.preload='auto';a.volume=VOL;
let want=true;
const btn=document.getElementById('mBtn');
function ui(){const on=!a.paused;btn.textContent=on?'♪ 音樂：開':'♪ 音樂：關';btn.setAttribute('aria-pressed',on);btn.classList.toggle('off',!on)}
function play(){a.volume=VOL;const p=a.play();if(p&&p.catch)p.catch(()=>{});}
a.addEventListener('play',ui);a.addEventListener('pause',ui);
btn.addEventListener('click',e=>{e.stopPropagation();want=a.paused;want?play():a.pause()});
const first=e=>{removeEventListener('pointerdown',first,true);removeEventListener('keydown',first,true);if(e.target.closest&&e.target.closest('#mBtn'))return;if(want&&a.paused)play()};
addEventListener('pointerdown',first,true);addEventListener('keydown',first,true);
play();ui();
}
