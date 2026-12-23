/* 圍爐大作戰：共用資料與繪圖（主持人頁與玩家頁都會載入） */
const GROUPS=[{id:'g1',n:'部長組'},{id:'g2',n:'B組'},{id:'g3',n:'C組'},{id:'g4',n:'D組'}];
const GN=Object.fromEntries(GROUPS.map(g=>[g.id,g.n]));
const STAGES=['開場說明','第一關 抽家庭','第二關 牌卡歸位','第三關 圍爐突發狀況','第四關 選出問題敘述','總結'];
const BOX=[
 {k:'dm',n:'決策者',q:'要應付的聽眾是誰？誰需要作出決策/行動？'},
 {k:'sc',n:'成功標準/指標',q:'決策者如何評斷解決問題的工作是否成功？'},
 {k:'fo',n:'影響決策者的重要力量',q:'他們的關心及課題是甚麼？如何處理衝突的議程？'},
 {k:'tm',n:'解決問題的時間範圍',q:'需要多快得出解答？'},
 {k:'sp',n:'範圍/限制',q:'甚麼是禁區或不在考慮範圍？'},
 {k:'ac',n:'需要的準確度',q:'解答的準確度需要到甚麼程度？'}];
const BN=Object.fromEntries(BOX.map(b=>[b.k,b.n]));BN.ps='問題敘述本身';
const SMART=[
 ['S','具體 Specific','說得出為誰、做什麼，範圍不會包山包海'],
 ['M','可衡量 Measurable','有數字或一句能判斷成敗的標準，不是「滿意」「溫馨」'],
 ['A','行動導向 Action-oriented','讀完就知道要交付什麼成果，不只是「了解」「研究」'],
 ['R','相關 Relevant','對準決策者真正在乎的事，而不是別的目標'],
 ['T','有時限 Time-bound','有明確的截止時間']];
const DISH={fish:['全魚','d-fish'],jar:['佛跳牆','d-jar'],green:['長年菜','d-green'],cake:['年糕','d-cake'],pot:['火鍋','d-pot'],chicken:['白斬雞','d-chicken']};
const TABLE=[['fish','dm'],['jar','sc'],['green','fo'],['cake','tm'],['pot','sp'],['chicken','ac']];

const FAM=[
{n:'跨國家庭',p:10,role:'長女 Grace（主辦人）',
 d:'林家是私銀的家辦客戶。全家分散在倫敦、紐約、上海工作和讀書，除夕前從各地飛回台北團圓。飲食分成中式派與西式派，英國女婿 David 第一次在台灣過年，而且有忌口。',
 cards:[
  {t:'長女 Grace：今年主辦，菜單和分工由她決定',k:'dm',w:'她是要做決策、採取行動的人。'},
  {t:'林董：「一家人難得到齊」，這桌要讓他點頭',k:'dm',w:'一家之主是最終的評價者，也是要應付的聽眾。'},
  {t:'10 位家人每人都吃到至少一道自己愛吃的菜',k:'sc',w:'可以逐人檢查的成功標準。'},
  {t:'中式派要傳統年菜，西式派想吃牛排、沙拉',k:'fo',w:'兩派口味是互相衝突的議程，要先看見。'},
  {t:'大家都希望第一次來的 David 覺得被歡迎',k:'fo',w:'家人的關心會影響決策。'},
  {t:'最後一位家人除夕早上 7 點才落地桃園',k:'tm',w:'限制了開飯時間與能幫忙的人手。'},
  {t:'David 不吃帶殼海鮮和內臟',k:'sp',w:'忌口是硬限制：哪些菜不在考慮範圍。'},
  {t:'中式年菜照傳統做，西式菜 2–3 道就好',k:'ac',w:'準確度：哪一邊要做足，哪一邊點到為止。'},
  {t:'時差：大家剛飛回來都很累，晚餐不宜太晚',k:'tm',alt:['sp','sc'],bs:1,w:'是時間範圍、限制，還是成功標準的一部分？討論：它會不會改變開飯時間？'},
  {t:'家辦提議：請主廚到府外燴，全部交給專業',k:'sp',alt:['ac','fo'],bs:1,w:'這其實已經是一個「解法」。問題還沒定義清楚就先選解法，容易把問題鎖死。它是可用資源（範圍），還是一股力量？'}],
 tw:[
  {d:'fish',t:'整條魚的魚頭正對著 David，他嚇到不敢動筷子。',k:['fo','ac'],w:'文化差異是一股力量：要不要放寬「整條魚」這個準確度要求？可以魚頭朝向長輩，或改成去骨魚片。'},
  {d:'pot',t:'火鍋湯底訂成了海鮮鍋，David 一口都不能吃。',k:['sp'],w:'忌口限制沒有落實到每一道菜。範圍/限制要寫清楚，分工時每個人都看得到。'},
  {p:{n:'弟弟',o:{b:'#2f6fb0',x:['cap','suit']}},t:'紐約的弟弟班機延誤，除夕晚上 9 點才到家。',k:['tm','sc'],w:'時間範圍被打亂，也挑戰成功標準：「全家到齊才開飯」，還是「先開飯、留一份給他」？要回頭問林董。'}],
 st:[
  {t:'在除夕晚上 7 點前，為從各地飛回的 10 位家人準備一桌中西兼顧、完全避開 David 忌口的年夜飯，讓林董看到全家團圓，且每人都吃到至少一道自己愛吃的菜。',miss:'',w:'具體（10 位家人、中西兼顧、避開忌口）、可衡量（每人至少一道愛吃的菜）、行動導向（準備一桌）、相關（林董最在意團圓）、有時限（除夕 7 點前）。'},
  {t:'為從各地飛回的 10 位家人準備一桌中西兼顧、完全避開 David 忌口的年夜飯，讓林董看到全家團圓，且每人都吃到至少一道自己愛吃的菜。',miss:'T',w:'幾乎完美，但少了時限。家人陸續落地又有時差，沒有開飯時間，就排不出採買和分工。'},
  {t:'在除夕晚上 7 點前，為從各地飛回的 10 位家人準備一桌中西兼顧、完全避開 David 忌口的年夜飯，讓林董和大家都覺得這次團圓很溫馨。',miss:'M',w:'「很溫馨」聽起來對，卻無法衡量。對照牌卡裡的「每人至少一道愛吃的菜」，就知道怎樣算成功。'}],
 ord:[1,2,0]},
{n:'大家庭',p:16,role:'媳婦小雯（第一次主辦）',
 d:'陳家是私銀的家辦客戶，三代同堂共 16 人。今年由媳婦小雯第一次主辦年夜飯。婆婆除夕中午要拜拜，對年菜有既定印象：菜要照傳統、菜名要吉祥，這樣才有福氣。',
 cards:[
  {t:'小雯：第一次主辦，菜單和分工由她來定',k:'dm',w:'她是要做決策、採取行動的人。'},
  {t:'婆婆：拜拜供品和年菜，最後都要她點頭',k:'dm',w:'握有認可權，是真正要應付的聽眾。'},
  {t:'婆婆拜完說「這桌有福氣」',k:'sc',w:'這就是決策者評斷成功的方式。'},
  {t:'婆婆相信菜名要吉祥：「年年有餘」「長長久久」',k:'fo',w:'決策者的信念會左右每一道菜的選擇。'},
  {t:'小雯不想被拿來和婆婆過去 30 年比較',k:'fo',w:'主辦人自己的顧慮，也是影響決策的力量。'},
  {t:'除夕中午 12 點前要擺好拜拜供品',k:'tm',w:'比年夜飯更早的硬時限。'},
  {t:'在老家三合院辦，廚房只有兩口爐',k:'sp',w:'設備限制。'},
  {t:'供品照古禮一樣不能少，其他菜可以外帶',k:'ac',w:'準確度：哪裡要分毫不差，哪裡可以將就。'},
  {t:'魚要留一段不吃完，才有「年年有餘」',k:'ac',alt:['fo','sc'],bs:1,w:'是做法細節（準確度）、婆婆的信念（力量），還是成功標準？討論：誰在意這件事？'},
  {t:'小叔一家吃素，拜拜的葷菜他們不吃',k:'sp',alt:['fo'],bs:1,w:'是限制條件，還是一股要協調的力量？關鍵在於能不能協商。'}],
 tw:[
  {d:'jar',t:'宅配佛跳牆送來才發現是素的，婆婆說：「這樣不算。」',k:['fo','ac'],w:'婆婆的傳統標準就是準確度要求。要回頭確認：哪幾道菜「一定要照傳統」？'},
  {d:'cake',t:'蒸好的發粿沒有裂開，婆婆說「沒發」不吉利。',k:['ac','sc'],w:'成功標準是婆婆說「有福氣」，而發粿的樣子正是她判斷的依據。供品的準確度要再提高，或先備一份。'},
  {p:{n:'婆婆',o:{old:1,b:'#c7392f',x:['apron']}},t:'婆婆突然說：今年還要拜地基主，要再多備一份供品。',k:['tm','sp'],w:'工作量增加，時間範圍和兩口爐的限制都被擠壓。決策者一句話，計畫就要重排。'}],
 st:[
  {t:'在除夕中午 12 點前備齊拜拜供品、晚上 6 點開飯，用老家兩口爐的廚房，為三代 16 位家人準備一桌菜名吉祥、照古禮的年夜飯，讓婆婆拜完說出「這桌有福氣」。',miss:'',w:'具體（16 位家人、供品加年夜飯）、可衡量（婆婆說「有福氣」）、行動導向、相關（婆婆最在意傳統與福氣）、有時限（中午 12 點、晚上 6 點）。'},
  {t:'在除夕中午 12 點前備齊拜拜供品、晚上 6 點開飯，用老家兩口爐的廚房，為三代 16 位家人準備一桌菜名吉祥、照古禮的年夜飯，盡量讓婆婆滿意。',miss:'M',w:'「盡量滿意」沒有判斷標準。牌卡裡婆婆自己給了標準：拜完說「這桌有福氣」。'},
  {t:'在除夕中午 12 點前備齊拜拜供品、晚上 6 點開飯，用老家兩口爐的廚房，為三代 16 位家人準備一桌擺盤精緻、能在親戚群組被按讚的年夜飯。',miss:'R',w:'具體、可衡量、有時限，但目標偏了：婆婆在意的是傳統與福氣，不是按讚數。和決策者無關的目標，做得再好也沒用。'}],
 ord:[2,0,1]},
{n:'健康優先家庭',p:8,role:'王太太（掌廚）',
 d:'王家是私銀的家辦客戶。一代大家長王董剛做完心導管手術，醫生交代低鹽低油。他最愛焢肉和佛跳牆，而且最討厭被當病人。今年由王太太掌廚。',
 cards:[
  {t:'王太太：今年掌廚，菜單由她決定',k:'dm',w:'她是要做決策、採取行動的人。'},
  {t:'王董吃完說「跟以前一樣好吃」',k:'sc',w:'王董的一句話，就是最直接的成功標準。'},
  {t:'每道菜的鹽、油都符合醫囑',k:'sc',w:'可以逐道檢查的指標。'},
  {t:'王董討厭被當病人，看到「特製餐」會不高興',k:'fo',w:'決策者的情緒與面子會左右方案。'},
  {t:'子女們擔心爸爸，主張乾脆全桌清淡',k:'fo',w:'家人的議程和王董的期待互相衝突。'},
  {t:'除夕晚上 6 點開飯，正值術後第 3 週',k:'tm',w:'時限，也提醒這是恢復期。'},
  {t:'醫囑：一天鹽 5 公克以下、少油、不喝酒',k:'sp',w:'不能跨越的硬限制。'},
  {t:'焢肉和佛跳牆要看起來、吃起來都像，其他菜可以簡化',k:'ac',w:'準確度：兩道招牌要做到位，其他可以將就。'},
  {t:'王董說：「過年不吃焢肉，那還叫過年？」',k:'fo',alt:['sc'],bs:1,w:'是一股力量，還是他心中的成功標準？如果是後者，焢肉一定要上桌。'},
  {t:'孫子們說：「阿公吃什麼，我們就陪他吃什麼。」',k:'fo',alt:['sp','sc'],bs:1,w:'這讓「整桌一起改清淡」變得可能。它是力量、範圍，還是成功標準？'}],
 tw:[
  {d:'jar',t:'佛跳牆湯頭一試，鈉含量超過醫囑。',k:['sp','ac'],w:'限制沒有量化到每一道菜。準確度要提高：這道湯要量鹽，不能靠感覺。'},
  {d:'fish',t:'清蒸魚照慣例要淋一大匙熱油，醫囑說不行。',k:['sp','ac'],w:'傳統做法和醫囑衝突。回到範圍/限制，決定哪些做法要改、改到什麼程度。'},
  {p:{n:'王董',o:{b:'#2f6fb0',h:'#7a6a62',x:['heart']}},t:'王董說：「我已經好了，今年要喝兩杯。」',k:['fo','dm'],w:'病人本人也是決策者之一，而且挑戰醫囑。要重新釐清：誰對「能不能喝」有最後決定權？'}],
 st:[
  {t:'在除夕晚上 6 點前，為包括術後王董在內的 8 位家人，準備一桌每道菜都符合「一天鹽 5 公克以下、少油」醫囑、焢肉和佛跳牆照樣上桌的年夜飯，讓王董吃完說出「跟以前一樣好吃」。',miss:'',w:'具體（8 位家人、兩道招牌照上）、可衡量（每道符合醫囑、王董一句話）、行動導向、相關（王董在意美味與面子）、有時限。'},
  {t:'為包括術後王董在內的 8 位家人，準備一桌每道菜都符合「一天鹽 5 公克以下、少油」醫囑、焢肉和佛跳牆照樣上桌的年夜飯，讓王董吃完說出「跟以前一樣好吃」。',miss:'T',w:'內容完整，卻沒有時限。術後恢復期、除夕開飯時間，都會影響要提早幾天試菜。'},
  {t:'在除夕晚上 6 點前，徹底了解「一天鹽 5 公克以下、少油」的醫囑，並研究王董與 8 位家人對焢肉、佛跳牆等年菜的期待，讓王董吃完說出「跟以前一樣好吃」。',miss:'A',w:'只有「了解」和「研究」，沒有要交付的成果。行動導向的問題敘述，要讓人讀完就知道要端出一桌年夜飯。'}],
 ord:[0,2,1]},
{n:'開始掌權的二代',p:12,role:'二代 Kevin（第一次張羅）',
 d:'張家是私銀的家辦客戶，家族企業正在交棒。二代 Kevin 剛開始接手公司，今年第一次張羅 12 人的年夜飯。剛好媽媽手腕骨折不能下廚，Kevin 想趁這個機會好好贏得爸媽的信任。',
 cards:[
  {t:'Kevin：第一次接手張羅年夜飯',k:'dm',w:'他是要做決策、採取行動的人。'},
  {t:'爸爸（董事長）：看你怎麼辦這桌，就像看你怎麼接班',k:'dm',w:'真正的評價者，也是 Kevin 要贏得信任的人。'},
  {t:'媽媽說：「交給你，我放心。」',k:'sc',w:'一句話就能判斷成敗的成功標準。'},
  {t:'媽媽手骨折還想下廚，覺得年菜不能隨便',k:'fo',w:'決策者的堅持與擔心，會左右方案。'},
  {t:'叔叔們都在看二代能不能撐起場面',k:'fo',w:'家族裡的眼光，是影響決策的力量。'},
  {t:'除夕晚上 6 點開飯，Kevin 前一天還在公司結算',k:'tm',w:'時限，也說明能投入的時間很短。'},
  {t:'媽媽不能出力，家裡阿姨過年返鄉',k:'sp',w:'人力限制。'},
  {t:'媽媽的 3 道招牌菜照她的配方，其他可以訂',k:'ac',w:'準確度：哪幾道要分毫不差。'},
  {t:'Kevin 想用專案甘特圖追進度，爸爸覺得太誇張',k:'fo',alt:['ac'],bs:1,w:'方法本身會影響決策者的觀感。這是力量，還是準確度（管理要多精細）？'},
  {t:'辦得好，爸爸可能把家族聚會都交給 Kevin',k:'sc',alt:['fo'],bs:1,w:'這是成功的「結果」，還是推動 Kevin 的力量？好的成功標準最好當天就能判斷。'}],
 tw:[
  {d:'green',t:'長年菜照媽媽配方炒，她嚐一口說：「太苦，不是這樣。」',k:['ac','sc'],w:'準確度不夠：配方之外還有火候和手感。成功標準是媽媽放心，這道菜要請她口頭指導、再試一次。'},
  {d:'fish',t:'訂的整條石斑少送一條，叔叔一家也要一條。',k:['sp'],w:'資源限制變了。先判斷這是限制問題，再找替代：大盤分切、換魚種。'},
  {p:{n:'媽媽',o:{long:1,h:'#4a2b20',b:'#b0477a',x:['sling']}},t:'媽媽說：「我單手也能炒，你讓開。」',k:['fo','dm'],w:'媽媽想拿回決定權。要回頭問：這次的決策者是誰？讓媽媽「指導」而不是「動手」，同時守住成功標準。'}],
 st:[
  {t:'在除夕晚上 6 點前，由 Kevin 在媽媽不動手、阿姨返鄉的情況下，為 12 位家人辦好一桌包含媽媽 3 道招牌菜的年夜飯，讓媽媽說出「交給你，我放心」，爸爸也看見他撐得起場面。',miss:'',w:'具體（12 位家人、3 道招牌菜）、可衡量（媽媽的一句話）、行動導向、相關（爸媽在意能否交棒）、有時限。'},
  {t:'在除夕晚上 6 點前，由 Kevin 把今年過年的大小事都辦好，讓媽媽說出「交給你，我放心」，爸爸也看見他撐得起場面。',miss:'S',w:'「過年的大小事」範圍太大：年夜飯、紅包、拜年都包進來了，不夠具體，也就無從分工。'},
  {t:'在除夕晚上 6 點前，由 Kevin 在媽媽不動手、阿姨返鄉的情況下，為 12 位家人辦好一桌包含媽媽 3 道招牌菜的年夜飯，讓爸媽覺得 Kevin 真的長大了。',miss:'M',w:'「覺得長大了」無法判斷。牌卡裡媽媽給了明確的標準：「交給你，我放心」。'}],
 ord:[1,0,2]}];

const CMP=[
 ['決策者','基金會環境計畫部領導人、董事會、其他利害關係人','主辦人與點頭的長輩'],
 ['成功標準/指標','4 個過濾標準；能否展示方法的可信度','長輩的一句話、可以逐道檢查的標準'],
 ['重要力量','新基金會的第一個計畫、想建立好聲譽','傳統、信念、面子、家人的擔心'],
 ['時間範圍','至多 15 年，每年考評','拜拜時間、開飯時間、班機時間'],
 ['範圍/限制','不碰政治倡議；每年 1,000–1,500 萬美元','忌口、醫囑、設備、人力'],
 ['需要的準確度','展示一個世代的生態系規模成果','哪幾道菜要分毫不差、哪幾道可以將就']];

/* ---------- helpers ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const okAt=(c,k)=>c.k===k||(c.alt||[]).includes(k);

/* 計分：牌卡每張 1 分；突發狀況每個建議格 2 分、多選 -1；問題敘述選對 5 分 */
function scoreOf(gid,g,st){
  const fi=st?.fam?.[gid];const f=FAM[fi];if(!f||!g)return {sort:0,tw:0,pick:0,total:0};
  let sort=0;if(g.sortSent)f.cards.forEach((c,i)=>{if(g.sort?.[i]&&okAt(c,g.sort[i]))sort++});
  let tw=0;const t=f.tw[g.tw];if(t&&g.twSent){const sel=g.twSel||[];tw=Math.max(0,sel.filter(k=>t.k.includes(k)).length*2-sel.filter(k=>!t.k.includes(k)).length)}
  const pick=g.pickSent&&g.pick!=null&&f.st[g.pick]&&!f.st[g.pick].miss?5:0;
  return {sort,tw,pick,total:sort+tw+pick};
}

/* ---------- drawings ---------- */
function injectDefs(){
  const d=document.createElement('div');
  d.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <symbol id="plate" viewBox="0 0 100 100"><ellipse cx="50" cy="58" rx="46" ry="34" fill="#fff8ea" stroke="#d9c29a" stroke-width="3"/><ellipse cx="50" cy="58" rx="36" ry="25" fill="none" stroke="#e9d9b8" stroke-width="1.5"/></symbol>
  <symbol id="d-fish" viewBox="0 0 100 100"><use href="#plate"/><path d="M16 58 Q40 34 66 54 L86 42 L81 58 L86 74 L66 62 Q40 82 16 58Z" fill="#e8893a"/><path d="M38 50 Q44 58 38 66 M48 48 Q54 58 48 68 M58 51 Q63 58 58 65" stroke="#c96a22" stroke-width="2" fill="none"/><circle cx="27" cy="55" r="3" fill="#3a2320"/><path d="M30 44 l10 -6 M36 46 l12 -5 M44 70 l10 4" stroke="#3f8f4a" stroke-width="3" stroke-linecap="round"/></symbol>
  <symbol id="d-jar" viewBox="0 0 100 100"><path d="M27 40 Q18 70 33 90 H67 Q82 70 73 40Z" fill="#8a4b2a"/><ellipse cx="50" cy="40" rx="25" ry="7" fill="#6b3620"/><path d="M27 38 Q50 14 73 38 Q50 30 27 38Z" fill="#c7392f"/><path d="M26 44 H74" stroke="#f2c14e" stroke-width="3.5"/><text x="50" y="76" text-anchor="middle" font-family="Noto Serif TC,serif" font-weight="900" font-size="22" fill="#f2c14e">福</text></symbol>
  <symbol id="d-green" viewBox="0 0 100 100"><use href="#plate"/><g fill="none" stroke-linecap="round" stroke-width="6"><path d="M18 60 Q50 38 84 58" stroke="#3f8f4a"/><path d="M16 54 Q50 72 84 50" stroke="#5aa860"/><path d="M22 67 Q52 50 80 68" stroke="#2f7a3a"/><path d="M26 50 Q50 62 76 46" stroke="#7cc07a"/></g></symbol>
  <symbol id="d-cake" viewBox="0 0 100 100"><use href="#plate"/><ellipse cx="50" cy="66" rx="30" ry="10" fill="#9c5f25"/><rect x="20" y="46" width="60" height="20" fill="#c4843c"/><ellipse cx="50" cy="46" rx="30" ry="10" fill="#dfa25a"/><ellipse cx="50" cy="44" rx="7" ry="4.5" fill="#b3261e"/><path d="M36 46 q4 -3 8 0 M56 48 q4 -3 8 0" stroke="#b97c35" stroke-width="2" fill="none"/></symbol>
  <symbol id="d-pot" viewBox="0 0 100 100"><path d="M34 26 q-6 -8 0 -14 M50 24 q-6 -8 0 -14 M66 26 q-6 -8 0 -14" stroke="#c9c2bb" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="6" y="46" width="12" height="7" rx="3" fill="#6f777c"/><rect x="82" y="46" width="12" height="7" rx="3" fill="#6f777c"/><path d="M14 44 H86 Q84 84 50 86 Q16 84 14 44Z" fill="#9aa3a8"/><ellipse cx="50" cy="44" rx="36" ry="10" fill="#d9532f"/><circle cx="38" cy="43" r="4" fill="#f4e3b5"/><circle cx="58" cy="41" r="3.5" fill="#3f8f4a"/><circle cx="64" cy="46" r="3" fill="#f4e3b5"/></symbol>
  <symbol id="d-chicken" viewBox="0 0 100 100"><use href="#plate"/><path d="M22 64 Q24 40 52 40 Q78 40 80 58 Q72 74 48 74 Q28 74 22 64Z" fill="#f6dfb0" stroke="#e0bf80" stroke-width="2"/><path d="M74 58 Q92 52 88 70" stroke="#f6dfb0" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M34 52 Q48 46 62 52 M30 62 Q48 56 66 62" stroke="#e0bf80" stroke-width="2" fill="none"/><circle cx="42" cy="70" r="2" fill="#3f8f4a"/><circle cx="56" cy="69" r="2" fill="#3f8f4a"/></symbol>
  </defs></svg>`;
  document.body.prepend(d.firstChild);
}
function fig(x,y,s,o={}){
  const b=o.b||'#c7392f',h=o.old?'#d8d2cc':(o.h||'#2b1b17'),X=o.x||[];
  let hair=o.old
    ?`<circle cy="-56" r="5.5" fill="${h}"/><path d="M-10.5 -44 Q-11 -56 0 -56 Q11 -56 10.5 -44 Q6 -50 0 -50 Q-6 -50 -10.5 -44Z" fill="${h}"/>`
    :`<path d="M-10.5 -44 Q-11 -57 0 -57 Q11 -57 10.5 -44 Q6 -51 0 -51 Q-6 -51 -10.5 -44Z" fill="${h}"/>`;
  if(o.long)hair+=`<path d="M-11 -46 V-31 H-6 V-46Z M11 -46 V-31 H6 V-46Z" fill="${h}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
   ${X.includes('cane')?'<path d="M16 0 V-28 q0 -4 -4 -4" stroke="#6b4a2b" stroke-width="2.5" fill="none" stroke-linecap="round"/>':''}
   ${X.includes('suit')?'<path d="M19 -20 v-5 h7 v5" stroke="#2f6fb0" fill="none" stroke-width="2"/><rect x="14" y="-20" width="17" height="20" rx="2.5" fill="#2f6fb0"/>':''}
   <path d="M-13 0 V-21 Q-13 -34 0 -34 Q13 -34 13 -21 V0 Z" fill="${b}"/>
   ${X.includes('tie')?'<path d="M-5 -34 L0 -28 L5 -34Z" fill="#fff"/><path d="M0 -29 l-3 4 l3 14 l3 -14z" fill="#a81d17"/>':''}
   ${X.includes('apron')?'<path d="M-7 -1 V-25 H7 V-1Z" fill="#fff" opacity=".9"/>':''}
   ${X.includes('heart')?'<path d="M0 -12 l-6 -6 a3.4 3.4 0 0 1 6 -4.5 a3.4 3.4 0 0 1 6 4.5z" fill="#fff"/>':''}
   ${X.includes('sling')?'<path d="M-12 -27 L9 -13 L-12 -12Z" fill="#fff" stroke="#bbb"/>':''}
   ${X.includes('bag')?'<rect x="11" y="-13" width="13" height="10" rx="2" fill="#5a3a22"/><path d="M15 -13 v-3 h5 v3" stroke="#5a3a22" fill="none" stroke-width="1.6"/>':''}
   <circle cy="-44" r="10" fill="#f3c9a5"/>${hair}
   <circle cx="-3.5" cy="-43" r="1.3" fill="#3a2320"/><circle cx="3.5" cy="-43" r="1.3" fill="#3a2320"/>
   <path d="M-3 -38.5 Q0 -36.3 3 -38.5" stroke="#a0524a" stroke-width="1.3" fill="none"/>
   ${o.old?'<circle cx="-3.5" cy="-43" r="3.2" fill="none" stroke="#555" stroke-width="1"/><circle cx="3.5" cy="-43" r="3.2" fill="none" stroke="#555" stroke-width="1"/>':''}
   ${X.includes('cap')?'<path d="M-10.5 -49 Q0 -61 10.5 -49 L17 -48 L10 -46 Q0 -51 -10.5 -46Z" fill="#2f6fb0"/>':''}
  </g>`;
}
const C8=['#c7392f','#2f6fb0','#3d7a5a','#b0477a','#d98a2b','#6a4cc0','#2b8a8a','#8a4b2a'];
const crowd=(n,y,s,x0,x1)=>Array.from({length:n},(_,i)=>fig(x0+(x1-x0)*i/(n-1),y,s,{b:C8[(i*3+n)%8],...(i%3==1?{long:1,h:'#4a2b20'}:{}),...(i%4==3?{old:1}:{})})).join('');
const PLANE=(x,y)=>`<g transform="translate(${x} ${y}) rotate(-12)" fill="#fff" stroke="#9aa3a8" stroke-width=".8"><path d="M0 0 H30 Q37 0 37 3.5 Q37 7 30 7 H0Z"/><path d="M13 3 L5 -11 H10 L21 3Z M13 4 L5 18 H10 L21 4Z M2 3 L-3 -5 H1 L6 3Z"/></g>`;
const SCENE=[
 ()=>PLANE(18,22)+PLANE(150,14)+fig(40,108,.75,{old:1,b:'#8a4b2a'})+fig(72,108,.75,{old:1,long:1,b:'#b0477a'})+fig(168,108,.75,{b:'#2b8a8a',x:['cap']})+fig(200,108,.75,{b:'#6a4cc0',x:['suit']})+fig(82,144,1.05,{long:1,h:'#4a2b20',b:'#c7392f',x:['suit']})+fig(124,146,1.12,{h:'#e0b04a',b:'#2f6fb0'})+fig(164,144,.85,{b:'#3d7a5a'}),
 ()=>`<rect x="186" y="62" width="44" height="24" rx="2" fill="#8a1c14"/><rect x="192" y="50" width="4" height="12" fill="#f2c14e"/><rect x="220" y="50" width="4" height="12" fill="#f2c14e"/><path d="M208 62 v-16" stroke="#6b4a2b" stroke-width="1.5"/><circle cx="208" cy="45" r="1.6" fill="#ff6a00"/>`+crowd(7,92,.55,14,170)+crowd(7,116,.65,24,216)+fig(96,146,1.05,{old:1,b:'#c7392f',x:['apron']})+fig(144,146,1.02,{long:1,h:'#4a2b20',b:'#d98a2b'}),
 ()=>fig(44,108,.75,{b:'#d98a2b'})+fig(196,108,.75,{long:1,b:'#6a4cc0'})+fig(30,140,.6,{b:'#2b8a8a',x:['cap']})+fig(210,140,.6,{b:'#c7392f'})+fig(76,144,1,{long:1,h:'#4a2b20',b:'#b0477a',x:['apron']})+fig(124,146,1.18,{b:'#2f6fb0',h:'#7a6a62',x:['heart']})+fig(170,144,.9,{b:'#3d7a5a'}),
 ()=>crowd(5,96,.6,30,210)+fig(70,144,1,{old:1,b:'#5a3a22',x:['tie']})+fig(118,146,1.12,{b:'#1f2f4a',x:['tie','bag']})+fig(170,144,1,{long:1,h:'#4a2b20',b:'#b0477a',x:['sling']})];
function famSVG(i){
  if(!FAM[i])return '<svg viewBox="0 0 240 150"></svg>';
  return `<svg viewBox="0 0 240 150" role="img" aria-label="${FAM[i].n}"><ellipse cx="120" cy="146" rx="118" ry="10" fill="#e8c9a0" opacity=".6"/>${SCENE[i]()}</svg>`;
}
function tableSVG(o={}){
  const cx=220,cy=208,R=128;
  const pl=TABLE.map(([d,k],i)=>{
    const a=(-90+i*60)*Math.PI/180,x=cx+R*Math.cos(a),y=cy+R*Math.sin(a)*.94,hi=o.hi===d;
    return `<g>${hi?`<circle class="hiR" cx="${x}" cy="${y}" r="50" fill="none" stroke="#f2c14e" stroke-width="6"/>`:''}
      <circle cx="${x}" cy="${y}" r="46" fill="#7d130f" opacity=".35"/>
      <use href="#${DISH[d][1]}" x="${x-34}" y="${y-44}" width="68" height="68"/>
      <rect x="${x-50}" y="${y+18}" width="100" height="${o.dish?22:34}" rx="8" fill="#fff8ea"/>
      <text x="${x}" y="${y+33}" text-anchor="middle" font-size="13" font-weight="700" fill="#6d3b35">${DISH[d][0]}</text>
      ${o.dish?'':`<text x="${x}" y="${y+47}" text-anchor="middle" font-size="${BN[k].length>7?9.5:12}" font-weight="700" fill="#a81d17">${BN[k]}</text>`}
      ${hi?`<circle cx="${x+36}" cy="${y-34}" r="14" fill="#f2c14e" stroke="#3a0e0b" stroke-width="2"/><text x="${x+36}" y="${y-28}" text-anchor="middle" font-size="18" font-weight="900" fill="#3a0e0b">!</text>`:''}</g>`}).join('');
  const per=o.person?`${fig(392,416,1.4,o.person.o)}<path d="M352 296 h80 a8 8 0 0 1 8 8 v26 a8 8 0 0 1 -8 8 h-34 l-8 10 l-4 -10 h-34 a8 8 0 0 1 -8 -8 v-26 a8 8 0 0 1 8 -8z" fill="#f2c14e" stroke="#3a0e0b" stroke-width="2"/><text x="392" y="323" text-anchor="middle" font-size="15" font-weight="900" fill="#3a0e0b">${o.person.n}！</text>`:'';
  return `<svg viewBox="0 0 440 430" role="img" aria-label="年夜飯圓桌">
    <ellipse cx="220" cy="216" rx="198" ry="188" fill="#5e0e0b"/>
    <ellipse cx="220" cy="208" rx="192" ry="182" fill="#c7392f" stroke="#f2c14e" stroke-width="3"/>
    <ellipse cx="220" cy="208" rx="162" ry="152" fill="none" stroke="#f2c14e66" stroke-width="2" stroke-dasharray="4 6"/>
    ${pl}
    <circle cx="220" cy="208" r="58" fill="#fff8ea" stroke="#f2c14e" stroke-width="3"/>
    <circle cx="220" cy="208" r="47" fill="none" stroke="#c7392f" stroke-width="1.5"/>
    <text x="220" y="202" text-anchor="middle" font-family="Noto Serif TC,serif" font-weight="900" font-size="19" fill="#a81d17">問題敘述</text>
    <text x="220" y="226" text-anchor="middle" font-size="12" fill="#6d3b35">我們要解決什麼？</text>
    ${per}</svg>`;
}
const twIcon=t=>t.d?`<svg viewBox="0 0 100 100"><use href="#${DISH[t.d][1]}"/></svg>`:`<svg viewBox="-30 -72 60 76">${fig(0,0,1,t.p.o)}</svg>`;
const twLabel=t=>t.d?'菜色卡・'+DISH[t.d][0]:'人物卡・'+t.p.n;
