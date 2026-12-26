/* 圍爐大作戰：共用資料、計分與繪圖（主持人頁、玩家頁、單機版都會載入） */
const GROUPS=[{id:'g1',n:'部長組'},{id:'g2',n:'B組'},{id:'g3',n:'C組'},{id:'g4',n:'D組'}];
const GN=Object.fromEntries(GROUPS.map(g=>[g.id,g.n]));
/* 連線版關卡、每關時間（秒）、可揭曉的關卡 */
const STAGES=['開場說明','第一關 抽家庭','第二關 牌卡歸位','第三關 突發狀況（一）','第四關 突發狀況（二）','第五關 選出問題敘述','總結'];
const DUR=[0,60,180,60,60,60,0];
const REV_ST=[2,3,4,5];
const BOX=[
 {k:'dm',n:'決策者',q:'誰拍板？誰需要被說服、最後要點頭？',e:'主辦的人、最後說「好」的長輩'},
 {k:'sc',n:'成功標準/指標',q:'怎樣才算成功？最好一句話或一個數字就能判斷。',e:'「每個人都吃到一道愛吃的菜」'},
 {k:'fo',n:'影響決策者的重要力量',q:'誰的期待、擔心、信念或壓力，會左右這個決定？',e:'長輩重傳統、家人互相比較'},
 {k:'tm',n:'解決問題的時間範圍',q:'什麼時候要完成？哪些時間點會卡住？',e:'幾點開飯、誰幾點才到'},
 {k:'sp',n:'範圍/限制',q:'哪些不能做、不能碰？資源只有多少？',e:'忌口、預算、廚房設備、人手'},
 {k:'ac',n:'需要的準確度',q:'哪些要分毫不差，哪些可以將就？',e:'供品照古禮，其他菜外帶也行'}];
const BN=Object.fromEntries(BOX.map(b=>[b.k,b.n]));
const SMART=[
 ['S','具體 Specific','說得出為誰、做什麼，範圍不會包山包海'],
 ['M','可衡量 Measurable','有數字或一句能判斷成敗的標準，不是「滿意」「溫馨」'],
 ['A','行動導向 Action-oriented','讀完就知道要交付什麼成果，不只是「了解」「研究」'],
 ['R','相關 Relevant','對準決策者真正在乎的事，而不是別的目標'],
 ['T','有時限 Time-bound','有明確的截止時間']];
const SMN=Object.fromEntries(SMART.map(m=>[m[0],m[1]]));
const DISH={fish:['全魚','d-fish'],jar:['佛跳牆','d-jar'],green:['長年菜','d-green'],cake:['年糕・發粿','d-cake'],pot:['火鍋','d-pot'],chicken:['白斬雞','d-chicken']};
const TABLE=[['fish','dm'],['jar','sc'],['green','fo'],['cake','tm'],['pot','sp'],['chicken','ac']];

/* 計分：牌卡放對 1 張 1 分；突發狀況每題選 2 格，選中 1 個建議格 2 分；問題敘述選對 5 分 */
const PTS={card:1,tw:2,pick:5};
const TW_PICK=2;

/* 問題敘述寫法：[T][S][M][A][R] 標出 SMART 元素，[!M] 表示「這段有問題」，{tw} 會換成突發狀況的調整 */
const FAM=[
{n:'跨國家庭',p:10,role:'長女 Grace（主辦人）',
 d:'林家是私銀的家辦客戶。全家分散在倫敦、紐約、上海工作和讀書，除夕前從各地飛回台北團圓。飲食分成中式派與西式派，英國女婿 David 第一次在台灣過年，而且有忌口。',
 cards:[
  {t:'Grace：「今年的菜單和分工，我來定。」',k:'dm',w:'她是拍板、分派工作的人，就是決策者。'},
  {t:'林董：全家到齊的這一餐，最後要他點頭說好',k:'dm',w:'一家之主是最後要被說服的人，也是決策者。'},
  {t:'10 個人每人都吃到一道自己愛吃的菜，就算成功',k:'sc',w:'可以逐人檢查、做到了沒一看就知道，是成功標準。'},
  {t:'中式派堅持要傳統年菜，西式派吵著要牛排沙拉',k:'fo',w:'兩派的期待互相拉扯，會左右菜單，是影響決策的力量。'},
  {t:'媽媽很在意第一次來的 David 會不會覺得被冷落',k:'fo',w:'家人的擔心會影響決定，是一股力量。'},
  {t:'除夕晚上 7 點開飯，最後一位家人早上 7 點才落地',k:'tm',w:'有明確的時間點，限制了準備時間和人手。'},
  {t:'David 不吃帶殼海鮮和內臟，一口都不行',k:'sp',w:'沒有商量餘地的忌口，是範圍/限制。'},
  {t:'中式年菜要道地；西式菜 2–3 道、像樣就好',k:'ac',w:'哪邊要做足、哪邊點到為止，就是準確度。'},
  {t:'大家剛下飛機有時差，晚上 9 點以後就撐不住了',k:'tm',alt:['sp'],bs:1,w:'它像時間範圍（飯局不能拖太晚），也像限制（大家的體力）。說得出它會改變什麼就對了。'},
  {t:'家族群組有人提議：「乾脆訂米其林外燴，最省事！」',k:'sp',alt:['fo'],bs:1,w:'這其實已經是「解法」。問題還沒定義清楚就先選解法，容易把問題鎖死。你可以把它當成可用資源（範圍），也可以當成一股想省事的力量。'}],
 tw:[
  {d:'pot',t:'除夕下午，外送的火鍋湯底先到了，打開才發現是海鮮鍋，David 一口都不能吃。',k:['sp','ac'],w:'忌口限制沒有落實到每一道菜。範圍/限制要寫清楚，準確度也要提高：每道菜都要逐項確認食材。',c:'火鍋改成無海鮮湯底'},
  {d:'fish',t:'除夕早上去市場，魚販說石斑賣完了，只剩冷凍魚片。',k:['ac','fo'],w:'中式派堅持「整條魚、年年有餘」是一股力量；要不要放寬「整條、新鮮」這個準確度要求？',c:'全魚可改用其他魚種'},
  {d:'chicken',t:'西式派看到備好的白斬雞，說「看起來沒煮熟」，想改成烤雞。',k:['fo','dm'],w:'兩派口味衝突又浮上來。誰來拍板？回到決策者：Grace 決定，或請林董裁示。',c:'白斬雞旁加一道烤雞'},
  {p:{n:'弟弟',o:{b:'#2f6fb0',x:['cap','suit']}},t:'下午 2 點，紐約的弟弟來電：班機延誤，晚上 9 點才會到家。',k:['tm','sc'],w:'時間範圍被打亂，也挑戰成功標準：「全家到齊才開飯」，還是「先開飯、留一份給他」？要回頭問林董。',c:'幫晚到的弟弟留一份'},
  {p:{n:'姪子姪女',o:{b:'#d98a2b',x:['cap']}},t:'姪子姪女們吵著：吃完年夜飯要有餘興節目，想玩搶紅包遊戲！',k:['sp','fo'],w:'這在「準備年菜」的範圍內嗎？先決定範圍：要納入，就要排時間和人手；不納入，就請別人負責。孩子的期待也是一股力量。',c:'飯後留一段餘興時間'}],
 st:[
  {t:'[T]在除夕晚上 7 點前，[S]為從各地飛回的 10 位家人，[A]端上一桌[S]中西兼顧、完全避開 David 忌口{tw}[A]的年夜飯，[R]讓林董看到全家團圓，[M]而且每人都吃到至少一道自己愛吃的菜。',miss:'',w:'五項都具備：有截止時間（T）、為誰做什麼很清楚（S）、要端出一桌菜（A）、對準林董最在意的團圓（R）、每人至少一道愛吃的菜可以檢查（M）。'},
  {t:'[S]為從各地飛回的 10 位家人，[A]端上一桌[S]中西兼顧、完全避開 David 忌口{tw}[A]的年夜飯，[R]讓林董看到全家團圓，[M]而且每人都吃到至少一道自己愛吃的菜。',miss:'T',w:'幾乎完美，但沒有截止時間。家人陸續落地又有時差，沒有開飯時間，就排不出採買和分工。'},
  {t:'[T]在除夕晚上 7 點前，[S]為從各地飛回的 10 位家人，[A]端上一桌[S]中西兼顧、完全避開 David 忌口{tw}[A]的年夜飯，[R]讓林董看到全家團圓，[!M]大家都覺得這次團圓很溫馨。',miss:'M',w:'「很溫馨」聽起來對，卻沒辦法判斷做到了沒。對照牌卡「每人都吃到一道愛吃的菜」，才知道怎樣算成功。'}],
 ord:[1,2,0]},
{n:'大家庭',p:16,role:'媳婦小雯（第一次主辦）',
 d:'陳家是私銀的家辦客戶，三代同堂共 16 人。今年由媳婦小雯第一次主辦年夜飯。婆婆除夕中午要拜拜，對年菜有既定印象：菜要照傳統、菜名要吉祥，這樣才有福氣。',
 cards:[
  {t:'小雯：第一次主辦，菜單和分工都由她安排',k:'dm',w:'她是安排、拍板的人，就是決策者。'},
  {t:'婆婆：供品和年菜，最後都要她點頭才算數',k:'dm',w:'握有最後認可權，是真正要說服的決策者。'},
  {t:'婆婆拜完拜，說出一句「這桌有福氣」',k:'sc',w:'一句話就能判斷成功與否，是成功標準。'},
  {t:'婆婆深信菜名要吉祥：年年有餘、長長久久',k:'fo',w:'決策者的信念會左右每一道菜的選擇，是一股力量。'},
  {t:'小雯擔心被拿來和婆婆過去 30 年的手藝比較',k:'fo',w:'主辦人自己的壓力，也是影響決策的力量。'},
  {t:'除夕中午 12 點前，拜拜的供品就要擺好',k:'tm',w:'比年夜飯更早的硬時限。'},
  {t:'老家三合院的廚房，只有兩口爐',k:'sp',w:'設備有限，是範圍/限制。'},
  {t:'供品照古禮，一樣都不能少；其他菜可以外帶',k:'ac',w:'哪裡要分毫不差、哪裡可以將就，就是準確度。'},
  {t:'魚要剩一段不吃完，才有「年年有餘」',k:'ac',alt:['fo'],bs:1,w:'這是做法要照規矩（準確度），還是婆婆的信念（力量）？兩種說法都通，重點是誰在意這件事。'},
  {t:'姑姑提議：今年改成每家帶一道菜的「Potluck 年夜飯」！',k:'sp',alt:['fo'],bs:1,w:'這是一個解法，也會改變範圍（不用全部自己煮）。但婆婆會同意嗎？它同時是一股要協調的力量。'}],
 tw:[
  {d:'jar',t:'除夕早上，宅配的佛跳牆送到，打開才發現是素的，婆婆說：「這樣拜不算。」',k:['ac','fo'],w:'婆婆的傳統標準就是準確度要求，也是她的信念。要回頭確認：哪幾道菜一定要照傳統？',c:'佛跳牆改回葷的傳統做法'},
  {d:'cake',t:'供品的發粿蒸好了卻沒有裂開，婆婆說「沒發」不吉利，要重蒸。',k:['ac','tm'],w:'供品的準確度要再提高；重蒸要時間，中午 12 點前的時限被擠壓，下次要多留一份備用。',c:'發粿多備一份'},
  {d:'fish',t:'魚市場說今年鯧魚缺貨，只剩吳郭魚，婆婆說吳郭魚上不了供桌。',k:['sp','fo'],w:'可用的食材（範圍）變了，但婆婆的信念不變。先確認她能接受哪些魚，再找替代。',c:'全魚改訂婆婆認可的魚種'},
  {d:'chicken',t:'拜拜要用整隻全雞，送來的卻是切好的白斬雞。',k:['ac','sp'],w:'供品「要完整」是準確度要求；這也提醒：訂購時就要把限制寫清楚。',c:'供品改用整隻全雞'},
  {p:{n:'婆婆',o:{old:1,b:'#c7392f',x:['apron']}},t:'除夕早上，婆婆突然說：今年還要拜地基主，要再多備一份供品。',k:['tm','sp'],w:'工作量增加，時間範圍和兩口爐的限制都被擠壓。決策者一句話，計畫就要重排。',c:'多備一份地基主供品'}],
 st:[
  {t:'[T]在除夕中午 12 點前備齊供品、晚上 6 點開飯，[S]用老家兩口爐的廚房，為三代 16 位家人[A]準備一桌[S]菜名吉祥、照古禮{tw}[A]的年夜飯，[R]讓婆婆拜完拜，[M]說出「這桌有福氣」。',miss:'',w:'五項都具備：兩個時間點（T）、廚房條件與人數（S）、準備一桌（A）、對準婆婆（R）、婆婆的一句話可以判斷（M）。'},
  {t:'[T]在除夕中午 12 點前備齊供品、晚上 6 點開飯，[S]用老家兩口爐的廚房，為三代 16 位家人[A]準備一桌[S]菜名吉祥、照古禮{tw}[A]的年夜飯，[R]讓婆婆拜完拜，[!M]盡量覺得滿意。',miss:'M',w:'「盡量滿意」沒有判斷標準。婆婆其實自己給了標準：拜完說「這桌有福氣」。'},
  {t:'[T]在除夕中午 12 點前備齊供品、晚上 6 點開飯，[S]用老家兩口爐的廚房，為三代 16 位家人[A]準備一桌[S]擺盤精緻{tw}[A]的年夜飯，[!R]拍照上傳親戚群組，[M]拿到 50 個讚。',miss:'R',w:'有時限、有數字，但目標偏了。婆婆在意的是傳統和福氣，不是按讚數；對準錯的人，做得再好也沒用。'}],
 ord:[2,0,1]},
{n:'健康優先家庭',p:8,role:'王太太（掌廚）',
 d:'王家是私銀的家辦客戶。一代大家長王董剛做完心導管手術，醫生交代低鹽低油。他最愛焢肉和佛跳牆，而且最討厭被當病人。今年由王太太掌廚。',
 cards:[
  {t:'王太太：今年掌廚，要煮什麼她說了算',k:'dm',w:'她是拍板菜單的人，就是決策者。'},
  {t:'王董吃完說出「跟以前一樣好吃」',k:'sc',w:'王董的一句話，就是最直接的成功標準。'},
  {t:'整桌吃完，沒有人說「好淡，像病人餐」',k:'sc',w:'一聽就能判斷做到了沒，是成功標準。「王董討厭被當病人」那張才是力量。'},
  {t:'王董最討厭被當病人，看到「特製餐」就不高興',k:'fo',w:'決策者的情緒與面子會左右方案，是一股力量。'},
  {t:'子女們很擔心爸爸，主張乾脆全桌都清淡',k:'fo',w:'家人的擔心和王董的期待互相拉扯，是一股力量。'},
  {t:'除夕晚上 6 點開飯，那天剛好是術後第 3 週',k:'tm',w:'有明確的時間點，也提醒這是恢復期。'},
  {t:'醫生交代：一天鹽 5 公克以下、少油、不能喝酒',k:'sp',w:'不能跨越的硬限制。'},
  {t:'焢肉和佛跳牆要「看起來、吃起來都像」，其他菜可以簡化',k:'ac',w:'兩道招牌要做到位、其他可以將就，就是準確度。'},
  {t:'王董說：「過年不吃焢肉，那還叫過年？」',k:'fo',alt:['sc'],bs:1,w:'這是一股力量，還是他心中的成功標準？如果是後者，焢肉一定要上桌，只是要改做法。'},
  {t:'孫子們宣布：「阿公吃什麼，我們就陪他吃什麼！」',k:'fo',alt:['sp'],bs:1,w:'孫子的心意是一股力量，也讓「整桌一起改清淡」變得可行，改變了範圍。'}],
 tw:[
  {d:'jar',t:'前一天試煮佛跳牆，量了一下湯頭，鈉含量是醫囑的兩倍。',k:['sp','ac'],w:'限制沒有量化到每一道菜。準確度要提高：這道湯要量鹽，不能靠感覺。',c:'佛跳牆改低鈉湯頭'},
  {d:'fish',t:'備料時才想到：清蒸魚照慣例要淋一大匙熱油，醫囑說不行。',k:['ac','sc'],w:'傳統做法和醫囑衝突。要改到什麼程度（準確度），又要讓王董覺得「跟以前一樣好吃」（成功標準）。',c:'清蒸魚不淋熱油'},
  {d:'pot',t:'女兒沒問媽媽，就訂了一鍋麻辣火鍋，湯底又鹹又油。',k:['dm','sp'],w:'菜單應該由誰決定？決策者沒有對齊，就會有人自己下單，還踩到醫囑限制。',c:'火鍋改清湯鍋底'},
  {p:{n:'王董',o:{b:'#2f6fb0',h:'#7a6a62',x:['heart']}},t:'開飯前，王董打開酒櫃：「我已經好了，今年要喝兩杯。」',k:['fo','dm'],w:'病人本人也是決策者之一，而且挑戰醫囑。要重新釐清：誰對「能不能喝」有最後決定權？',c:'準備無酒精的氣泡飲'},
  {p:{n:'孫女',o:{long:1,h:'#4a2b20',b:'#b0477a'}},t:'孫女偷偷做了一個巧克力鮮奶油蛋糕，想在飯後給阿公一個驚喜。',k:['sp','fo'],w:'甜點也在醫囑的範圍裡。孫女的心意是一股力量，不能直接拒絕，可以一起改成低糖少油版。',c:'甜點改成低糖少油版'}],
 st:[
  {t:'[T]在除夕晚上 6 點前，[S]為包括術後王董在內的 8 位家人，[A]準備一桌[S]每道菜都符合「一天鹽 5 公克以下、少油」醫囑、焢肉和佛跳牆照樣上桌{tw}[A]的年夜飯，[R]讓王董不覺得被當病人，[M]吃完說出「跟以前一樣好吃」。',miss:'',w:'五項都具備：截止時間（T）、人數與醫囑、兩道招牌（S）、準備一桌（A）、對準王董不想被當病人（R）、王董的一句話可以判斷（M）。'},
  {t:'[S]為包括術後王董在內的 8 位家人，[A]準備一桌[S]每道菜都符合「一天鹽 5 公克以下、少油」醫囑、焢肉和佛跳牆照樣上桌{tw}[A]的年夜飯，[R]讓王董不覺得被當病人，[M]吃完說出「跟以前一樣好吃」。',miss:'T',w:'內容完整，卻沒有時限。術後恢復期、除夕開飯時間，都會影響要提早幾天試菜。'},
  {t:'[T]在除夕晚上 6 點前，[!A]徹底研究「一天鹽 5 公克以下、少油」的醫囑，並了解[S]包括術後王董在內的 8 位家人對焢肉、佛跳牆的期待{tw}，[R]讓王董不覺得被當病人，[M]吃完說出「跟以前一樣好吃」。',miss:'A',w:'只有「研究」和「了解」，讀完不知道要交付什麼。行動導向的敘述，要讓人知道最後要端出一桌年夜飯。'}],
 ord:[0,2,1]},
{n:'開始掌權的二代',p:12,role:'二代 Kevin（第一次張羅）',
 d:'張家是私銀的家辦客戶，家族企業正在交棒。二代 Kevin 剛開始接手公司，今年第一次張羅 12 人的年夜飯。剛好媽媽手腕骨折不能下廚，Kevin 想趁這個機會好好贏得爸媽的信任。',
 cards:[
  {t:'Kevin：今年第一次接手，年夜飯由他張羅',k:'dm',w:'他是安排、拍板的人，就是決策者。'},
  {t:'爸爸（董事長）：看 Kevin 怎麼辦這桌，就像看他怎麼接班',k:'dm',w:'真正的評價者，是 Kevin 要說服的決策者。'},
  {t:'媽媽吃完說：「交給你，我放心。」',k:'sc',w:'一句話就能判斷成敗，是成功標準。'},
  {t:'媽媽手骨折還是想下廚，覺得年菜不能隨便',k:'fo',w:'媽媽的堅持與擔心會左右方案，是一股力量。'},
  {t:'叔叔們都在等著看，二代撐不撐得起場面',k:'fo',w:'家族的眼光帶來壓力，是影響決策的力量。'},
  {t:'除夕晚上 6 點開飯，Kevin 前一天還在公司開會結算',k:'tm',w:'有明確的時間點，也說明能投入的時間很短。'},
  {t:'媽媽不能出力，幫忙的阿姨也返鄉過年了',k:'sp',w:'人手不足，是範圍/限制。'},
  {t:'媽媽的 3 道招牌菜要照她的配方，其他可以訂外燴',k:'ac',w:'哪幾道要分毫不差、哪些可以將就，就是準確度。'},
  {t:'Kevin 想用公司的專案甘特圖追進度，爸爸笑說：「吃個飯而已。」',k:'fo',alt:['ac'],bs:1,w:'方法本身會影響爸爸的觀感，是一股力量；也可以看成「管理要做到多精細」的準確度問題。'},
  {t:'辦得好的話，爸爸說明年的家族聚會都交給 Kevin',k:'sc',alt:['fo'],bs:1,w:'這是成功的結果，還是推動 Kevin 的力量？好的成功標準最好當天就能判斷，這張值得討論。'}],
 tw:[
  {d:'green',t:'前一天試炒長年菜，媽媽一嚐就說：「太苦，不是這樣。」',k:['ac','sc'],w:'配方之外還有火候和手感，準確度不夠。成功標準是媽媽放心，這道菜要請她口頭指導再試一次。',c:'長年菜請媽媽口頭指導'},
  {d:'fish',t:'除夕早上，訂的整條石斑少送一條，叔叔家也說要一條帶回去。',k:['sp','fo'],w:'可用資源（範圍）變了，叔叔們的眼光也在看。先判斷是限制問題，再找替代：大盤分切、換魚種。',c:'全魚改成大盤分切'},
  {d:'chicken',t:'外燴的白斬雞送到，媽媽皺眉：「我們家的雞，要配我自己調的醬。」',k:['ac','fo'],w:'這是媽媽招牌的一部分（準確度），也是她的堅持（力量）。醬料可以照她的配方另外做。',c:'白斬雞配媽媽的醬料'},
  {p:{n:'媽媽',o:{long:1,h:'#4a2b20',b:'#b0477a',x:['sling']}},t:'下午 3 點，媽媽走進廚房：「我單手也能炒，你讓開。」',k:['dm','fo'],w:'媽媽想拿回決定權。要回頭問：這次的決策者是誰？讓媽媽「指導」而不是「動手」，同時守住成功標準。',c:'媽媽在旁指導、不動手'},
  {p:{n:'小堂弟妹',o:{b:'#3d7a5a',x:['cap']}},t:'叔叔家的小孩們說：吃完年夜飯想表演節目，表演完要大家給紅包！',k:['sp','tm'],w:'表演算不算在年夜飯的範圍內？要納入，就要在時間表裡排出空檔。',c:'飯後安排孩子表演時段'}],
 st:[
  {t:'[T]在除夕晚上 6 點前，[S]由 Kevin 在媽媽不動手、阿姨返鄉的情況下，[A]辦好一桌[S]包含媽媽 3 道招牌菜的 12 人份{tw}[A]年夜飯，[R]讓爸媽看見他撐得起場面，[M]媽媽說出「交給你，我放心」。',miss:'',w:'五項都具備：截止時間（T）、人手條件與招牌菜（S）、辦好一桌（A）、對準爸媽在意的交棒（R）、媽媽的一句話可以判斷（M）。'},
  {t:'[T]在除夕晚上 6 點前，[]由 Kevin [!S]把今年過年的大小事{tw}[A]都辦好，[R]讓爸媽看見他撐得起場面，[M]媽媽說出「交給你，我放心」。',miss:'S',w:'「過年的大小事」範圍太大，年夜飯、紅包、拜年全包進來，不夠具體，也就沒辦法分工。'},
  {t:'[T]在除夕晚上 6 點前，[S]由 Kevin 在媽媽不動手、阿姨返鄉的情況下，[A]辦好一桌[S]包含媽媽 3 道招牌菜的 12 人份{tw}[A]年夜飯，[R]讓爸媽看見他撐得起場面，[!M]覺得 Kevin 真的長大了。',miss:'M',w:'「覺得長大了」無法判斷。媽媽其實給了明確標準：「交給你，我放心」。'}],
 ord:[1,0,2]}];

const CMP=[
 ['決策者','基金會環境計畫部領導人、董事會、其他利害關係人','主辦人與最後點頭的長輩'],
 ['成功標準/指標','4 個過濾標準；能否展示方法的可信度','長輩的一句話、可以逐道檢查的標準'],
 ['重要力量','新基金會的第一個計畫、想建立好聲譽','傳統、信念、面子、家人的擔心'],
 ['時間範圍','至多 15 年，每年考評','拜拜時間、開飯時間、班機時間'],
 ['範圍/限制','不碰政治倡議；每年 1,000–1,500 萬美元','忌口、醫囑、設備、人手'],
 ['需要的準確度','展示一個世代的生態系規模成果','哪幾道菜要分毫不差、哪幾道可以將就']];

/* ---------- helpers ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const okAt=(c,k)=>c.k===k||(c.alt||[]).includes(k);
const okList=c=>[c.k,...(c.alt||[])].map(k=>BN[k]).join(' 或 ');

/* ---------- 計分 ---------- */
const sortPts=(f,sort)=>f.cards.filter((c,i)=>sort?.[i]&&okAt(c,sort[i])).length*PTS.card;
const sortMax=f=>f.cards.length*PTS.card;
const twPts=(t,sel)=>t?(sel||[]).filter(k=>t.k.includes(k)).length*PTS.tw:0;
const twMax=()=>TW_PICK*PTS.tw;
const pickPts=(f,p)=>p!=null&&f.st[p]&&!f.st[p].miss?PTS.pick:0;
const RULES=`牌卡放對 1 張得 ${PTS.card} 分；突發狀況每題選 ${TW_PICK} 格，選中 1 個建議格得 ${PTS.tw} 分；問題敘述選對得 ${PTS.pick} 分。`;
/* list: [{n:'牌卡歸位',got,max}] */
function scoreTable(list,cap){
  const g=list.reduce((a,r)=>a+r.got,0),m=list.reduce((a,r)=>a+r.max,0);
  return `<table class="sct">${cap?`<caption>${cap}</caption>`:''}<thead><tr><th>關卡</th><th>得分</th><th>滿分</th></tr></thead><tbody>${list.map(r=>`<tr><td>${r.n}${r.d?`<br><span class="note">${r.d}</span>`:''}</td><td><b>${r.got}</b></td><td>${r.max}</td></tr>`).join('')}</tbody><tfoot><tr><td>總分</td><td><b>${g}</b></td><td>${m}</td></tr></tfoot></table>`;
}

/* ---------- 問題敘述 ---------- */
const twPhrase=cl=>cl&&cl.length?`（並已調整：${cl.join('；')}）`:'';
function stParts(s,cl){
  const a=s.t.replace('{tw}',twPhrase(cl)).split(/\[(!?[SMART]?)\]/),out=[];
  if(a[0])out.push(['',a[0]]);
  for(let i=1;i<a.length;i+=2)if(a[i+1])out.push([a[i],a[i+1]]);
  return out;
}
const stText=(s,cl)=>stParts(s,cl).map(p=>p[1]).join('');
function stHTML(s,cl,show){
  if(!show)return esc(stText(s,cl));
  return stParts(s,cl).map(([k,t])=>{
    if(!k)return esc(t);
    if(k[0]==='!')return `<span class="sg bad" data-k="缺 ${k[1]}">${esc(t)}</span>`;
    return `<span class="sg sg-${k}" data-k="${k}">${esc(t)}</span>`;
  }).join('');
}
const smartHint=()=>`<div class="smart">${SMART.map(m=>`<div class="sm-${m[0]}"><b>${m[0]}</b><i>${m[1]}</i>${m[2]}</div>`).join('')}</div>`;
function stVerdict(s){
  return s.miss?`<b class="vd bad">✗ 少了 ${s.miss}（${SMN[s.miss]}）</b>`:`<b class="vd ok">✓ 五項都具備</b>`;
}

/* ---------- 工作表與參考資料 ---------- */
/* 玩家自己的工作表：每格列出放進去的牌卡，放錯的標出應在哪一格 */
function wsHTML(f,sort){
  const left=f.cards.map((c,i)=>i).filter(i=>!sort?.[i]);
  return `<div class="sheet ws">${BOX.map(b=>{const its=f.cards.map((c,i)=>i).filter(i=>sort?.[i]===b.k);
    return `<div><h4>${b.n}</h4><ul>${its.map(i=>{const c=f.cards[i],ok=okAt(c,b.k);return `<li class="${ok?'ok':'bad'}">${ok?'✓':'✗'} ${esc(c.t)}${ok?'':`<small>→ 應放「${okList(c)}」</small>`}</li>`}).join('')||'<li class="none">（沒有牌卡）</li>'}</ul></div>`}).join('')}</div>
    ${left.length?`<p class="note">沒放的牌卡：${left.map(i=>`${esc(f.cards[i].t)}（應放「${okList(f.cards[i])}」）`).join('；')}</p>`:''}`;
}
const cmpHTML=()=>`<section class="ref"><h3>參考複習：書中的鮭魚案例 vs. 年菜</h3>
  <p class="note">不管問題多大，問題定義工作表都問同樣六件事。</p>
  <div style="overflow-x:auto"><table><thead><tr><th>工作表欄位</th><th>鮭魚案例（書中）</th><th>四個家庭的年菜</th></tr></thead><tbody>${CMP.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div></section>`;

/* 封面的七步驟流程圖：第一步亮色，其他灰色 */
const STEP7=['定義問題','分解問題','排列優先順序','擬定工作計畫','進行分析','統合結果','溝通說服'];
const ARW='<svg class="fa" viewBox="0 0 22 12" aria-hidden="true"><path d="M1 6h17M13 1l6 5-6 5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const flowHTML=()=>`<ol class="flow" aria-label="解決問題七步驟，今天練習第一步：定義問題">${STEP7.map((s,i)=>`<li class="${i?'':'on'}"><span class="fb"><i>${i+1}</i>${s}${i?'':'<em>今天練習</em>'}</span>${i<STEP7.length-1?ARW:''}</li>`).join('')}</ol>`;
const boxBody=b=>`<h4>${b.n}</h4><p>${b.q}</p><p class="eg">例：${b.e}</p>`;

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
    <text x="220" y="226" text-anchor="middle" font-size="12" font-weight="700" fill="#6d3b35">如何準備年菜？</text>
    ${per}</svg>`;
}
const twIcon=t=>t.d?`<svg viewBox="0 0 100 100"><use href="#${DISH[t.d][1]}"/></svg>`:`<svg viewBox="-30 -72 60 76">${fig(0,0,1,t.p.o)}</svg>`;
const twLabel=t=>t.d?'菜色卡・'+DISH[t.d][0]:'人物卡・'+t.p.n;

/* ---------- 連線版共用 ---------- */
const TW_ST={3:0,4:1};
const onlineClauses=(f,d)=>[0,1].map(s=>f.tw[d?.tw?.[s]]?.c).filter(Boolean);
const onlineScore=(f,d)=>[
 {n:'第二關 牌卡歸位',got:sortPts(f,d?.sort),max:sortMax(f)},
 {n:'第三關 突發狀況（一）',got:twPts(f.tw[d?.tw?.[0]],d?.twSel?.[0]),max:twMax()},
 {n:'第四關 突發狀況（二）',got:twPts(f.tw[d?.tw?.[1]],d?.twSel?.[1]),max:twMax()},
 {n:'第五關 問題敘述',got:pickPts(f,d?.pick),max:PTS.pick}];
const stagePts=(n,f)=>n===2?`滿分 ${sortMax(f)} 分・放對 1 張得 ${PTS.card} 分`:n===3||n===4?`滿分 ${twMax()} 分・選 ${TW_PICK} 格，選中 1 個建議格得 ${PTS.tw} 分`:n===5?`滿分 ${PTS.pick} 分・選對得 ${PTS.pick} 分`:'';
const durTxt=n=>DUR[n]?`⏱ ${DUR[n]>=60?DUR[n]/60+' 分鐘':DUR[n]+' 秒'}`:'';
const GAME_LIST=()=>`<ol class="game">${[
 ['一','抽家庭','四組各抽一個不同的家庭。'],
 ['二','牌卡歸位','把家裡聽到的話放進問題定義工作表六格。'],
 ['三','突發狀況（一）','開飯前出狀況了！工作表哪兩格要改？'],
 ['四','突發狀況（二）','再抽一張不一樣的狀況。'],
 ['五','選出問題敘述','三句裡哪一句最符合 S.M.A.R.T.？']].map((r,i)=>`<li><i>${r[0]}</i><span><b>${r[1]}</b>　${r[2]}<br><small>${durTxt(i+1)}${i?'・'+stagePts(i+1,FAM[0]).split('・')[0]:''}</small></span></li>`).join('')}</ol>`;
