// ===== 資料與比賽引擎（不碰畫面，可獨立執行）=====
const TEAMS=[
 // id 隊名 顏色 引擎 空力 底盤 進站 策略 財力 底蘊 分級
 ['sm','三芒星','#35c9b0','三芒星',91,87,95,86,95,96,'強權'],
 ['ym','躍馬','#e8352e','躍馬',84,94,86,66,95,98,'強權'],
 ['dn','大牛','#4a6cf0','大牛',82,78,91,91,93,92,'強權'],
 ['mg','木瓜','#ff8a1f','三芒星',84,83,78,82,92,91,'強權'],
 ['xn','小牛','#9fb4ff','大牛',72,82,92,77,72,62,'中游'],
 ['fl','法蘭西','#ff8fc7','三芒星',69,76,65,70,76,72,'中游'],
 ['jx','機械','#d9dde0','躍馬',65,77,52,68,56,55,'中游'],
 ['sh','四環','#b0483f','四環',68,76,88,66,88,54,'下游'],
 ['wl','威力','#3fa7ff','三芒星',63,62,78,70,70,68,'下游'],
 ['fy','飛翼','#1fae7a','紅日',65,62,70,68,93,57,'下游'],
 ['rw','仁王盾','#d6b25e','躍馬',52,50,55,60,84,35,'下游'],
].map(a=>({id:a[0],name:a[1],color:a[2],engine:a[3],aero:a[4],chassis:a[5],pit:a[6],strat:a[7],money:a[8],base:a[9],tier:a[10]}));
// 引擎：銀石每圈損失秒數、低速反應（起步）、可靠度
const ENGINES={'三芒星':{t:0,low:84,rel:80},'大牛':{t:.05,low:74,rel:86},'躍馬':{t:.25,low:95,rel:85},'四環':{t:.35,low:74,rel:72},'紅日':{t:1,low:76,rel:58}};
const DRIVERS=[
 // 暱稱 隊 國籍 年齡 單圈 正賽 保胎 攻防 雨戰 穩定 信任 時代適性 特質
 ['太子','sm','義大利',19,89,89,90,83,84,79,80,1],
 ['皇帝','sm','英國',28,90,88,80,87,89,88,80,-1],
 ['摩納哥王子','ym','摩納哥',28,94,89,87,88,82,82,66,-1],
 ['老漢','ym','英國',41,88,91,91,92,95,87,51,0,'軍師'],
 ['潘子','dn','荷蘭',28,96,97,93,97,97,92,86,0],
 ['哈甲','dn','法國',21,88,79,79,80,81,74,55,0],
 ['牛奶仔','mg','英國',26,94,93,88,87,89,86,81,1],
 ['陳皮','mg','澳洲',24,91,88,83,90,78,90,74,-1],
 ['超商','xn','紐西蘭',24,82,85,85,89,83,80,73,0],
 ['林北','xn','英國',18,83,74,71,79,77,73,55,0],
 ['瓦斯','fl','法國',30,86,85,84,82,85,83,76,0],
 ['可樂瓶','fl','阿根廷',22,78,80,78,80,76,72,63,0],
 ['松鼠','jx','法國',29,79,80,82,86,83,79,66,0],
 ['熊男','jx','英國',20,85,82,77,84,78,71,75,0],
 ['豪肯伯','sh','德國',38,84,80,81,80,88,83,74,0],
 ['嘎比','sh','巴西',21,82,80,79,80,78,81,68,0],
 ['卡肉','wl','西班牙',31,87,89,87,88,84,86,68,0,'軍師'],
 ['阿邦','wl','泰國',29,85,86,84,84,80,82,76,-1],
 ['頭哥','fy','西班牙',44,86,90,89,95,90,90,69,0,'軍師'],
 ['少爺','fy','加拿大',27,75,78,81,78,83,76,71,0],
 ['國防部長','rw','墨西哥',36,82,84,91,90,82,79,55,0],
 ['單車哥','rw','芬蘭',36,82,79,80,77,81,84,55,0],
].map((a,i)=>({i,name:a[0],team:a[1],nat:a[2],age:a[3],q:a[4],r:a[5],ty:a[6],df:a[7],wet:a[8],st:a[9],trust:a[10],era:a[11],trait:a[12]||''}));

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// w＝空力、底盤、引擎的影響程度；ot＝超車容易度；wear＝輪胎耗損；sc＝事故機率；spd＝1 倍速時每秒跑幾秒
// 欄位：代號|名稱|旗|大獎賽|公里|圈數|正賽圈速|排位圈速|進站損失|高速|超車難度|輪胎耗損|降雨|安全車|引擎影響|超車點|介紹
const TRACKS=Object.fromEntries(`gb|銀石|🇬🇧|英國|5.891|52|90|86.4|21|85|45|80|35|45|1|.17,.33,.8|高速彎多，輪胎很吃力，天氣說變就變。
mc|摩納哥|🇲🇨|摩納哥|3.337|78|76|71.6|20|20|97|30|20|65|.4|.095,.52|街道又窄又慢，幾乎不能超車，排位決定大半。
au|墨爾本|🇦🇺|澳洲|5.278|58|82.5|78.5|19.5|70|65|45|25|60|.85|.07,.27,.78|湖邊的公園賽道，節奏快、緩衝區小，安全車常出來。
cn|上海|🇨🇳|中國|5.451|56|97|92.1|22.5|55|35|65|30|40|.9|.12,.29,.9|開頭是越收越緊的螺旋彎，後面有一條超長直線，適合超車。
jp|鈴鹿|🇯🇵|日本|5.807|53|93|88.8|22.5|85|65|80|30|50|.85|.1,.5,.93|唯一的 8 字形賽道，連續 S 彎最考驗賽車和車手。
us|邁阿密|🇺🇸|邁阿密|5.412|57|91.5|87.8|19.7|60|45|45|25|50|.9|.04,.54,.87|球場旁的賽道，長直線接慢彎，路面又熱又滑。
ca|蒙特婁|🇨🇦|加拿大|4.361|70|76|72.6|18.3|55|35|40|35|75|.95|.07,.66,.9|直線接重煞車，最後一彎出口的牆收過很多冠軍的車。
es|巴塞隆納|🇪🇸|巴塞隆納|4.657|66|79|74.5|22.5|75|60|75|15|35|.75|.17,.74|什麼彎都有，賽車好不好，在這裡藏不住。
at|史皮爾堡|🇦🇹|奧地利|4.318|71|69.5|66|20.5|75|30|50|35|45|1|.1,.32,.5|一圈只有一分多鐘，上坡重煞車多，超車機會多。
be|斯帕|🇧🇪|比利時|7.004|44|108|103|18.4|85|30|70|50|50|1.1|.045,.34,.965|最長的一圈，森林裡常常這頭下雨、那頭放晴。
hu|布達佩斯|🇭🇺|匈牙利|4.381|70|81|77|20.5|35|75|60|25|30|.5|.14,.25|彎連著彎，像沒有牆的摩納哥，底盤好的車佔便宜。
nl|贊德沃特|🇳🇱|荷蘭|4.259|72|75|71|19|65|75|65|35|50|.6|.09,.76|海邊沙丘上的窄賽道，有傾斜彎，超車很難。
it|蒙札|🇮🇹|義大利|5.793|53|84|80.5|23.5|95|35|40|20|45|1.3|.16,.37,.9|全年最快的賽道，引擎馬力決定一切。
ma|馬德里|🇪🇸|西班牙|5.414|57|94.5|90|24|60|55|55|12|60|.85|.04,.385,.69|2026 年的新賽道，一半街道、一半專用跑道，有大傾斜彎。
az|巴庫|🇦🇿|亞塞拜然|6.003|51|107|102.5|20|55|30|35|10|55|1.15|.028,.09,.23|兩公里長直線配上窄到不行的老城區，什麼事都可能發生。
my|雪邦|🇲🇾|巴林|5.543|56|98.5|93.5|22.5|75|30|80|50|40|1|.13,.29,.96|2026 年巴林站移到這裡跑。又熱又濕，午後雷雨說來就來。
sg|新加坡|🇸🇬|新加坡|4.928|62|97|91.5|27|25|78|60|40|80|.45|.055,.33,.7|悶熱的夜間街道賽，進站損失最大，安全車幾乎必到。
cota|奧斯汀|🇺🇸|美國|5.513|56|99.5|94.5|20.5|70|35|70|20|45|.9|.11,.515,.685|開場就是上坡急彎，前段 S 彎，後段長直線，樣樣都考。
mx|墨西哥城|🇲🇽|墨西哥城|4.304|71|81|77.2|22.5|50|55|45|15|50|.9|.22,.43|海拔兩千多公尺，空氣稀薄，下壓力和散熱都打折。
br|聖保羅|🇧🇷|聖保羅|4.309|71|75|71|20.5|55|30|60|45|60|.85|.085,.325|短、起伏大、天氣難猜，常常跑出名場面。
lv|拉斯維加斯|🇺🇸|拉斯維加斯|6.201|50|97.5|93.5|20|70|25|35|5|60|1.2|.03,.495,.81|深夜在大道上飆車，路面冰冷，輪胎很難熱起來。
qa|盧賽爾|🇶🇦|卡達|5.419|57|87|82|26|85|60|85|3|45|.7|.09|高速彎一個接一個，輪胎和車手的脖子都受不了。
ae|亞斯碼頭|🇦🇪|阿布達比|5.281|58|88.5|84|22|55|45|45|2|40|.9|.07,.275,.5|日落開跑的收官站，兩條長直線是超車重點。
bh|薩基爾|🇧🇭|巴林|5.412|57|97.5|92|22.5|60|25|85|3|45|1|.13,.285,.49|沙漠裡的夜賽，路面粗糙很吃輪胎，超車容易。
sa|吉達|🇸🇦|沙烏地阿拉伯|6.174|50|94|89.5|19.5|90|45|45|2|75|1.1|.07,.91|最快的街道賽，全速貼著牆跑，一失誤就是安全車。
pt|波蒂芒|🇵🇹|葡萄牙|4.653|66|82.5|78|24|70|50|60|20|40|.8|.09,.315|像雲霄飛車一樣上上下下，很多彎看不到出口。
tr|伊斯坦堡|🇹🇷|土耳其|5.338|58|90|84.5|22|75|35|75|30|45|.9|.05,.6,.865|第 8 彎是連續四個彎心的高速左彎，右側輪胎最辛苦。
hn|河內|🇻🇳|越南|5.607|55|100|95|20|60|45|50|35|65|1|.05,.29,.585|一半街道、一半專用跑道，有一條 1.5 公里長直線接髮夾彎。|未辦成|原訂 2020 年首辦，賽道都蓋好了卻遇上疫情，之後再也沒排進賽曆。
nj|紐澤西|🇺🇸|美洲|5.15|60|93|88|21|60|55|50|25|70|.9|.035,.35,.61|沿著河岸衝上山崖再衝下來，對岸就是曼哈頓的天際線。|未辦成|2011 年公布，原訂 2013 年開跑，因為資金問題一延再延，最後無疾而終。
ig|伊戈拉|🇷🇺|俄羅斯|5.183|59|94|89|21.5|65|40|55|30|45|.95|.03,.445,.67|森林裡的起伏賽道，兩條長直線夾著一連串技術彎。|未辦成|原訂 2023 年接手俄羅斯站，2022 年合約終止，一場都沒跑過。
bkk|曼谷|🇹🇭|泰國|5.732|54|100|95|22|50|50|60|45|60|.95|.03,.3,.663|繞著車站、市集和公園跑的街道賽，又熱又濕，最長直線 1.2 公里。|籌備中|泰國提出的街道賽方案，目標是 2028 年開辦，配置還是草案。
za|基亞拉米|🇿🇦|南非|4.522|68|79|74.5|21|70|50|60|25|40|.85|.2,.24,.62|高原上的老賽道，下坡衝進急彎，節奏非常快。|爭取回歸|1993 年之後就沒辦過大獎賽，這幾年一直想把比賽帶回非洲。
im|伊莫拉|🇮🇹|艾米利亞羅馬涅|4.909|63|80|76|28|65|75|50|30|50|.9|.145,.345|又窄又老派，路緣兇狠，進站損失很大。|曾經舉辦|2020 到 2025 年重回賽曆，之後又離開了。
pr|保羅里卡|🇫🇷|法國|5.842|53|95|91|23|75|45|65|10|30|1|.09,.508,.75|緩衝區畫滿藍紅條紋，很難撞車，但輪胎很吃力。|曾經舉辦|最近一次舉辦是 2022 年。
hk|霍根海姆|🇩🇪|德國|4.574|67|78|73.5|19.5|65|35|55|35|50|1|.048,.46,.6|森林段的大弧線接髮夾彎，最後鑽進體育場般的看台區。|曾經舉辦|最近一次舉辦是 2019 年。`.split('\n').map(l=>{const a=l.split('|'),n=a.map(Number),[s,d,t,r,c]=n.slice(9,14),L=n[5],B=n[6];
  return[a[0],{id:a[0],n:a[1],f:a[2],gp:a[3]+'大獎賽'+(a[0]==='my'?'（雪邦）':''),km:a[4],laps:L,sprint:Math.ceil(100/n[4]),base:B,q:n[7],pit:n[8],pitSC:Math.round(n[8]*(a[0]==='mc'?.6:.53)),
    zones:a[15].split(',').map(Number),ot:a[0]==='mc'?.022:Math.max(.05,(100-d)/55),pos:Math.max(0,(d-60)*.43),wear:(.6+(t-30)*.008)*52/L,rain:r/100,sc:.55+c*.01,lc:clamp(.4+(97-d)*.0115,.4,1.1),tb:.35+(t-30)*.013,dry:.075*B/90,spd:L*B/610,
    w:[.0186+.00017*s,.0389-.000246*s,n[14]],v:[['高速',s],['超車難度',d],['輪胎耗損',t],['降雨機率',r],['安全車',c]],t:a[16],tag:a[17]||'',story:a[18]||''}]}));
// 賽曆：代號、正賽日期，s＝衝刺週末。2027 之後暫時沿用 2027 賽曆
const CAL={2026:'au 3/8,cn 3/15 s,jp 3/29,us 5/3 s,ca 5/24 s,mc 6/7,es 6/14,at 6/28,gb 7/5 s,be 7/19,hu 7/26,nl 8/23 s,it 9/6,ma 9/13,az 9/26,my 10/4,sg 10/11 s,cota 10/25,mx 11/1,br 11/8,lv 11/21,qa 11/29,ae 12/6',
 2027:'bh 3/14 s,sa 3/21,au 4/4 s,jp 4/11 s,cn 4/18,us 5/2,ca 5/23 s,mc 6/6 s,pt 6/20,gb 7/4 s,at 7/11,be 7/25,hu 8/1,it 9/5 s,ma 9/12,az 9/26,tr 10/3,sg 10/10,cota 10/24,mx 10/31,br 11/7 s,lv 11/20,qa 12/5 s,ae 12/12 s'};
const calOf=y=>parCal(CAL[y]||CAL[2027]),parCal=c=>c.split(',').map((x,i)=>{const a=x.split(' ');return{r:i+1,k:a[0],d:a[1],s:a[2]==='s'}});
// 賽道分四類：classic 經典（永遠不換）、now 現有（在賽曆上，會被換掉）、dream 夢幻（沒辦成或還在爭取）、spare 候補（辦過，目前不在賽曆上）
const CLASSIC=['mc','gb','it','be','jp'],DREAM=['未辦成','籌備中','爭取回歸'],ODDS={spare:.55,dream:.45};
const kindOf=(k,on)=>CLASSIC.includes(k)?'classic':on.includes(k)?'now':DREAM.includes(TRACKS[k].tag)?'dream':'spare';
// 2028 年起每季換站：一般 2 站，規則小改 3 站，大改 4 站。每個空位先抽類別，再從那一類平均抽一條
// last＝去年的 [新加入, 離開, 加入年份表]。加入的賽道含當年保護三季（2028 加入，2031 才可能被換掉）；剛離開的隔年不會馬上回來
// 2027 賽曆的四條新賽道也算 2027 年加入
const KEEPY=3,JOIN27={bh:2027,sa:2027,pt:2027,tr:2027};
function nextCal(prev,y,last){const n=y>=2030&&(y-2030)%5===0?4:y>=2030&&(y-2030)%3===0?3:2,L=prev.split(',').map(x=>x.split(' ')),on=L.map(x=>x[0]),[li,lo,j0]=last||[[],[]],join={...JOIN27,...(j0||Object.fromEntries(li.map(k=>[k,y-1])))},safe=k=>y-(join[k]||0)<KEEPY,inn=[],out=[],any=a=>a[Math.floor(rnd()*a.length)];
  for(let k=0;k<n;k++){const a=L.filter(x=>kindOf(x[0],on)==='now'&&!safe(x[0])),p=Object.keys(TRACKS).filter(t=>!on.includes(t)&&!lo.includes(t)),g={spare:[],dream:[]};p.forEach(t=>g[kindOf(t,on)]?.push(t));
    let c=rnd()<ODDS.dream?'dream':'spare';if(!g[c].length)c=c==='dream'?'spare':'dream';if(!a.length||!g[c].length)break;
    const x=any(a),t=any(g[c]);out.push(x[0]);inn.push(t);on.push(t);delete join[x[0]];join[t]=y;x[0]=t}
  return{cal:L.map(x=>x.join(' ')).join(','),inn,out,join}}
let TRACK=TRACKS.gb;
const trackOf=(id,sp)=>{const t=TRACKS[id]||TRACKS.gb;return sp&&t.sprint?{...t,laps:t.sprint,part:t.sprint/t.laps,sp:1}:t}; // sp＝衝刺賽：約 100 公里、不強制換胎
// 五種乾胎配方：C1 最硬到 C5 最軟。每條賽道選三種當硬、中、軟；cold＝剛裝上時每圈多花的秒數，warm＝幾圈後暖好
const CMP=[0,{base:.64,deg:.038,life:46,cold:2,warm:2},{base:.38,deg:.05,life:39,cold:1.7,warm:1.7},{base:0,deg:.07,life:32,cold:1.4,warm:1.4},{base:-.36,deg:.1,life:25,cold:1.1,warm:1.1},{base:-.66,deg:.14,life:18,cold:.8,warm:.9}];
const C3FIX={be:[1,3,4],cota:[1,3,4]},COOL={lv:1.7,ca:1.15,gb:1.15,be:1.15,nl:1.15,my:.8,sg:.8,bh:.85,qa:.85,sa:.85,hu:.85,es:.85};
for(const t of Object.values(TRACKS)){const w=t.v[2][1];t.c3=C3FIX[t.id]||(w>=75?[1,2,3]:w>=45?[2,3,4]:[3,4,5]);t.cool=COOL[t.id]||1;t.wear*=t.c3[0]>1?1:t.c3[1]>2?1.12:1.25}
const cmpN=t=>TRACK.c3['HMS'.indexOf(t)],WETC={cold:.8,warm:.8},cmpOf=t=>wetTy(t)?{...TYRES[t],...WETC}:CMP[cmpN(t)],lifeOf=t=>wetTy(t)?TYRES[t].life:CMP[cmpN(t)].life,
coldOf=c=>{const h=c.hot??1;return h>=1?0:(wetTy(c.tyre)?WETC:CMP[cmpN(c.tyre)]).cold*TRACK.cool*(1-h)},warmC=t=>{const x=wetTy(t)?WETC:CMP[cmpN(t)];return x.cold*x.warm*TRACK.cool**2/2};
// 爆胎：超過壽命越多，每圈機率越高
const puncP=over=>over<=0?0:Math.min(.3,.006*over+.0011*over*over);
// 每台車的正賽輪胎庫存：數字是已經跑過的圈數，0 是新胎
const takeSet=(c,t)=>wetTy(t)?0:c.sets[t].length?c.sets[t].shift():8,lessSet=(S,t)=>wetTy(t)?S:{...S,[t]:S[t].slice(1)},okTy=(c,t)=>wetTy(t)||c.sets[t].length?t:({S:'MHS',M:'HSM',H:'MSH'}[t].split('').find(k=>c.sets[k].length)||t);
const TYRES={S:{n:'軟胎',base:-.5,deg:.125,life:20,color:'#ff4b3e'},M:{n:'中性胎',base:0,deg:.07,life:32,color:'#ffd23f'},H:{n:'硬胎',base:.4,deg:.045,life:42,color:'#f4f4f4'},I:{n:'半雨胎',base:0,deg:.04,life:34,color:'#35c85a'},W:{n:'全雨胎',base:0,deg:.03,life:44,color:'#3b8cff'}},wetTy=t=>t==='I'||t==='W';
const rnd=()=>Math.random();
const gauss=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(6.283*rnd());
const teamOf=c=>TEAMS.find(t=>t.id===DRIVERS[c.i].team);

function tyreLoss(t,wear){const T=wetTy(t)?TYRES[t]:CMP[cmpN(t)];return T.base*TRACK.tb+T.deg*wear+Math.max(0,wear-T.life)*.22}
// 累積損失表，給策略計算用
const CUMS={},cum=()=>{if(!CUMS[TRACK.id]){const C=CUMS[TRACK.id]={};for(const t in TYRES){C[t]=[0];for(let w=0;w<130;w++)C[t].push(C[t][w]+tyreLoss(t,w)+puncP(w-lifeOf(t))*45)}}return CUMS[TRACK.id]};

// 剩餘 L 圈的最佳進站計畫。pitNow：這一兩圈內進站的損失（安全車時較低）
function plan(t,w,used,L,wf,pitNow,sets){const CUM=cum(),F=TRACK.pit+TRACK.pos,K=['S','M','H'],bit={S:1,M:2,H:4,I:8,W:8},at={};
  let m0=0;for(const u of used)m0|=bit[u];const ok=TRACK.sp?()=>true:m=>m>=8||(m&(m-1))!==0;
  const f=(C,x)=>{if(x>125)x=125;const i=x|0;return C[i]+(C[i+1]-C[i])*(x-i)},seg=(C,a,n)=>n<=0?0:(f(C,a+n*wf)-f(C,a))/wf;
  const put=(k,cost,next,stops)=>{const o=at[k];if(!o||cost<o.cost)at[k]={k,cost,next,stops}};
  const f0=K.map(k=>sets?sets[k][0]??-1:0),f1=K.map(k=>sets?sets[k][1]??-1:0),wa=K.map(warmC),CK=K.map(k=>CUM[k]),C0=CUM[t];
  if(ok(m0))put(-1,seg(C0,w,L),null,0);
  // 第二段之後換 b 胎跑 n 圈的成本，先算好再重複用
  const tail=K.map((_,b)=>[f0,f1].map(g=>g[b]<0?null:Array.from({length:L+1},(_,n)=>F+wa[b]+seg(CK[b],g[b],n))));
  for(let k=0;k<L;k++){const c0=seg(C0,w,k)+(k<=1?pitNow:F),M=L-k;
    for(let a=0;a<3;a++){if(f0[a]<0)continue;const ma=m0|1<<a,c1=c0+wa[a];if(ok(ma))put(k,c1+seg(CK[a],f0[a],M),K[a],1);
      for(let j=5;j<M-4;j+=2){const c2=c1+seg(CK[a],f0[a],j);for(let b=0;b<3;b++){const T=tail[b][a===b?1:0];if(T&&ok(ma|1<<b))put(k,c2+T[M-j],K[a],2)}}}}
  return{best:Object.values(at).sort((x,y)=>x.cost-y.cost)[0],at}
}
const wearF=(d,mode)=>TRACK.wear*(1+(88-d.ty)*.008)*(mode==='push'?1.45:mode==='save'?.62:1);

// ===== 天氣 =====
const oneTy=c=>!TRACK.sp&&!c.used.some(wetTy)&&new Set(c.used).size<2;
// 各胎在不同濕度下多花的秒數：乾胎約 20% 輸給半雨胎，半雨胎約 75% 輸給全雨胎
function wetLoss(ty,w){return ty==='I'?4.2*Math.max(0,.32-w)/.32+11.7*Math.max(0,w-.68):ty==='W'?8.5*Math.max(0,.72-w)/.72:w<.06?0:24*(w-.06)**1.25}
function genWx(m,L=TRACK.laps){const U=(a,b)=>a+rnd()*(b-a);if(m==='dry'||m!=='wet'&&rnd()>TRACK.rain)return{w0:0,ev:[]};
  const x=rnd();if(x<.3)return{w0:U(.4,.95),ev:[{s:0,e:L*U(.03,.22),i:U(.35,1)}]};
  if(x<.8){const s=L*U(.02,.65);return{w0:0,ev:[{s,e:s+L*U(.14,.4),i:U(.4,1)}]}}
  const s=L*U(.08,.3),t=L*U(.55,.75);return{w0:0,ev:[{s,e:s+L*U(.08,.18),i:U(.35,.7)},{s:t,e:t+L*U(.1,.25),i:U(.4,1)}]}}
function genQw(m){if(m==='dry'||m!=='wet'&&rnd()>TRACK.rain*.7)return[0,0,0];let w=.25+rnd()*.6;return[0,1,2].map(()=>{const v=w;w=clamp(w+gauss()*.3,0,1);return v})}
const rainAt=(R,l)=>{for(const e of R.wx.ev)if(l>=e.s&&l<e.e)return e.i;return 0};
const wetStep=(w,i,d)=>i?w+((i>.55?1:.62)-w)*Math.min(1,(.1+.22*i)*d):Math.max(0,w-TRACK.dry*d);
function weather(R,dt){const l=R.time/TRACK.base,i=rainAt(R,l),d=dt/TRACK.base;if(i&&!R.rain)ev(R,'rain',{i});if(!i&&R.rain)ev(R,'rainEnd');R.rain=i;R.wet=wetStep(R.wet,i,d);
  const z=R.wz,w=R.wet,n=z===0?(w>.2?1:0):z===1?(w>.76?2:w<.16?0:1):w<.68?1:2;if(n!==z){R.wz=n;ev(R,'zone',{z:n,from:z})}
  if(!R.rain)for(const[k,e]of R.wx.ev.entries())if(!e.f&&e.s>l&&e.s-l<6){e.f=1;ev(R,'fc',{n:Math.max(1,Math.round(e.s-l+gauss()*(108-TEAMS.find(t=>t.id===R.team)?.strat||12)/16))})}}
function future(R,n,sh=0){const l=R.time/TRACK.base;let w=R.wet;const o=[w];for(let k=0;k<n;k++){for(let j=0;j<4;j++)w=wetStep(w,rainAt(R,l+k+j/4-sh),.25);o.push(w)}return o}
const wetOn=(R,c)=>{if(R.wet>.1||wetTy(c.tyre))return true;const l=R.time/TRACK.base;return R.wx.ev.some(e=>e.s>l-1&&e.s-l<3)};
const slickFor=(L,c)=>{L*=TRACK.wear;const t=L<=lifeOf('S')*.8?'S':L<=lifeOf('M')*.92?'M':'H';return c&&c.sets?okTy(c,t):t};
// 雨天的最佳進站：比較未來 12 圈各種換法
function wetPlan(R,c,noise,pick){const L=TRACK.laps-c.lap,H=Math.min(L,12),fw=future(R,H,noise||0),wf=wearF(DRIVERS[c.i]),F=TRACK.pit,N=lossSC(R),sl=slickFor(L,c);
  const ls=(t,k,w)=>wetLoss(t,fw[k])+tyreLoss(t,Math.min(125,w)),cost=(k,t)=>{let x=0;for(let j=0;j<H;j++)x+=k<0||j<k?ls(c.tyre,j,c.wear+j*wf):ls(t,j,(j-k)*wf);return x+(k<0?0:(k<=1?N:F)+warmC(t))};
  const stay=cost(-1);let best={k:-1,next:null,c:stay},now={k:0,next:'I',c:1e9};
  for(const t of['I','W',sl])for(const k of[0,1,2,3,4,6,8]){if(k>=H-1)continue;const x=cost(k,t);if(k===0&&x<now.c)now={k,next:t,c:x};if(x<best.c-.01)best={k,next:t,c:x}}
  return{best,now,stay,pick:pick?cost(0,pick):now.c}}

// 起跑該用乾胎(D)、半雨胎還是全雨胎：比較前 12 圈的總時間，noise 為預報誤差（圈）
function startTy(R,c,noise=0){if(!R.wz&&!R.wx.ev.some(e=>e.s<7))return'D';let b=null;
  for(const t of['D','I','W']){const x=wetPlan(R,{i:c.i,sets:c.sets,tyre:t==='D'?(TRACK.sp?'S':'M'):t,wear:0,lap:0},noise).best.c;if(!b||x<b.x)b={t,x}}return b.t}
// ===== 比賽週末與天氣預報 =====
const SES={sq:['衝刺排位','週五'],sp:['衝刺賽','週六'],q:['排位賽','週六'],r:['正賽','週日']};
function newWeekend(id,m='',spr=false){const t=TRACKS[id],keep=TRACK;TRACK=t;
  const S=(spr?['sq','sp','q','r']:['q','r']).map(k=>{const Q=k==='q'||k==='sq',L=k==='sp'?t.sprint:t.laps,f=x=>Q?genQw(x):genWx(x,L),w=f(m);
    return{k,w,g:f('wet'),rain:Q?Math.max(...w)>.12:!!w.ev.length,z:gauss(),v:gauss(),done:''}});
  TRACK=keep;return{trk:id,S,i:0,trust:null,form:null}}
// 預報：把真實結果加上雜訊當作觀測，再用貝氏公式換算成機率，所以長期來看 70% 就是約七成會下
// 離開賽越遠、策略能力越低，雜訊越大。猜錯方向時用一組假的雨勢 g
function forecast(W,j,strat){const s=W.S[j],d=Math.max(0,j-W.i),sd=[.8,1,1.35,1.8][d]*(1+(88-strat)*.012),pr=TRACKS[W.trk].rain*(s.k==='q'||s.k==='sq'?.7:d?1:.76);const now=d===0&&!Array.isArray(s.w)&&s.w.w0>.1,p=now?1:Math.round(clamp(1/(1+Math.exp(-Math.log(pr/(1-pr))-2*((s.rain?1:-1)+sd*s.z)/sd/sd)),.05,.95)*10)/10;
  const x=s.rain?s.w:s.g,o={p,d,near:d<=1};if(p<.3)return o;
  if(Array.isArray(x)){o.q=x.map(v=>v>.12);o.i=Math.max(...x)}else{o.i=Math.max(x.w0,...x.ev.map(e=>e.i));o.n=x.ev.length;const L=s.k==='sp'?TRACKS[W.trk].sprint:TRACKS[W.trk].laps,z=s.v*(1+d*2.5)*(L/52)*(1+(88-strat)*.02),f=x.ev[0];
    o.a=f.s<=0&&(now||d>0)?0:Math.round(clamp(f.s+z,2,L-3));o.b=Math.round(clamp(f.e+z,o.a+2,L))}
  return o}

// ===== 賽季實力起伏 =====
// BAL：車隊差距的壓縮比例。每季開始時各隊有一次造車好壞（off），季中依車隊特性進步或掉隊（up），再加上每幾站一次的升級結果
const BAL=.68,ADJ={sm:.062,rw:-.05,ym:.02,mg:-.075,xn:-.07,fl:-.09,sh:-.08,wl:-.07,jx:-.09,fy:-.07},UP={sm:.05,ym:.02,dn:-.07,mg:-.09,xn:0,fl:.03,jx:.09,sh:-.05,wl:-.02,fy:-.07,rw:-.03};
function newDev(){const o={};for(const t of TEAMS){const w=[0];for(let k=1;k<6;k++)w.push(w[k-1]*.75+gauss()*.05);o[t.id]={off:gauss()*(t.id==='sm'?.1:.085),w}}DRIVERS.forEach((d,i)=>{o['d'+i]={off:gauss()*.05,w:[0,0,0,0,0,0]}});return o}
// 車手的年度狀態跟車隊放在同一份資料，key 是 d＋編號
function devAt(D,r,n){const x=r/Math.max(1,n-1),k=x*5,i=Math.min(4,Math.floor(k)),f=k-i,o={};for(const t in D){const d=D[t];o[t]=d.off+(UP[t]||0)*x+d.w[i]*(1-f)+d.w[i+1]*f}return o}

// own＝場外事件帶來的影響：車速（毫秒）、可靠度（%）、換胎（0.01 秒）、對手車速
function newRace(teamId,opt={}){const own={car:0,rel:0,pit:0,rv:{},...opt.own};
  const cars=DRIVERS.map(d=>{
    const t=TEAMS.find(t=>t.id===d.team),e=ENGINES[t.engine];
    const eo=t.eo??(t.name===t.engine||t.id==='fy'?0:t.id==='xn'?.18:.28);
    const raw=(91-t.aero)*TRACK.w[0]*RG[0]+(94-t.chassis)*TRACK.w[1]*RG[1]+e.t*TRACK.w[2]*RG[2]+eo,pace=.2+(raw-.126)*BAL+(ADJ[t.id]||0)+(opt.dev?opt.dev[t.id]||0:0)-((t.id===teamId?own.car:own.rv[t.id])||0)/1000,relK=t.id===teamId?1-own.rel/100:1;
    return{i:d.i,p:0,lap:0,carD:pace,form:gauss()*.27,yr:opt.dev?opt.dev['d'+d.i]||0:0,quali:pace+(opt.dev?opt.dev['d'+d.i]||0:0)+(96-d.q)*.045+gauss()*.14,
      tyre:'M',wear:0,age:0,hot:.75,sets:TRACK.sp?{S:[0,2],M:[0,2],H:[0]}:{S:[0,0,2,2],M:[0,0],H:[0,0]},used:['M'],stops:0,mode:'normal',ers:'bal',bat:70,pitReq:null,pitT:0,out:false,why:'',
      trust:d.trust,trust0:d.trust,noise:0,lapT:TRACK.base,last:0,best:999,start:0,target:99,next:'H',log:[],blk:0,mine:d.team===teamId,yield:false,done:false,fin:0,pen:0,pd:0,srv:0,tl:0,hist:[],
      relLap:rnd()<(100-e.rel)*.0033*relK*(TRACK.part||1)?2+Math.floor(rnd()*(TRACK.laps-3)):0,
      crashLap:rnd()<(103-d.st)*.0011*TRACK.sc*(TRACK.part||1)?1+Math.floor(rnd()*(TRACK.laps-2)):0};
  });
  const g=[...cars].sort((a,b)=>a.quali-b.quali);
  g.forEach((c,i)=>{c.grid=i+1;c.pos=i+1});
  const O=opt.wx&&typeof opt.wx==='object',wx=O?JSON.parse(JSON.stringify(opt.wx)):genWx(opt.wx),qw=opt.qw||genQw(O?'':opt.wx);
  return{track:TRACK.id,sp:!!TRACK.sp,wx,wet:wx.w0,rain:0,wz:wx.w0>.76?2:wx.w0>.2?1:0,qw,cars,pitAdj:own.pit,time:0,team:teamId,sc:0,scp:0,scx:-1,goLine:0,goAt:0,goS:'mid',scEnd:0,scCount:0,events:[],inq:[],pn:[],over:false,started:false,lead:0,order:g.map(c=>c.i),chk:0};
}
// 乾地起步胎：比較三種胎的整場預估時間，軟胎起步抓地力好一點。sd＝策略組的隨機誤差
function startPick(c,sd=0){const wf=wearF(DRIVERS[c.i]);let b=null;for(const t of['S','M','H']){if(!c.sets[t].length)continue;const p=plan(t,c.sets[t][0],[t],TRACK.laps,wf,TRACK.pit+TRACK.pos,lessSet(c.sets,t)).best;if(!p)continue;const x=p.cost-(t==='S'?1.2:t==='H'?-1.2:0)*TRACK.lc+(sd?gauss()*sd:0);if(!b||x<b.x)b={t,x}}return b?b.t:'M'}
function startRace(R){
  for(const c of R.cars){
    const d=DRIVERS[c.i],e=ENGINES[teamOf(c).engine];
    const wst=!c.mine||R.auto&&!R.kept?startTy(R,c,gauss()*(112-teamOf(c).strat)/22):'D';if(wst!=='D')c.tyre=wst;else if(!c.mine){const x=rnd();c.tyre=TRACK.sp?(x<.55?'M':'S'):startPick(c,2.6)}
    c.tyre=okTy(c,c.tyre);c.used=[c.tyre];c.wear=takeSet(c,c.tyre);c.hot=.75;
    const launch=(e.low-82)*.035+(d.df-85)*.02+(d.name==='少爺'?.5:0)+gauss()*.45;
    c.p=-(c.grid*.16-launch*.35*TRACK.lc)/TRACK.base;
    if(c.p>-.0005)c.p=-.0005-rnd()*.0008;
    setPlan(R,c);
  }
  R.started=true;rank(R);for(const c of R.cars)if(rnd()<.0025*stK(c))note(R,c,'js');
}
function setPlan(R,c){
  const d=DRIVERS[c.i],s=teamOf(c).strat,L=TRACK.laps-c.lap;
  const b=plan(c.tyre,c.wear,c.used,L,wearF(d),TRACK.pit,c.sets).best;
  c.next=b.next||'H';
  c.wn=gauss()*(112-s)/22;if(wetTy(c.tyre)){c.target=999;return}
  c.target=b.k<0?999:clamp(c.lap+b.k+Math.round(gauss()*(112-s)/14),c.lap+4,TRACK.laps-5);
}
function rank(R){
  const o=[...R.cars].sort((a,b)=>(a.out-b.out)||((a.dq||0)-(b.dq||0))||(a.done&&b.done?a.fin+a.pen-b.fin-b.pen:(b.done-a.done))||b.p-a.p);
  if(o[0].out===false)o.filter(c=>c.out).sort((a,b)=>b.p-a.p);
  o.forEach((c,i)=>c.pos=i+1);R.order=o.map(c=>c.i);return o;
}
const ev=(R,type,x={})=>R.events.push({type,t:R.time,lap:R.lead,...x});
// ===== 賽會：注意到 → 調查 → 裁決 ===== 罰秒與處罰分參考 FIA 2026 判罰準則，每一件都對應場上真的發生的事
// [做了什麼, 罰秒, 處罰分, 成立機率]
const INC={off:['把{v}擠出賽道',10,0,.55],hit:['撞到{v}',10,2,.55],crash:['撞到{v}，造成對方退賽',10,3,.6],adv:['離開賽道超車，獲得利益',10,0,.6],mv:['防守{v}時變換路線兩次',5,1,.6],lim:['第四次超出賽道界線',5,0,1],lm2:['又一次超出賽道界線',5,0,1],spd:['維修道超速',5,0,1],rel:['換胎後危險放行',5,0,.7],js:['搶跑',5,0,1],yel:['黃旗區沒有減速',10,2,.6],vsc:['虛擬安全車期間超過速限',5,1,.7],sc:['安全車期間沒有保持車距',5,1,.6]};
const stK=c=>Math.max(.3,1+(82-DRIVERS[c.i].st)*.045)*(c.cl||1);
function note(R,c,k,v){if(c.done||c.out&&k!=='own'||R.inq.some(q=>!q.z&&q.c===c.i))return null;const q={c:c.i,k,v:v?v.i:-1,lap:R.lead,at:R.time+TRACK.base*(INC[k][3]===1?.5:1+rnd()*2)};R.inq.push(q);ev(R,'inq',{c:c.i,k,v:q.v});return q}
// 開罰：還在跑的人下次進站時先停著，沒有再進站就加在完賽時間；已經退賽的人改成下一場罰退
function punish(R,c,k,s,p,v=-1,by){const n={c:c.i,k,s,p,v,lap:R.lead,post:c.done||c.out?1:0,sv:0,g:0};R.pn.push(n);if(c.out)n.g=s>=10?5:3;else if(c.done)c.pen+=s;else c.pd+=s;ev(R,'ste',{c:c.i,k,s,p,v,post:n.post,g:n.g,by});return n}
function rule(R,q){const c=R.cars[q.c],[,s0,p0,pb]=INC[q.k];if(q.gv||rnd()>=pb){q.z=2;ev(R,'nfa',{c:q.c,k:q.k,v:q.v,gv:q.gv});return}q.z=1;const lt=s0===10&&rnd()<.4;punish(R,c,q.k,lt?5:s0,q.k==='hit'?lt?0:rnd()<.5?1:2:lt?Math.min(p0,1):p0,q.v)}
function stew(R,end){for(const q of R.inq)if(!q.z&&(end||R.time>=q.at))rule(R,q);
  for(const q of R.inq)if(q.gv===1&&!q.gd&&!R.sc){const c=R.cars[q.c],v=R.cars[q.v],f=c.p-Math.floor(c.p);if(c.out||v.out||c.pitT>0||v.pitT>0||v.p>=c.p){q.gd=1;continue}if(Math.floor(c.p)===Math.floor(v.p)&&f<.97&&f>.03&&(c.p-v.p)*TRACK.base<4){q.gd=1;pass(R,v,c,1);ev(R,'gave',{c:c.i,v:v.i})}}
  if(end)for(const c of R.cars)if(c.out&&c.pd){for(const n of R.pn)if(n.c===c.i&&!n.sv&&!n.g)n.g=n.s>=10?5:3;c.pd=0}}


function lapDelta(R,c){ // 目前每圈需要幾秒
  const d=DRIVERS[c.i];
  let t=TRACK.base+c.carD+(c.yr||0)+(97-(d.r>94?94+(d.r-94)*.25:d.r))*.028-d.era*.07+c.form+c.noise;
  t+=(c.softTo>c.lap?.4:0)+tyreLoss(c.tyre,c.wear)+coldOf(c)+3*(TRACK.part||1)*(1-c.p/TRACK.laps);
  if(R.wet>0)t+=9*R.wet+wetLoss(c.tyre,R.wet)+((86-d.wet)*.037+(c.wf??=gauss()*.3))*Math.min(1,R.wet*2);
  t+=c.mode==='push'?-.38:c.mode==='save'?.42:0;
  t+=c.ers==='att'&&c.bat>2?-.3:c.ers==='chg'?.34:0;
  return t;
}
function lossSC(R){return R.vsc?TRACK.pitSC+(TRACK.pit-TRACK.pitSC)*.35:R.scp===2?(TRACK.pit+TRACK.pitSC)/2:R.sc?TRACK.pitSC:TRACK.pit}
function reqPit(c,ty){c.pitReq=ty}

function onLap(R,c){ // 每過一次終點線
  const d=DRIVERS[c.i],T=teamOf(c);
  c.lap++;c.noise=gauss()*(108-d.st)*.0065;
  if(c.lap>1){c.last=c.xt-c.t0;if(c.last<c.best&&!R.sc&&!c.nb)c.best=c.last}c.nb=0;
  c.t0=c.xt;c.age++;
  if(R.vsc)c.wear+=.5;else if(!R.sc)c.wear+=wearF(d,c.mode)*(c.wk||1)*(c.near?1.06:1)*(wetTy(c.tyre)?1+4*Math.max(0,.25-R.wet)/.25:R.wet>.15?.5:1);else c.wear+=.35;
  c.hist.push(c.pos);
  if(c.pos===1||c.lap>R.lead){if(c.lap>R.lead){R.lead=c.lap;ev(R,'lead',{lap:c.lap});
    if(R.rain>.8&&R.wet>.85&&!R.redN&&!R.sp&&R.lead<TRACK.laps-6&&rnd()<.12)R.redQ='rain';
    if(R.goLine&&R.lead>=R.goLine){R.goLine=0;ev(R,'scEnd',{c:c.i})}
    if(R.sc&&R.scp===1&&R.lead>=R.scEnd-1){R.scp=2;setGo(R,['early','mid','mid','late'][Math.floor(rnd()*4)]);ev(R,'scIn',{c:c.i})}}}
  if(c.lap>=TRACK.laps||R.flag){ // 完賽
    if(!R.flag){R.flag=true;ev(R,'flag',{c:c.i})}
    c.done=true;c.fin=c.xt+(TRACK.laps-c.lap)*TRACK.base;
    if(c.pd){c.pen+=c.pd;c.pd=0}
    // 乾地正賽沒有用兩種乾胎：取消資格（FIA 規則），排在最後、沒有積分
    if(oneTy(c)){c.dq=1;c.out=true;c.why='取消資格';ev(R,'dq',{c:c.i})}
    return;
  }
  if(c.lap===c.relLap){retire(R,c,'機械故障');return}
  if(c.lap===c.crashLap){retire(R,c,'撞車');return}
  if(R.wet>.1&&!R.sc&&!R.vsc&&rnd()<.0013*R.wet*(112-d.wet)/20*(!wetTy(c.tyre)&&R.wet>.25?7:1)*(c.mode==='push'?1.5:1)*TRACK.sc){retire(R,c,'撞車');return}
  {const o=c.wear-lifeOf(c.tyre);if(o>0&&!c.punc&&!R.sc&&!R.vsc&&rnd()<puncP(o)*(c.mode==='push'?1.4:c.mode==='save'?.7:1))c.puncAt=c.lap+.05+rnd()*.85}
  if(!R.wz&&!R.sc&&!R.vsc&&c.lap>1&&rnd()<.0165*stK(c)&&!c.punc){c.tl++;if(c.tl===3)ev(R,'bw',{c:c.i});if(c.tl>3)punish(R,c,c.tl>4?'lm2':'lim',5,0)}
  if(!c.mine||R.auto)ai(R,c);
  if(c.punc&&!c.pitReq)c.pitReq=pickPit(R,c);
  if(c.pitReq){doPit(R,c)}
}
// 事故的處理：撞車多半出安全車，嚴重時紅旗；拋錨多半用虛擬安全車
function retire(R,c,why){c.out=true;c.why=why;ev(R,'out',{c:c.i,why});
  if(why==='撞車'){const o=R.cars.filter(x=>x!==c&&!x.out&&!x.done&&!x.pitT&&Math.abs(x.p-c.p)*TRACK.base<1).sort((a,b)=>Math.abs(a.p-c.p)-Math.abs(b.p-c.p))[0];if(o&&!R.sc&&rnd()<.55){if(rnd()<.6)note(R,o,'crash',c);else punish(R,c,'hit',10,2,o.i)}}
  if(!R.sc&&!R.vsc)for(const x of R.cars)if(!x.out&&!x.pitT&&x.lap>0&&rnd()<.005*stK(x))note(R,x,'yel');
  if(R.sc||R.redQ||R.lead>=TRACK.laps-4)return;const x=rnd(),[r,s,v]=why==='撞車'?[R.redN||R.sp||R.lead>=TRACK.laps-6?0:.22,.5,.15]:[0,.1,.26];if(x<r)R.redQ='crash';else if(x<r+s)callSC(R);else if(x<r+s+v&&!R.vsc)callVSC(R)}
// 虛擬安全車：全場一起減速，差距不變，約一到兩圈
function callVSC(R){R.vsc=1;R.vscN=(R.vscN||0)+1;R.vscEnd=R.time+TRACK.base*1.4*(1.05+rnd()*.8);ev(R,'vsc');for(const x of R.cars)if(!x.out&&!x.pitT&&rnd()<.005*stK(x))note(R,x,'vsc');scAI(R,lossSC(R))}
// 紅旗：停在維修道，可以免費換胎，再用靜止起步重新開賽
function redTy(R,c,ty){if(!wetTy(c.tyre))c.sets[c.tyre].unshift(c.wear);c.tyre=ty=okTy(c,ty);c.wear=takeSet(c,ty);c.used[c.used.length-1]=ty;c.log.at(-1).to=ty;setPlan(R,c)}
function redPick(R,c,z=0){const d=DRIVERS[c.i],L=TRACK.laps-c.lap,l=R.time/TRACK.base;let b=null;const put=(t,x)=>{if(!b||x<b.x)b={t,x}};
  if(R.wz||R.wet>.1||R.wx.ev.some(e=>e.e>l&&e.s<l+6))for(const t of['I','W',slickFor(L)])put(t,wetPlan(R,{i:c.i,sets:c.sets,tyre:t,wear:0,lap:c.lap},z).best.c);else for(const t of['S','M','H']){if(!c.sets[t].length)continue;const p=plan(t,c.sets[t][0],[...c.used,t],L,wearF(d),TRACK.pit+TRACK.pos,lessSet(c.sets,t)).best;if(p)put(t,p.cost+gauss()*z*.4)}return b?b.t:okTy(c,'M')}
function doRed(R){const why=R.redQ,K=R.events.length;R.redQ=0;R.redN=(R.redN||0)+1;R.sc=R.scp=R.vsc=R.goLine=0;R.scx=-1;
  let n=5+rnd()*8;for(let k=0;k<44&&(k<n*2||why==='rain'&&(R.rain>.55||R.wet>.7));k++){R.time+=TRACK.base/2;weather(R,TRACK.base/2)}R.events.splice(K);
  rank(R);const L=R.order.map(i=>R.cars[i]).filter(c=>!c.out&&!c.done);R.rsLap=R.lead;R.redW=why;
  L.forEach((c,k)=>{const d=DRIVERS[c.i];while(c.lap<R.lead){c.lap++;c.hist.push(k+1)}c.pitT=0;c.hold=0;c.pitReq=null;c.yield=false;c.bat=70;c.t0=R.time;c.nb=1;c.noise=0;
    c.p=R.lead+Math.max(.0004,((L.length-k)*.16+((d.df-85)*.02+gauss()*.45)*.35*TRACK.lc)/TRACK.base);
    const ty=redPick(R,c,c.mine&&!R.auto?0:gauss()*(112-teamOf(c).strat)/22);c.log.push({lap:c.lap,from:c.tyre,to:ty,pos:k+1,stop:0,red:1});c.used.push(ty);c.tyre=ty;c.wear=takeSet(c,ty);c.hot=.6;c.punc=c.puncAt=0;c.age=0;setPlan(R,c)});
  rank(R);ev(R,'red',{why})}
// 安全車離場：熄燈進站後由領先者控制速度，決定何時加速；過起終點線前不能超車
const GO={early:.63,mid:.8,late:.95};
function setGo(R,m){R.goS=m;R.goAt=R.lead+GO[m]+gauss()*.012}
function goRace(R,L){const st=DRIVERS[L.i].st,m=R.goS;let j;
  if(m==='early')j=rnd()<clamp(.5+(st-82)*.02,.2,.85)?1.2+rnd()*.8:-1;else if(m==='mid')j=.45+gauss()*.3;else j=.28+gauss()*.08;
  if(j<0)L.hold=1.3;let d=Math.max(.05,j)*2.5;
  for(const i of R.order){const c=R.cars[i];if(c===L||c.out||c.done||c.pitT>0)continue;c.hold=d;d+=Math.max(.05,(.1+gauss()*.05)*(m==='late'?1.7:1)-(DRIVERS[c.i].df-84)*.003)*2.5}
  R.sc=0;R.scp=0;R.scx=-1;R.goLine=R.lead+1;ev(R,'go',{c:L.i,j,m})}
function callSC(R){R.vsc=0;R.sc=1;R.scp=1;R.scx=-1;R.scCount++;R.scEnd=R.lead+4;ev(R,'sc');for(const x of R.cars)if(!x.out&&!x.pitT&&rnd()<.004*stK(x))note(R,x,'sc');scAI(R,TRACK.pitSC)}
function scAI(R,now0){
  for(const c of R.cars)if((!c.mine||R.auto)&&!c.out&&!c.done){ // AI 對安全車的反應
    const d=DRIVERS[c.i],L=TRACK.laps-c.lap-1;if(L<4||c.pitT>0)continue;
    if(wetOn(R,c)){const g=wetPlan(R,c,c.wn);if(g.best.k===0||g.now.c-g.best.c<1.5&&g.stay-g.now.c>1.5)c.pitReq=g.now.next;continue}
    const P=plan(c.tyre,c.wear,c.used,L,wearF(d),now0,c.sets);if(!P.at[0])continue;
    const stay=P.at[-1]?P.at[-1].cost:1e9,now=P.at[0].cost,later=Math.min(stay,...Object.values(P.at).filter(x=>x.k>1).map(x=>x.cost));
    if(later-now>1.5+rnd()*(100-teamOf(c).strat)*.12)c.pitReq=P.at[0].next;
  }}
// 現在就進站的話該換什麼
function pickPit(R,c){if(wetOn(R,c))return wetPlan(R,c,0).now.next;const P=plan(c.tyre,c.wear,c.used,TRACK.laps-c.lap,wearF(DRIVERS[c.i]),lossSC(R),c.sets);return P.at[0]?P.at[0].next:okTy(c,'M')}
function doPit(R,c){
  const T=teamOf(c),mate=R.cars.find(m=>m!==c&&DRIVERS[m.i].team===T.id);
  const slow=rnd()<(104-T.pit)*.0022?1.8+rnd()*4.5:0;
  let stop=Math.max(1.9,2.2+(100-T.pit)*.009+Math.abs(gauss())*.22+slow-(c.mine?(R.pitAdj||0)/100:0))+(c.chk?4:0);if(c.chk){c.chk=0;if(c.fixAt){if(c.cw==='fatal')c.relLap=0;c.yr-=c.cwS||0;c.cwS=0;c.fixAt=0;c.cwOk=1}}
  const wait=mate.pitT>stop+1?Math.min(4,3):0;
  const hold=c.pd;if(hold){c.pd=0;c.srv+=hold;for(const n of R.pn)if(n.c===c.i&&!n.post)n.sv=1}
  c.pitT=lossSC(R)-2.4+stop+wait+hold;c.pit0=c.pitT;c.stopT=stop+hold;
  if(rnd()<.005*stK(c))note(R,c,'spd');else if(rnd()<.025&&R.cars.some(x=>x!==c&&x.pitT>0&&Math.abs(x.pitT-c.pitT)<4))note(R,c,'rel');
  const from=c.tyre;c.tyre=okTy(c,c.pitReq);c.used.push(c.tyre);c.pitReq=null;c.wear=takeSet(c,c.tyre);c.hot=0;c.punc=c.puncAt=0;c.age=0;c.stops++;
  c.log.push({lap:c.lap,from,to:c.tyre,pos:c.pos,stop});
  setPlan(R,c);
  ev(R,'pit',{c:c.i,stop,slow:slow>0,wait,to:c.tyre,hold});
}
function ai(R,c){
  const d=DRIVERS[c.i],T=teamOf(c),L=TRACK.laps-c.lap;
  const o=R.order.map(i=>R.cars[i]),k=o.indexOf(c),a=o[k-1],b=o[k+1];
  const ga=a?(a.p-c.p)*TRACK.base:99,gb=b?(c.p-b.p)*TRACK.base:99;
  const near=c.target-c.lap;
  c.mode=near<=2&&near>=0||L<=6?'push':(d.st>84&&ga>4&&gb>4&&rnd()<.4?'save':'normal');
  c.ers=c.bat<18?'chg':(ga<1.3||gb<.9)&&c.bat>35?'att':c.bat>85?'att':'bal';
  // 代管時接手得晚：剩最後幾圈還沒換過種類，一定要進站
  if(!c.pitReq&&L>0&&L<4&&oneTy(c)){const t=R.wz?R.wz>1?'W':'I':['S','M','H'].find(t=>!c.used.includes(t)&&c.sets[t].length);if(t)c.pitReq=t}
  if(c.pitReq||L<4)return;
  if(wetOn(R,c)){const g=wetPlan(R,c,c.wn);if(g.best.k===0&&g.stay-g.best.c>1)c.pitReq=g.best.next;if(R.wet>.05||wetTy(c.tyre))return}
  const undercut=[a,b].some(x=>x&&x.pitT>0&&Math.abs(x.p-c.p)*TRACK.base<26)&&near<=5&&near>0&&rnd()*100<T.strat*.7;
  if(c.lap>=c.target||undercut||(c.wear>lifeOf(c.tyre)+1&&L>6)){
    const P=plan(c.tyre,c.wear,c.used,L,wearF(d),lossSC(R),c.sets);if(!P.at[0])return;
    if(P.at[-1]&&P.at[-1].cost<P.at[0].cost){c.target=999;return}
    c.pitReq=P.at[0].next;
  }
}
// 主迴圈：dt 為比賽秒數
function step(R,dt){
  if(R.over)return;if(R.redQ)doRed(R);
  if(R.vsc&&R.time>R.vscEnd){R.vsc=0;ev(R,'vscEnd')}
  R.time+=dt;weather(R,dt);
  const o=R.order.map(i=>R.cars[i]);
  let prev=null;const K=TRACK.base/90;
  if(R.sc){const L=o.find(c=>!c.out&&!c.done&&c.pitT<=0);if(L){
    if(R.scx<0&&R.scp===1)R.scx=L.p+.07;
    if(R.scp===1)R.scx=Math.max(R.scx,L.p+.012)+dt/(140*K);else if(R.scx>0){R.scx+=dt/(88*K);if(R.scx>R.lead+.94)R.scx=-1}
    if(R.scp===2&&L.p>=R.goAt)goRace(R,L)}}
  for(const c of o){
    if(c.out||c.done)continue;
    if(c.pitT>0){c.pitT-=dt;if(c.pitT<=0){c.pitT=0;ev(R,'pitout',{c:c.i})}continue}
    // 胎溫：跑起來變暖，安全車期間慢慢變冷
    {const f=dt/TRACK.base,X=cmpOf(c.tyre);if(R.sc||R.vsc){const lo=R.sc?.45:.7;c.hot=c.hot>lo?Math.max(lo,c.hot-.28*f):Math.min(lo,c.hot+.5*f)}else if(c.hot<1)c.hot=Math.min(1,c.hot+f/X.warm/TRACK.cool*(c.mode==='push'?1.3:c.mode==='save'?.75:1))}
    if(c.puncAt&&c.p>=c.puncAt){c.puncAt=0;c.punc=1;R.puncN=(R.puncN||0)+1;ev(R,'punc',{c:c.i});if(rnd()<.08){retire(R,c,'撞車');continue}}
    let t=lapDelta(R,c);
    c.lapT=t;c.near=false;
    // 電量
    c.bat=clamp(c.bat+(c.ers==='att'?-24:c.ers==='chg'?26:2)*dt/TRACK.base,0,100);
    if(R.vsc)t=TRACK.base*1.4;else if(R.sc){
      const ahead=prev&&prev.pitT<=0?(prev.p-c.p)*TRACK.base:99;
      t=(!prev?(R.scp===2?152:R.scx-c.p>.024?100:140):ahead>.75?98:ahead<.45?158:R.scp===2?152:140)*K;c.bat=Math.min(100,c.bat+30*dt/TRACK.base);
    }else if(prev&&prev.pitT<=0&&!prev.punc&&!c.punc){
      const gap=(prev.p-c.p)*TRACK.base;
      if(gap<1.6)c.near=true;
      if(gap<.38&&t<prev.lapT)t=prev.lapT+(.38-gap)*.6;
      else if(gap<1.1&&t<prev.lapT)t+=.12;
    }
    if(c.hold>0&&!R.sc&&!R.vsc){c.hold-=dt;t=Math.max(t,152*K)}
    if(c.punc)t=Math.max(t,TRACK.base*1.6);
    const p0=c.p;c.p+=dt/t;
    // 超車模式（2026 規則）：每圈在最後一彎的偵測點量一次，跟前車差 1 秒內才拿到，用到下一圈；起跑、安全車、紅旗後與濕地不開放
    if(R.sc){R.omx=R.lead+1;c.om=0}else if(Math.floor(c.p+.04)>Math.floor(p0+.04))c.om=c.p>.9&&!(R.wet>.2)&&!(R.rsLap&&c.p<R.rsLap+.9)&&!(R.omx&&c.p<R.omx+.9)&&prev&&prev.pitT<=0&&(prev.p-c.p)*TRACK.base<1?1:0;
    // 超車區
    if(!R.sc&&!R.vsc&&!(R.goLine&&c.p<R.goLine)&&prev&&prev.pitT<=0&&!prev.punc&&!c.punc&&c.p<TRACK.laps)for(const z of TRACK.zones){
      const f0=p0-Math.floor(p0),f1=f0+(c.p-p0);
      if(f0<z&&f1>=z&&p0>.05){
        const gap=(prev.p-c.p)*TRACK.base;
        const mateYield=prev.yield&&DRIVERS[prev.i].team===DRIVERS[c.i].team;
        if(mateYield&&gap<3){pass(R,c,prev);prev.yield=false;prev.p-=.6/TRACK.base;ev(R,'yielded',{c:prev.i,by:c.i});break}
        if(gap<.95){
          const D=DRIVERS[c.i],E=DRIVERS[prev.i];
          let pr=-.05+(prev.lapT-lapDelta(R,c))*.24+(D.df-E.df)*.006+(c.ers==='att'&&c.bat>5?.1:0)+(c.om?.026:-.052)-(prev.ers==='att'&&prev.bat>5?.09:0)+(prev.ers==='chg'?.12:0)+(c.p<1||R.rsLap&&c.p<R.rsLap+1?.16:0);
          if(DRIVERS[prev.i].team===D.team)pr+=.03;
          if(rnd()<clamp(pr*(1+R.wet*.4),.015,.8)*TRACK.ot)pass(R,c,prev);
          else{if(rnd()<.35)c.p-=.25/TRACK.base;if(rnd()<.0006*stK(prev))note(R,prev,'mv',c);else if(rnd()<.0004*stK(c)&&note(R,c,'hit',prev))prev.hold=Math.max(prev.hold||0,1.5)}
        }
      }
    }
    if(Math.floor(c.p)>Math.floor(p0)&&c.p>=1){c.xt=R.time-(c.p-Math.floor(c.p))*t;onLap(R,c)}
    if(!c.out&&!c.done&&c.pitT<=0&&!c.punc)prev=c;
  }
  R.chk+=dt;if(R.chk>.9){R.chk=0;stew(R);rank(R)}
  if(R.cars.every(c=>c.out||c.done)){stew(R,1);rank(R);R.over=true;ev(R,'over')}
}
function pass(R,c,v,nf){const x=v.p;v.p=c.p;c.p=x+.12/TRACK.base;const a=c.pos;c.pos=v.pos;v.pos=a;
  const i=R.order.indexOf(c.i),j=R.order.indexOf(v.i);if(i>=0&&j>=0){R.order[i]=v.i;R.order[j]=c.i}
  let k='';if(!nf&&DRIVERS[c.i].team!==DRIVERS[v.i].team&&rnd()<.02*stK(c)*(c.p<1?.5:1)){const z=rnd();k=z<.4?'off':z<.7?'hit':'adv'}
  if(!nf)ev(R,'pass',{c:c.i,v:v.i,pos:Math.min(c.pos,v.pos),nq:k});if(k&&note(R,c,k,v)&&k==='hit')v.hold=Math.max(v.hold||0,1.5)}
// 抗命機率
const refuseP=t=>t>=60?0:t>=40?.10:t>=20?.25:.45;
// 現在進站跟最佳時機差幾秒（越小越合理）
function regret(R,c,ty){
  const d=DRIVERS[c.i],L=TRACK.laps-c.lap-1;if(L<2)return{r:20,best:{k:-1},now:{next:'M'}};
  if(wetOn(R,c)){const g=wetPlan(R,c,0,ty);return{r:Math.max(0,g.pick-g.best.c),best:g.best,now:g.now}}
  const P=plan(c.tyre,c.wear+1,c.used,L,wearF(d),lossSC(R),c.sets);
  const now=P.at[0]||{next:okTy(c,'M'),cost:P.best.cost+20};let cost=now.cost;if(ty)ty=okTy(c,ty);
  if(ty&&ty!==now.next){const w=wearF(d),u=[...c.used,ty];
    const Q=plan(ty,wetTy(ty)?0:c.sets[ty][0]??8,u,L,w,TRACK.pit,lessSet(c.sets,ty));cost=lossSC(R)+warmC(ty)+(Q.best?Q.best.cost:P.best.cost+30)}
  return{r:cost-P.best.cost,best:P.best,now,stay:P.at[-1]};
}
if(typeof module!=='undefined')module.exports={TEAMS,DRIVERS,TRACK,TYRES,newRace,startRace,step,plan,regret,wearF,rank,callSC};
