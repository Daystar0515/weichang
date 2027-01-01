// ===== 車手與人員市場（規則與對話，不碰畫面）=====
// S.pp＝所有車手 {名字:{...能力, t 車隊, ro 'd'正式/'r'儲備/''自由, y 合約到哪一年, sal, ag 經紀人, ty2 在意什麼, nt/ny/nsal/nro 已談好的下一季}}
// S.gd＝目前 22 個席位的名字（順序同 TEAMS×2）；S.sf＝{車隊:{職位:人}}，S.sff＝沒有工作的人員
// S.mk＝{cs 進行中的案子, ag 經紀人關係, nw 市場消息, sg 等待到職的人員}
const DR0=DRIVERS.map(d=>({...d}));
const REL={'太子':[['潘子','熊男','哈甲'],['皇帝'],[],[]],'皇帝':[['阿邦','老漢','牛奶仔','卡肉','摩納哥王子'],['潘子','太子'],[],[]],'摩納哥王子':[['卡肉','瓦斯','牛奶仔','阿邦'],['老漢'],[],[]],'老漢':[['皇帝','單車哥'],['頭哥','潘子','國防部長'],['sm'],[]],'潘子':[['太子','嘎比'],['皇帝','老漢','松鼠','牛奶仔'],[],[]],'哈甲':[['超商','瓦斯','太子','熊男','嘎比'],['林北'],[],[]],'牛奶仔':[['卡肉','阿邦','皇帝','摩納哥王子'],['潘子','陳皮'],[],[]],'陳皮':[[],['牛奶仔'],[],['fl']],'超商':[['哈甲','林北'],['頭哥','國防部長','豪肯伯','少爺','熊男'],[],['dn']],'林北':[['超商'],['哈甲'],[],[]],'瓦斯':[['摩納哥王子','哈甲','可樂瓶'],['松鼠'],[],['dn']],'可樂瓶':[['瓦斯'],[],['wl'],[]],'松鼠':[['頭哥'],['瓦斯','國防部長','潘子'],['sm'],['fl']],'熊男':[['太子','哈甲','嘎比'],['超商'],['ym'],[]],'豪肯伯':[['嘎比'],['超商'],['jx'],[]],'嘎比':[['潘子','頭哥','豪肯伯','哈甲','熊男'],[],['mg'],[]],'卡肉':[['牛奶仔','摩納哥王子'],[],['mg'],['ym']],'阿邦':[['皇帝','牛奶仔','卡肉'],[],[],['dn']],'頭哥':[['嘎比','松鼠','少爺'],['老漢','超商'],['fl','ym'],[]],'少爺':[['頭哥'],['超商'],['wl'],[]],'國防部長':[['單車哥'],['松鼠','超商','老漢'],['fy'],['dn']],'單車哥':[['關羽','老漢','國防部長'],[],['sm','wl'],['sh']]};
// 預備車手：暱稱 隊 國籍 年齡 單圈 正賽 保胎 攻防 雨戰 穩定
const RSV=[['十一郎','dn','日本',26,81,79,76,82,78,74],['夢哥','xn','日本',24,78,77,76,77,76,77],['關羽','rw','中國',27,77,78,82,75,74,82],['喬哥','ym','義大利',33,76,76,79,74,75,78],['背心','sm','丹麥',24,80,78,77,76,76,79],['鴨子','mg','墨西哥',27,80,80,77,83,72,78],['佛哥','mg','義大利',21,80,79,78,77,75,80],['布朗尼','wl','英國',24,78,77,75,76,77,76],['波羅','fl','愛沙尼亞',22,79,77,75,77,76,75],['機車二代','jx','澳洲',23,77,75,74,75,73,71],['耐力王','jx','日本',32,77,81,86,76,79,84],['美國小子','fy','美國',21,79,77,75,78,74,74],['鐵錘','sh','德國',19,77,75,74,76,77,72]];
const ROOK='火箭、阿冰、閃電、豆漿、小刀、阿海、饅頭、狐狸、阿晴、金剛、花生、雷達、阿原、水餃、飛魚、石頭、阿北、蘑菇、銀河、小鋼、棉花、海星、月光、阿凱'.split('、'),NATS=['義大利','英國','巴西','法國','德國','日本','瑞典','阿根廷','台灣','荷蘭','西班牙','印度','愛爾蘭','波蘭'];
// 經紀人（虛構）：說話風格 0 客氣 1 直接 2 老江湖
const AGENTS=[['紀小姐',0],['老高',2],['溫蒂',1],['杜先生',0],['大衛叔',2],['連律師',1]];
// 在意什麼：win 勝利、role 地位、money 待遇、home 氣氛
const CARE={'太子':'win','皇帝':'role','摩納哥王子':'home','老漢':'win','潘子':'win','哈甲':'role','牛奶仔':'home','陳皮':'role','超商':'home','林北':'home','瓦斯':'role','可樂瓶':'home','松鼠':'win','熊男':'role','豪肯伯':'home','嘎比':'win','卡肉':'win','阿邦':'home','頭哥':'win','少爺':'money','國防部長':'money','單車哥':'home'},CARN={win:'能不能贏',role:'在隊裡的地位',money:'待遇',home:'車隊的氣氛'};
const avg=p=>(p.q+p.r)/2,mkSal=p=>Math.round((300+Math.max(0,avg(p)-74)**2*9)*(p.ro==='r'?.35:1)*(p.age>=38?.8:p.age<=21?.85:1)/10)*10;
const pick=a=>a[Math.floor(rnd()*a.length)],idT=n=>t0Of(n);
function person(a){const p={n:a[0],t:a[1],nat:a[2],age:a[3],q:a[4],r:a[5],ty:a[6],df:a[7],wet:a[8],st:a[9],era:0,trait:''};return p}
// 帶資車手（虛構）：能力普通，坐上正式席位時每季帶錢進來。pk＝資金來源，pay＝每季金額（萬）
const PAYD=[['金湯匙','巴西',21,72,71,73,74,72,68,'家族企業',1400],['電信哥','印尼',23,75,74,76,73,75,73,'家鄉的電信公司',900],['推薦函','加拿大',20,73,73,71,75,76,70,'投資人聯名推薦',600]];
function payFix(S){let c=0;for(const a of PAYD)if(!S.pp[a[0]]&&!(S.pyg||[]).includes(a[0])){S.pp[a[0]]={n:a[0],t:'',nat:a[1],age:a[2],q:a[3],r:a[4],ty:a[5],df:a[6],wet:a[7],st:a[8],era:0,trait:'',wish:null,ro:'',y:0,sal:0,ag:c%6,care:'role',pk:a[9],pay:a[10]};c=1}return c}
function addRook(P,y,k,lo=73){while(Object.values(P).filter(p=>!p.ro&&!p.pk).length<k){const n=pick(ROOK.filter(n=>!P[n]))||'新秀'+y+Math.floor(rnd()*99),b=lo+rnd()*8;P[n]={n,t:'',nat:pick(NATS),age:18+Math.floor(rnd()*4),q:Math.round(b+rnd()*4),r:Math.round(b+rnd()*2),ty:Math.round(70+rnd()*10),df:Math.round(71+rnd()*10),wet:Math.round(70+rnd()*12),st:Math.round(66+rnd()*12),era:0,trait:'',wish:null,ro:'',y:0,sal:0,ag:Math.floor(rnd()*6),care:pick(['win','role','home'])};P[n].wish=wishNew(P[n].nat)}}
function mkInit(S){const y=S.y,P={},yr=()=>{const z=rnd();return y+(z<.34?0:z<.7?1:z<.9?2:3)};
  DR0.forEach((d,i)=>{P[d.name]={n:d.name,t:d.team,nat:d.nat,age:d.age,q:d.q,r:d.r,ty:d.ty,df:d.df,wet:d.wet,st:d.st,era:d.era,trait:d.trait,ro:'d',y:yr(),sal:salary(d),ag:i%6,care:CARE[d.name]}});
  RSV.forEach((a,i)=>{const p=person(a);p.ro='r';p.y=y+(i%2);p.ag=(i+2)%6;p.care=pick(['role','role','win','home']);p.sal=mkSal(p);P[p.n]=p});
  addRook(P,y,5,68);S.pp=P;S.gd=DR0.map(d=>d.name);S.mk={cs:[],ag:AGENTS.map(()=>50),nw:[],sg:[]};payFix(S);sfInit(S)}
// ---- 席位套用到比賽資料 ----
function applyGrid(S){const G=S&&S.pp?S.gd.map((n,i)=>{const p=S.pp[n];return{i,name:n,team:TEAM0[i>>1].id,nat:p.nat,age:p.age,q:p.q,r:p.r,ty:p.ty,df:p.df,wet:p.wet,st:p.st,trust:60,era:p.era,trait:p.trait}}):DR0;G.forEach((g,i)=>Object.assign(DRIVERS[i],g))}
// ---- 人員 ----
const JOB={td:['技術總監','🧠','研發失敗率更低'],ae:['空力總監','🌬️','空力研發效果更好'],st:['策略總監','📊','進站建議更準'],pt:['運動總監','🔧','換胎更快'],re:['賽道工程師','🎧','他負責的車手，信任會慢慢上升']},SFN=[];for(const a of['老','阿','小','大'])for(const b of'周凱魯森柏納傑諾菲雷尼歐泰格洛賓科維倫麥馬賽曼艾喬羅'.split(''))if(!PINFO[a+b])SFN.push(a+b);
const SFK=['td','ae','st','pt','re','r2'],isRe=k=>k==='re'||k==='r2',seatOf=(S,k)=>S.gd[TEAM0.findIndex(t=>t.id===S.team)*2+(k==='r2'?1:0)],jobOf=(S,k)=>isRe(k)?`${seatOf(S,k)}的賽道工程師`:JOB[k][0],slotOf=(T,x)=>SFK.find(k=>T[k]===x)||x.k;
const sfSal=v=>Math.round((60+Math.max(0,v-55)**2*.55)/10)*10;
function sfInit(S){const N=[...SFN].sort(()=>rnd()-.5),mk=(k,v,t,s)=>{v=Math.round(clamp(s&&s[2]||v,48,97));return{n:s?s[0]:N.pop(),k,v,t,y:S.y+Math.floor(rnd()*3),sal:sfSal(v),care:pick(['win','role','money','home']),age:s&&PAGE[s[0]]||34+Math.floor(rnd()*26)}};S.sf={};
  TEAM0.forEach((t,i)=>{const Z=STAR[t.id],e=q=>RENG[S.gd[i*2+q]];S.sf[t.id]={td:mk('td',0,t.id,Z.td),ae:mk('ae',0,t.id,Z.ae),st:mk('st',t.strat+gauss()*2,t.id,Z.st),pt:mk('pt',t.pit+gauss()*2,t.id,Z.pt),re:mk('re',70+gauss()*7,t.id,e(0)),r2:mk('re',70+gauss()*7,t.id,e(1))}});
  S.sff=Object.keys(JOB).flatMap(k=>FREE[k].map(s=>mk(k,68+rnd()*12,'',s)));S.star=1}
// 舊存檔：把系統亂取的名字換成圍場人物，能力和合約不變
function starFix(S){if(S.star||!S.sf)return 0;const all=()=>[...Object.values(S.sf).flatMap(T=>Object.values(T)),...S.sff],used=new Set(all().map(x=>x.n)),ren=(x,s)=>{if(!s||used.has(s[0])||PINFO[x.n]||!/^[老阿小大]/.test(x.n))return;used.add(s[0]);for(const c of[...S.mk.cs,...S.mk.sg])if(c.n===x.n)c.n=s[0];x.n=s[0];x.age=PAGE[s[0]]||x.age};
  TEAM0.forEach((t,i)=>{for(const k of['td','ae','st','pt'])ren(S.sf[t.id][k],STAR[t.id][k]);ren(S.sf[t.id].re,RENG[S.gd[i*2]]);ren(S.sf[t.id].r2,RENG[S.gd[i*2+1]])});for(const k in FREE)S.sff.filter(x=>x.k===k).forEach((x,i)=>ren(x,FREE[k][i]));S.star=1;return 1}
const sfD=(S,k)=>S.sf&&S.co&&S.co.sf0?S.sf[S.team][k].v-(isRe(k)?(S.co.sf0.re+S.co.sf0.r2)/2:S.co.sf0[k]):0;
// 舊存檔只有一位賽道工程師：幫每隊補上第二位，薪水算進基準，不影響預算
function sfFix(S){if(!S.sf||S.sf[TEAM0[0].id].r2)return 0;const used=new Set([...Object.values(S.sf).flatMap(T=>Object.values(T).map(x=>x.n)),...S.sff.map(x=>x.n)]);for(const t of TEAM0){const v=Math.round(clamp(70+gauss()*7,48,97)),n=pick(SFN.filter(n=>!used.has(n)));used.add(n);S.sf[t.id].r2={n,k:'re',v,t:t.id,y:S.y+Math.floor(rnd()*3),sal:sfSal(v),care:pick(['win','role','money','home']),age:34+Math.floor(rnd()*26)}}const x=S.sf[S.team].r2;if(S.co&&S.co.sf0){S.co.sf0.r2=x.v;S.co.sfp0+=x.sal}return 1}
const sf0Of=S=>Object.fromEntries(SFK.map(k=>[k,S.sf[S.team][k].v])),sfPay=S=>Object.values(S.sf[S.team]).reduce((a,x)=>a+x.sal,0);
// ---- 偏好值 ----
const teamRk=(S,t)=>S.rkN&&S.rkN[t]||LAST0[t];
// ---- 車手的身價與底線：有實績的車手會挑車隊 ----
// 2026 開季時的生涯勝場；之後每季累加到 p.wn，冠軍次數在 p.ch
const WN0={老漢:105,潘子:70,頭哥:32,牛奶仔:11,陳皮:9,摩納哥王子:8,皇帝:5,太子:5,單車哥:10,國防部長:6,卡肉:4,瓦斯:1,可樂瓶:0},wnOf=p=>p.wn??WN0[p.n]??0;
// 3 頂級、2 強手、1 一般、0 新人與老將
const tierOf=p=>{const a=avg(p);return a>=92||a>=88&&wnOf(p)>=5?3:a>=88?2:a>=84&&p.age>21?1:0};
// 車隊現在的地位：去年名次和今年積分榜各一半。0 前段、1 中段、2 後段
function nowRk(S,t){const l=teamRk(S,t),g=S.log&&S.log[S.r-1];if(!g||!g.tp||S.r<6)return l;const i=TEAM0.findIndex(x=>x.id===t);return(l+1+g.tp.filter(v=>v>g.tp[i]).length)/2}
const clsOf=(S,t)=>{const r=nowRk(S,t);return r<=4.5?0:r<=7.5?1:2};
const ACP=[[1,1,1,1],[1,1,.15,.02],[1,.3,.03,.002]];
// 願意加盟的機率和最主要的理由。seat＝強隊已經沒有位子
function accP(S,p,t,seat){const k=tierOf(p),c=clsOf(S,t),from=p.t||p.lt||'';if(from===t)return[1,''];if(t==='xn'&&(k>=2||wnOf(p)>0&&p.age>23)&&from!=='dn')return[0,''];let v=ACP[c][k],w='';if(c===0||v>=1)return[1,''];const M=[];
  if(wishOf(p)===t)M.push([5,'wish']);if(natFit(p,t)>=1)M.push([2,'nat']);if(p.age>=38)M.push([8,'age']);else if(p.age>=32&&k===2)M.push([4,'age']);if(teamRk(S,t)-nowRk(S,t)>=1.4)M.push([2.5,'up']);if(seat)M.push([k===3?12:6,'seat']);
  for(const x of M)v*=x[0];if(M.length)w=M.sort((a,b)=>b[0]-a[0])[0][1];return[Math.min(v,k===3&&c===2?.06:.6),w]}
// 每位車手對每支車隊，一年只決定一次，不會每站重抽
function acc(S,p,t,seat){const A=S.mk.ac??={},id=p.n+'|'+t+(seat?'|s':'');if(A[id]==null){const[v,w]=accP(S,p,t,seat);A[id]=rnd()<v?1:0;if(A[id]&&tierOf(p)>=2&&clsOf(S,t))(S.mk.why??={})[p.n+'|'+t]=w||'odd'}return A[id]}
// 玩家挖角時的扣分：車隊地位配不上他的身價
function tierGap(S,p){const k=tierOf(p),t=S.team;if(p.t===t)return 0;if(t==='xn'&&k>=2&&p.t!=='dn')return-55;const v=[[0,0,0,0],[0,0,-14,-32],[0,-8,-34,-62]][clsOf(S,t)][k];return Math.round(v*(wishOf(p)===t||p.age>=38?.5:1)*(p.t?1:.7))}
// 第 9 站後，各隊先跟自己的主力談續約
// 震撼轉會：大約二三十年一次，頂級車手選了一支沒人想到的車隊
function shockMove(S){if(rnd()>.05)return;const D=Object.values(S.pp).filter(p=>p.ro==='d'&&p.t!==S.team&&p.y<=S.y&&!p.nt&&!p.out&&p.age<38&&tierOf(p)===3),L=[];for(const p of D)for(const t of TEAM0)if(t.id!==S.team&&t.id!==p.t&&t.id!=='xn'&&clsOf(S,t.id)&&seatsNext(S,t.id)<2&&!(REL[p.n]&&REL[p.n][3].includes(t.id))){const w=accP(S,p,t.id)[1];L.push([p,t.id,w||'odd',(w?3:1)*(clsOf(S,t.id)===1?2:1)])}if(!L.length)return;let z=rnd()*L.reduce((a,x)=>a+x[3],0);const x=L.find(x=>(z-=x[3])<=0)||L[0];(S.mk.why??={})[x[0].n+'|'+x[1]]=x[2];aiSign(S,x[0],x[1])}
function keepRound(S){shockMove(S);const ord=Object.values(S.pp).filter(x=>x.ro==='d').sort((a,b)=>avg(b)-avg(a));for(const p of ord){const t=p.t;if(t===S.team||p.y>S.y||p.nt||p.out)continue;const k=tierOf(p),c=clsOf(S,t),want=Math.ceil((ord.indexOf(p)+1)/2),R=REL[p.n]||[[],[],[],[]];let v=c===0?(k===3?.78:k===2?.55:.2):c===1?[.2,.25,.25,.2][k]:[.2,.2,.2,.15][k];if(want>nowRk(S,t)+3)v*=.35;if(R[3].includes(t))v*=.6;if(nowRk(S,t)-teamRk(S,t)>=2)v*=.7;if(wishOf(p)===t)v=Math.min(.97,v*1.2);if(p.age>=40)v*=.6;if(rnd()<v)aiSign(S,p,t)}}
function mates(S,rep){ // 下一季會同隊的車手
  const p=Object.values(S.pp),stay=p.filter(x=>x.nt?x.nt===S.team&&x.nro==='d':x.t===S.team&&x.ro==='d'&&(x.y>S.y||x.n!==rep));return stay.filter(x=>x.n!==rep).map(x=>x.n)}
function satis(S,p){if(p.ro!=='d')return p.ro==='r'?24:15;const L=Object.values(S.pp).filter(x=>x.ro==='d').sort((a,b)=>avg(b)-avg(a)),want=Math.ceil((L.indexOf(p)+1)/2),d=teamRk(S,p.t)-want,m=L.find(x=>x.t===p.t&&x!==p),pt=n=>S.d[n]?.p||0;let v=62-d*5;if(m&&S.r>=6&&pt(m.n)>20&&pt(p.n)<pt(m.n)*.55)v-=14;if(m&&REL[p.n]&&REL[p.n][1].includes(m.n))v-=9;return clamp(v,5,95)}
// 回傳 [分數, 理由們]；理由 [文字, 分數]
function interest(S,p,rep){const me=S.team,F=[],add=(t,v)=>{if(Math.abs(v)>=1)F.push([t,Math.round(v)])},my=teamRk(S,me),R=REL[p.n]||[[],[],[],[]],M=mates(S,rep).filter(n=>n!==p.n);
  if(p.pk&&p.t!==me)add('他帶著資金，正在找席位',18);
  if(p.t===me){const tr=trOf(S,p.n)??62;add(tr>=65?'他信任你':'他對你有保留',(tr-55)*.8);add('車隊目前的成績',(6-my)*2)}
  else{add(p.ro==='d'?(teamRk(S,p.t)>my?'你們比他現在的車隊快':'他現在的車隊比較快'):my<=8?'加入一支有前景的車隊':'他擔心你們的車不夠快',p.ro==='d'?(teamRk(S,p.t)-my)*4:(8-my)*1.5);const s=satis(S,p);
    if(p.ro==='r')add('他等一個正式席位很久了',24);else if(!p.ro)add('他目前沒有車隊',26);else add(s<48?'他在現在的車隊並不開心':'他對現在的車隊算滿意',(52-s)*.55);
    if(p.ro==='d'&&p.y>S.y)add('他還有合約在身',-6*(p.y-S.y))}
  for(const n of M){if(R[0].includes(n))add(`${n}是他的好朋友`,13);if(R[1].includes(n)||REL[n]&&REL[n][1].includes(p.n))add(`他不想和${n}同隊`,-34)}
  if(R[2].includes(me))add('他對你們有舊情',16);if(R[3].includes(me)||(p.hx||[]).includes(me))add((p.hx||[]).includes(me)?'你們在合約走完前換掉過他':'他和你們有舊怨',-20);{const g=tierGap(S,p);if(g)add(S.team==='xn'&&tierOf(p)>=2?'他不想待在二隊':tierOf(p)===3?'他只考慮能爭冠的車隊':'他想去更前面的車隊',g)}homeAdd(S,p,add);if(S.ca&&p.t!==me)add(S.ca.rep>=35?'你在圍場的名聲':'他還不太認識你',(S.ca.rep-35)*.16);add('車迷氣氛',(S.mt.F-50)*.12);if(p.ag!=null)add('你和經紀人的交情',(S.mk.ag[p.ag]-50)*.25);
  return[Math.round(clamp(50+F.reduce((a,x)=>a+x[1],0),2,98)),F.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))]}
function sfInterest(S,x){const F=[],add=(t,v)=>{if(Math.abs(v)>=1)F.push([t,Math.round(v)])};if(x.t===S.team){add('已經熟悉這裡',18)}else if(!x.t)add('他正在找工作',26);else{add(teamRk(S,x.t)>teamRk(S,S.team)?'你們比他現在的車隊快':'他現在的車隊比較快',(teamRk(S,x.t)-teamRk(S,S.team))*3);if(x.y>S.y)add('他還有合約在身',-5*(x.y-S.y))}if(x.t!==S.team)add('他習慣待在最頂尖的團隊',-Math.max(0,x.v-80)*Math.max(0,teamRk(S,S.team)-3)*.35);add('工廠士氣',(S.mt.M-50)*.35);return[Math.round(clamp(50+F.reduce((a,v)=>a+v[1],0),5,95)),F]}
// ---- 案子 ---- st：1 電話 2 接觸 3 談判 4 發布會 9 結束
const csOf=(S,n)=>S.mk.cs.find(c=>c.n===n&&c.y===S.y&&c.st<9),csDone=(S,n)=>S.mk.cs.find(c=>c.n===n&&c.y===S.y&&c.st===9);
const cInt=(S,c)=>{const[b,F]=c.k==='s'?sfInterest(S,sfFind(S,c.n)):interest(S,S.pp[c.n],c.rep||c.sw);return[Math.round(clamp(b+c.md,2,99)),F]};
const sfFind=(S,n)=>{for(const t in S.sf)for(const k in S.sf[t])if(S.sf[t][k].n===n)return S.sf[t][k];return S.sff.find(x=>x.n===n)};
function csNew(S,n,k){const own=k==='s'?sfFind(S,n).t===S.team:S.pp[n].t===S.team&&S.pp[n].ro==='d',c={n,k,y:S.y,st:own?3:1,at:S.r,md:0,pm:[],heat:0,own,rep:null,pa:0};S.mk.cs.push(c);return c}
// 電話：三種開場
const CALL=[['直接說明來意','「我就直說了，我們想要他。」','會得到明確答案，但消息容易走漏'],['先探口風','「他明年的計畫定了嗎？」','安全，但對方可能打太極'],['從交情聊起','「好久不見，最近忙什麼？」','對經紀人關係好，進展比較慢']];
const HELLO=[['「您好，請問怎麼稱呼？喔，是您啊，久仰。」','「您好，今天天氣不錯，適合談正事。」'],['「有話直說，我三分鐘後要上飛機。」','「我猜你不是打來問候的。」'],['「呦，稀客。你打來，一定是有人不開心了。」','「我這支電話，一年只有兩個月會響。現在就是。」']];
function callDo(S,c,o){const p=c.k==='s'?sfFind(S,c.n):S.pp[c.n],[v,F]=cInt(S,c),bad=F.find(x=>x[1]<=-15),A=p.ag!=null?p.ag:null,rel=A!=null?S.mk.ag[A]:50;let tx,ok=v>=34;c.heat+=[14,5,3][o];if(A!=null)S.mk.ag[A]=clamp(rel+[0,1,6][o],0,100);if(o===2)c.md+=3;if(o===0)c.md+=v>=55?3:-3;
  if(c.k!=='s'){const W=S.mk.wk??=[];if(!W.includes(c.n))W.push(c.n)}c.kn=o===0?2:o===1?1:rel>=55?2:1; // 知道多少理由
  if(!ok)tx=bad&&bad[1]<0?`「謝謝你的好意，但${bad[0].replace('他','他本人說，他')}。這件事今年先不用談了。」`:'「說實話，他現在沒有離開的打算。明年再說吧。」';
  else if(v>=62)tx=c.k==='s'?'「這件事我願意聊。別在電話裡講，找個安靜的地方吧。」':['「他聽了會很高興。找個安靜的地方見面吧，別讓人看到。」','「行。他有興趣。安排個地方，要沒有記者的。」','「我就在等這通電話。你選地方，我帶人。」'][AGENTS[A][1]];
  else tx=c.k==='s'?'「我不排斥，但你要讓我知道，為什麼要換。」':['「他不排斥，但也沒有很急。見個面，看看有沒有緣分。」','「看誠意。見面可以，別浪費他的時間。」','「門是開著的，但只開一條縫。你自己想辦法走進來。」'][AGENTS[A][1]];
  if(ok){c.st=2;c.at=S.r+1}else c.st=9;return{tx,ok}}
// 接觸場地：名稱 說明 花費 好感 走漏機率 適合誰 場景
const VENUE={din:['隱密餐廳的包廂','沒有招牌，要從廚房進去',90,3,.1,'home'],yac:['港口外的遊艇','離岸兩公里，手機沒有訊號',260,7,.18,'money'],jet:['私人飛機','談完剛好降落',320,6,.04,'win'],glf:['清晨的高爾夫球場','第七洞之後就沒有別人了',120,4,.14,'role'],noo:['深夜的拉麵店','老闆從來不看賽車',10,2,.24,'home'],gal:['閉館後的美術館','只有警衛和一幅很大的畫',170,5,.08,'role']};
const venues=()=>Object.keys(VENUE).sort(()=>rnd()-.5).slice(0,3).sort((a,b)=>VENUE[a][2]-VENUE[b][2]);
// 見面聊的話題：k 在意的面向；選項 [回答, 效果 {類型:加分, all}, 承諾代號]
const TALK=[
 {id:'car',k:'win',q:'「我看過你們的數據。明年的車，真的會快嗎？」',o:[['「我保證，你會站上頒獎台。」',{all:9,win:13},'pod'],['「還差一點。差多少、怎麼補，我都帶來了。」',{all:6,win:9}],['「你來了就會快。」',{all:2,win:-5,home:5}]]},
 {id:'n1',k:'role',q:'「如果我來，誰說了算？我，還是{m}？」',o:[['「你是一號，這點我可以寫進去。」',{all:7,role:14},'n1'],['「兩個人一樣。快的人自然會先拿到新零件。」',{all:4,win:7,role:1}],['「先跑一季再說。」',{all:-4,win:2,role:-10}]]},
 {id:'mate',k:'home',q:'「{m}是個什麼樣的人？我要跟他相處一整年。」',o:[['「他很難搞，但很專業。」',{all:5,win:7}],['「你們會變成朋友的。」',{all:3,home:8}],['「我會坐在你們中間。」',{all:4,home:6,role:4}]]},
 {id:'pay',k:'money',q:'「我的經紀人說，有人出得比你多。」',o:[['「那我就比他再多一點。」',{all:5,money:13},'pay'],['「我們不是出最多的，但錢會準時到。」',{all:4,money:2,home:6}],['「他們有說車會不會壞嗎？」',{all:3,win:7,money:-4}]]},
 {id:'last',k:'home',q:'「你怎麼看我去年的表現？直接講沒關係。」',o:[['「很出色，圍場都低估你了。」',{all:4,role:7,home:3}],['「第三段慢了一點，剩下的我都喜歡。」',{all:6,win:10,role:-3}],['「我把你每一圈都看過了。」',{all:6,home:6}]]},
 {id:'fut',k:'win',q:'「三年後，這支車隊會在哪裡？」',o:[['「在最前面。計畫已經開始了。」',{all:5,win:8}],['「我不知道，但我不會離開。」',{all:5,home:10}],['「看你願不願意一起決定。」',{all:5,role:9}]]},
 {id:'bad',k:'role',q:'「如果我前五站都沒有拿到分數呢？」',o:[['「那是我們的問題，不是你的。」',{all:6,home:10,role:5}],['「我們會一起坐下來找原因。」',{all:6,win:7}],['「合約上會有寫。」',{all:-3,money:4,role:-9}]]},
 {id:'why',k:'role',q:'「你為什麼找我，不找別人？」',o:[['「因為你還沒有被放在對的位置。」',{all:6,role:10}],['「因為數據說你最適合我們的車。」',{all:5,win:9}],['「我只打了一通電話，就是給你。」',{all:7,home:8}]]}];
const TALKR={id:'seat',k:'role',q:'「我等一個席位等了很久。這次是真的嗎？」',o:[['「椅子已經在量你的尺寸了。」',{all:9,role:12}],['「你得先贏過另外兩個候選人。」',{all:2,win:9,role:-4}],['「我不會讓你再等一年。」',{all:8,home:9}]]};
const TALKS=[{id:'s1',k:'role',q:'「如果我和別的主管意見不合，你聽誰的？」',o:[['「你的部門，你決定。」',{all:7,role:13}],['「聽數據的。」',{all:6,win:9}],['「聽我的。」',{all:-4,money:2,role:-8}]]},{id:'s2',k:'win',q:'「我現在的團隊有六十個人。你們呢？」',o:[['「不到六十，但沒有人在開會。」',{all:6,home:7,win:5}],['「你需要幾個，我們就找幾個。」',{all:7,win:8,money:4}],['「夠用。」',{all:0,win:-6}]]},{id:'s3',k:'home',q:'「我的孩子剛上小學，搬家不容易。」',o:[['「我們會幫你找學校，也幫你找房子。」',{all:9,home:14}],['「一週可以有兩天在家工作。」',{all:6,home:9}],['「很多人都是這樣過來的。」',{all:-5,home:-10}]]},{id:'s4',k:'money',q:'「我不是來救火的。你們打算玩多久？」',o:[['「合約可以簽三年。」',{all:6,money:10}],['「玩到贏為止。」',{all:6,win:9}],['「先一年，看看合不合。」',{all:-2,money:-7}]]}];
function talkSet(S,c){const p=c.k==='s'?sfFind(S,c.n):S.pp[c.n],B=c.k==='s'?TALKS:TALK,a=B.filter(t=>t.k===p.care),first=c.k!=='s'&&p.ro!=='d'?TALKR:pick(a),L=[first];while(L.length<3){const t=pick(B);if(!L.includes(t))L.push(t)}return L.map(t=>t.id)}
const talkOf=id=>id==='seat'?TALKR:[...TALK,...TALKS].find(t=>t.id===id);
function talkDo(S,c,o){const p=c.k==='s'?sfFind(S,c.n):S.pp[c.n],t=talkOf(c.tk[c.ti]),x=t.o[o],v=Math.round((x[1].all||0)*.55+(x[1][p.care]!=null?x[1][p.care]*.75:0));c.md+=v;if(x[2]&&!c.pm.includes(x[2]))c.pm.push(x[2]);c.ti++;return v}
const REACT=v=>v>=10?pick(['他笑了，把椅子往前拉。','他放下杯子，認真地看著你。','他轉頭對經紀人點了一下頭。']):v>=5?pick(['他點點頭，沒有多說。','他想了一下，說：「合理。」','他把你說的寫在餐巾紙上。']):v>=0?pick(['他喝了一口水，看不出表情。','他「嗯」了一聲。']):pick(['他看了一眼手錶。','空氣安靜了三秒。','他把椅子往後推了一點。']);
// 離場：走漏判定
function talkEnd(S,c){const V=VENUE[c.ve],lk=rnd()<V[4]*(prHas(S,'yac')?.5:1)+c.heat/200;c.lk=lk;const[v]=cInt(S,c);if(lk){c.md-=4;S.mk.nw.unshift({y:S.y,r:S.r,t:`有人拍到${idT(S.team).name}領隊和${c.n}在${V[0].replace(/的.*/,'')}見面`});if(c.k!=='s')DRIVERS.forEach(d=>{if(d.team===S.team)S.tr[d.i]=clamp(S.tr[d.i]-4,0,100)});S.mt.F=clamp(S.mt.F+2,0,100)}
  const ok=v>=(c.k==='s'?46:50);if(ok){c.st=3;c.at=S.r+1}else c.st=9;return{ok,lk}}
// ---- 正式談判 ----
function terms(S,c){const p=c.k==='s'?sfFind(S,c.n):S.pp[c.n],[v]=cInt(S,c),base=c.k==='s'?sfSal(p.v):mkSal({...p,ro:'d'}),ask=Math.round((p.pk&&p.pay?.6:1)*base*(c.own?1.12-(v-50)/260:1.1+(60-v)/170)*(c.pm.includes('pay')?1.1:1)/10)*10,want=c.k==='s'?2:p.age>=36?1:p.care==='money'?3:2;
  const buy=c.own||!p.t||p.t===S.team||p.y<=S.y?0:Math.round(p.sal*(p.y-S.y)*(c.k==='s'?.8:.6)*relK(S,p.t)/10)*10;return{ask,want,buy,base:Math.max(40,base)}}
// f＝{sal 年薪, yr 年數, ro 1 一號/0 平等/2 二號/3 儲備, ex 成績離隊條款, bn 頒獎台獎金, now 立即到職}
function offer(S,c,f){const p=c.k==='s'?sfFind(S,c.n):S.pp[c.n],T=terms(S,c),[v]=cInt(S,c),A=T.ask*(f.ro===3?.4:1),P=[];P.push(['sal',(f.sal/A-1)*130]);P.push(['yr',-7*Math.abs(f.yr-T.want)]);
  if(c.k!=='s'){P.push(['ro',f.ro===1?(p.care==='role'?18:9):f.ro===0?(c.pm.includes('n1')?-16:0):f.ro===2?(p.ro==='d'?p.care==='role'?-26:-15:-3):avg(p)>=82&&p.age<36?-60:p.ro==='d'?-60:avg(p)<79?0:-6]);P.push(['ex',f.ex?p.care==='win'?10:6:0]);P.push(['bn',f.bn?p.care==='money'?9:5:0])}
  const s=P.reduce((a,x)=>a+x[1],0)+(v-56)*.5;if(s>=0)return{ok:1};const w=P.sort((a,b)=>a[1]-b[1])[0];c.pa--;let tx;
  if(w[0]==='sal'&&w[1]<-4)tx=`「年薪跟我們想的有差距。${s>-12?'差得不多，':''}至少要 ${(Math.ceil(Math.min(A*1.25,f.sal+(-s/130)*A)/10)*10).toLocaleString()} 萬才談得下去。」`;else if(w[0]==='ro'&&w[1]<-4)tx=f.ro===3?'「我不是來當備胎的。」':c.pm.includes('n1')?'「你上次說我是一號。合約上怎麼沒有？」':'「二號車手這幾個字，我不會簽。」';else if(w[0]==='yr'&&w[1]<0)tx=T.want===1?'「一年就好，我想看看身體怎麼說。」':T.want===3?'「我要三年，生活需要穩定。」':'「兩年比較合理，對大家都好。」';else tx=`「還差一點。${!f.ex&&c.k!=='s'?'如果成績不好，我想要有離開的權利。':'薪水再往上一點，我現在就簽。'}」`;
  if(c.pa<=0){c.st=9;tx=pick(['對方闔上資料夾：「我想今天就到這裡吧。」','經紀人站起來，扣上西裝外套：「謝謝你們的咖啡。」'])}return{ok:0,tx,s}}
// 取代已經有合約（或已談好）的車手，要付四成年薪解約
const repPay=(S,q)=>q&&(q.nt===S.team||q.y>S.y)?Math.round((q.nt===S.team?q.nsal:q.sal)*.4/10)*10:0;
function signDo(S,c,f){const T=terms(S,c),L=S.co.led;if(c.k==='s'){S.mt.$-=T.buy;if(T.buy)L.buy=(L.buy||0)-T.buy}else dealPay(S,c,f);
  if(c.k==='s'){const x=sfFind(S,c.n);if(c.own){x.y=Math.max(x.y,S.y)+f.yr;x.sal=f.sal}else{const at=f.now?S.r+1:S.r+3+Math.ceil(x.v/20);if(f.now&&x.t){S.mt.$-=200;L.buy=(L.buy||0)-200}S.mk.sg.push({n:x.n,k:x.k==='re'&&f.sl?'r2':x.k,y:S.y+f.yr,sal:f.sal,at:S.y*100+at})}}
  else if(f.ro===3&&(!S.pp[c.n].t||S.pp[c.n].t===S.team)){const p=S.pp[c.n];if(!p.t)p.fa=S.team;p.y=(p.t===S.team?Math.max(p.y,S.y):S.y)+f.yr;p.t=S.team;p.ro='r';p.sal=f.sal;p.pos=0;S.mk.nw.unshift({y:S.y,r:S.r,t:`${p.n}加入${idT(S.team).name}儲備車手`});c.st=9;c.f=f;return}
  else{const p=S.pp[c.n];if(!p.t)p.fa=S.team;p.nt=S.team;p.ny=(c.own?Math.max(p.y,S.y):S.y)+f.yr;p.nsal=f.sal;p.nro=f.ro===3?'r':'d';p.pos=f.ro;p.ex=f.ex?1:0;p.bn=f.bn?1:0;p.pm=c.pm;if(c.rep){const q=S.pp[c.rep];if(q){spend(S,repPay(S,q))}if(q){if(q.nt===S.team){delete q.nt;delete q.ny;delete q.nsal;delete q.nro;if(q.ag!=null)S.mk.ag[q.ag]=clamp(S.mk.ag[q.ag]-15,0,100)}if(q.t===S.team&&q.ro==='d')q.out=1}}
    c.sr=S.r;c.n1=f.ro===1}
  if(S.pp[c.n]&&S.pp[c.n].ag!=null)S.mk.ag[S.pp[c.n].ag]=clamp(S.mk.ag[S.pp[c.n].ag]+6,0,100);c.st=4;c.f=f}
const PRESS=[['高調宣布','「我們是來贏的，今天只是第一步。」','F+7 B-2'],['把麥克風交給他','「今天的主角不是我。」','F+3 t+6'],['簡短感謝','「謝謝大家，我們賽道上見。」','M+3 B+3']];
// ---- 公布 ---- 簽約後先保密，由玩家決定何時公布
// 會被影響的自家車手：被取代的人，或合約到期、席位已經被補滿的人
function hurt(S,c){if(c.k==='s'||c.own||S.pp[c.n].nro!=='d')return[];const L=[];if(c.rep&&S.pp[c.rep]&&S.pp[c.rep].t===S.team&&S.pp[c.rep].ro==='d')L.push([c.rep,S.pp[c.rep].y>S.y]);
  if(seatsNext(S,S.team)>=2)for(const p of Object.values(S.pp))if(p.t===S.team&&p.ro==='d'&&!p.nt&&p.y<=S.y&&!p.out&&!L.some(x=>x[0]===p.n)&&!(S.mk.told||[]).includes(p.n))L.push([p.n,false]);return L}
// 扣信任用百分比：越信任你，傷得越重。[合約沒走完, 到期不續]；至少扣 5
const LOSS={now:[45,20],tell:[25,10],leak:[60,30],again:[10,5]},lossP=(k,early)=>LOSS[k][early?0:1],lossOf=(S,n,k,early)=>{const t=Math.round(trOf(S,n)??60);return Math.min(t,Math.max(5,Math.round(t*lossP(k,early)/100)))};
function announce(S,c,leak){const out=[];for(const[n,early]of hurt(S,c)){const v=c.told?leak?lossOf(S,n,'again',early):0:lossOf(S,n,leak?'leak':'now',early);trAdd(S,n,-v);out.push([n,v,early]);(S.mk.told||=[]).push(n);if(early){const p=S.pp[n];p.hx=[...(p.hx||[]),S.team];if(p.ag!=null)S.mk.ag[p.ag]=clamp(S.mk.ag[p.ag]-(c.told?3:9),0,100)}}
  if(c.n1)DRIVERS.forEach(d=>{if(d.team===S.team&&d.name!==c.n&&!out.some(x=>x[0]===d.name))S.tr[d.i]=clamp(S.tr[d.i]-3,0,100)});
  const p=S.pp[c.n];S.mk.nw.unshift({y:S.y,r:S.r,t:c.own?`${p.n}和${idT(S.team).name}續約到 ${p.ny||p.y}`:c.sw&&c.to?`${c.sw}和${p.n}互換車隊，明年生效`:`${p.n}明年加盟${idT(S.team).name}`});if(c.sw&&c.to){const q=c.sw,v=Math.max(3,Math.round((trOf(S,q)??60)*.12));if(seatI(S,q)>=0){trAdd(S,q,-v);out.push([q,v,false,1])}}c.st=9;return out}
const leakP=c=>Math.min(.4,.05+(c.told?.07:0)+c.heat/300);
// ---- 其他車隊的市場動作：第 10 站以後，合約將滿的席位陸續定案 ----
// 隊內地位：一季可以調整一次。n＝指定的一號車手，空字串＝兩人平等
function setPos(S,n){const L=S.gd.filter(q=>S.pp[q].t===S.team),out=[];for(const q of L){const p=S.pp[q],was=p.pos||0,to=n?(q===n?1:2):0;if(was===to)continue;const v=to===1?3:to===2?(was===1?-12:p.care==='role'?-10:-5):was===1?-6:was===2?3:0;p.pos=to;if(v){trAdd(S,q,v);out.push([q,v])}}S.mk.py=S.y;return out}
const rsvs=S=>Object.values(S.pp).filter(p=>p.nt?p.nt===S.team&&p.nro==='r':p.t===S.team&&p.ro==='r');
// 直接簽為儲備：自由身馬上報到，自家儲備原地續約，別隊合約到期的儲備明年加入
const rsvNo=(S,p)=>p.nt?'明年已經有去處':p.ro==='d'?'':avg(p)>=82&&p.age<36?'他想找正式席位，不當儲備':p.t&&p.t!==S.team&&p.y>S.y?'他和現在的車隊還有合約':p.t!==S.team&&rsvs(S).length>=2?'儲備已經有兩位了':'',rsvSal=p=>mkSal({...p,ro:'r'});
function rsvSign(S,p){const tx=`${p.n}${p.t===S.team?'續任':'加入'}${idT(S.team).name}儲備車手`;if(p.t&&p.t!==S.team){p.nt=S.team;p.nro='r';p.ny=S.y+2;p.nsal=rsvSal(p)}else{p.y=p.t===S.team?Math.max(p.y,S.y)+1:S.y+1;p.sal=rsvSal(p);if(!p.t)p.fa=S.team;p.t=S.team;p.ro='r'}p.pos=0;S.mk.nw.unshift({y:S.y,r:S.r,t:tx})}
const seatsNext=(S,t)=>Object.values(S.pp).filter(p=>(p.nt?p.nt===t&&p.nro==='d':p.t===t&&p.ro==='d'&&p.y>S.y&&!p.out)).length;
function bestFor(S,t){const L=Object.values(S.pp).filter(p=>!p.nt&&(p.ro!=='d'||p.y<=S.y||p.out)&&!(p.t===S.team&&p.ro==='d'&&!p.out&&S.r<16)),rk=teamRk(S,t),ord=Object.values(S.pp).filter(x=>x.ro==='d').sort((a,b)=>avg(b)-avg(a));let b=null,m=-1e9;for(const p of L){const want=Math.ceil((ord.indexOf(p)+1||24)/2);if(p.t!==t&&(rk>want+3&&S.r<21&&!tierOf(p)||!acc(S,p,t)))continue;const R=REL[p.n]||[[],[],[],[]],mate=Object.values(S.pp).find(x=>x!==p&&(x.nt?x.nt===t&&x.nro==='d':x.t===t&&x.ro==='d'&&x.y>S.y));if(mate&&R[1].includes(mate.n))continue;const v=avg(p)*1.1+(p.t===t&&p.ro==='d'?tierOf(p)>=2?8:satis(S,p)>55?4:0:0)+(p.age<24?2:p.age>37?-4:0)+(R[2].includes(t)?2:0)-(R[3].includes(t)?6:0)-Math.max(0,avg(p)-82)*(rk>6?.9:0)+homeAI(p,t)+gauss()*2;if(v>m){m=v;b=p}}return b}
function aiSign(S,p,t){const old=p.t;p.nt=t;p.ny=S.y+1+Math.floor(rnd()*3);p.nsal=mkSal({...p,ro:'d'});p.nro='d';const nm=idT(t).name,mine=old===S.team&&p.ro==='d',c=S.mk.cs.find(c=>c.n===p.n&&c.y===S.y&&c.st<9);if(c)c.st=9;const tx=old===t?`${p.n}和${nm}續約到 ${p.ny}`:`${p.n}明年加盟${nm}`;S.mk.nw.unshift({y:S.y,r:S.r,t:tx});if(mine||c||(avg(p)>=86&&old!==t))S.co.news.push({e:'📰',ok:!(mine||c),t:mine?`${p.n}決定離開，明年加盟${wishOf(p)===t?'兒時夢想的':''}${nm}`:c?`被搶先一步，${tx}`:tx})}
function mkRound(S){const k=S.mk;for(const c of k.cs)if(c.st===4&&c.y===S.y){if(c.k==='s'||!S.pp[c.n]||S.pp[c.n].nt!==S.team){c.st=9;continue}if(rnd()<leakP(c)){const o=announce(S,c,true);S.mt.F=clamp(S.mt.F-2,0,100);S.co.news.push({e:'📸',ok:0,t:`${c.n}${c.own?'續約':'加盟'}的消息走漏了${o.length?`，${o.map(x=>`${x[0]}${c.told?'不想再面對記者':'是看新聞才知道的'}，信任 −${x[1]}`).join('、')}`:''}`})}else if(S.r>=21)S.co.news.push({e:'🎤',ok:1,t:`${c.n}的合約還沒公布，季末會自動發新聞稿`})}
  for(const g of[...k.sg])if(g.at<=S.y*100+S.r)sfArrive(S,g);
  for(const s of['re','r2']){k[s]=(k[s]||0)+sfD(S,s)*.03;const n=Math.trunc(k[s]),i=S.gd.indexOf(seatOf(S,s));if(n){k[s]-=n;S.tr[i]=clamp(S.tr[i]+n,0,100)}}S.tr=S.tr.map(Math.round);
  if(S.r===9||S.r===15||S.r===20){const L=Object.values(S.pp).filter(p=>p.t===S.team&&p.ro==='d'&&p.y<=S.y&&!p.nt);if(L.length)S.co.news.push({e:'✍️',ok:0,t:S.r===20?L.map(p=>`${p.n}今年到期，${keepOf(S,p.n,'d')?'季末由副領隊談續約':'沒續約的話季末離隊'}`).join('；'):`${L.map(p=>p.n).join('、')}今年合約到期，${S.r===9?'其他車隊下一站開始可以接觸他':'再不續約就可能被搶走'}`})}
  if(S.r===9)keepRound(S);
  if(S.r>=10)for(const t of [...TEAM0].sort((a,b)=>nowRk(S,a.id)-nowRk(S,b.id))){if(t.id===S.team)continue;if(seatsNext(S,t.id)<2&&rnd()<(S.r>=18?.34:.15)){const p=bestFor(S,t.id);if(p)aiSign(S,p,t.id)}}
  k.nw=k.nw.slice(0,14)}
function sfArrive(S,g){const x=sfFind(S,g.n);S.mk.sg=S.mk.sg.filter(q=>q!==g);if(!x)return;const T=S.sf[S.team],old=T[g.k];if(x.t&&x.t!==S.team){const v=Math.round(clamp(x.v-6-rnd()*6,48,95));S.sf[x.t][slotOf(S.sf[x.t],x)]={...x,n:pick(SFN.filter(n=>!sfFind(S,n)))||'代理',v,t:x.t,y:S.y+2,sal:sfSal(v)};const w=S.w[x.t];if(x.k==='ae'||x.k==='td')w.a=clamp(w.a-1.2,40,98)}else S.sff=S.sff.filter(q=>q!==x);old.t='';old.y=S.y;S.sff.push(old);T[g.k]={...x,t:S.team,y:g.y,sal:g.sal};S.co.news.push({e:JOB[x.k][1],ok:1,t:`新任${JOB[x.k][0]}${x.n}今天報到${isRe(g.k)?`，負責${seatOf(S,g.k)}的車`:''}`})}
// ---- 換季 ----
const RETP=a=>a<35?.01:a<38?.05:a<41?.15:a<44?.3:.45;
// 到期後怎麼辦：車手預設離隊，人員預設由副領隊續約。玩家可以逐人改；總部全交給副領隊時，車手也由他續約
const keepOf=(S,n,k)=>{const v=S.mk.let&&S.mk.let[n];return v?v===2:k==='s'||!!(S.dg?S.dg.hr:S.co&&S.co.auto)};
function mkNext(S,old,rk,left){ // left＝玩家換隊時的舊車隊
  subTick(old,1);old.pend=null;
  const P=S.pp=old.pp,y=S.y,me=S.team,om=old.team,nw=[],tr=Object.fromEntries(old.gd.map((n,i)=>[n,old.tr[i]]));S.mk={...old.mk,told:[],cs:[],let:{},ac:{},nw:old.mk.nw.slice(0,6),sg:left?[]:old.mk.sg};S.sf=old.sf;S.sff=old.sff;S.star=old.star;S.pt=old.pt||{};S.rkN=rk;
  // 承諾檢查
  if(!left)for(const n of old.gd){const p=P[n];if(p.t!==om||!p.pm)continue;if(p.pm.includes('pod')&&!(old.st&&old.st[n]?.pd)){tr[n]=clamp(tr[n]-12,0,100);nw.push({e:'🤝',ok:0,t:`你答應過${n}會站上頒獎台，他沒有忘記`})}p.pm=null}
  const MT=Object.fromEntries(old.gd.map(n=>[n,mentor(old,n)]));nw.push(...duoYear(S,old,left));skYear(P,y);
  const gone=new Set();for(const p of Object.values(P)){p.age++;const g=p.age<=22?1.3:p.age<=25?.7:p.age<=33?0:p.age<=36?-.3:p.age<=39?-.9:-1.5,cap=p.age<=25?93:98;for(const k of['q','r','ty','df','wet','st'])p[k]=Math.round(clamp(p[k]+g*(!left&&old.adv&&old.adv.job==='yt'&&p.t===om&&p.age<=25?1.6:1)*(g>0&&MT[p.n]?1+MT[p.n].g:1)*(g>0&&p.ac&&p.age<=24?1.7:1)*(.5+rnd())+gauss()*.4,60,Math.max(cap,p[k])));if(p.n in tr&&rnd()<RETP(p.age)&&p.ny==null&&(p.y<y||p.age>=38)||p.ro!=='d'&&p.age>=38){gone.add(p.n);if(p.ro==='d')nw.push({e:'👋',ok:1,t:`${p.n}宣布退休，圍場為他起立鼓掌`})}}
  nw.push(...starYear(S,old,left));
  for(const n of gone){const p0=P[n],wd=p0.ro==='d'||p0.t===om?p0.t===om&&!left:0,tx=p0.ro==='d'||wd?lgAdd(S,p0,wd):'';if(tx)nw.push({e:'🔁',ok:1,t:tx});if(P[n].pk)(S.pyg=S.pyg||[...(old.pyg||[])]).push(n);delete P[n]}S.pyg=S.pyg||old.pyg||[];
  if(!left)for(const p of Object.values(P))if(p.pk&&p.pay&&p.t===om&&p.ro==='d'&&rnd()<.05){p.pay=0;nw.push({e:'💸',ok:0,t:`${p.n}的金主撤資了，合約還在，錢沒有了`})}
  if(!left)for(const n of old.gd){const p=P[n];if(p&&p.t===om&&p.ex&&rk[om]>old.exp&&p.y>=y&&!p.nt&&tr[n]<70){p.y=y-1;if(tr[n]<58)tr[n]=40;nw.push({e:'📄',ok:0,t:`${n}啟動了合約裡的成績離隊條款`})}}
  // 生效：談好的合約、到期的人離隊。lt＝去年待的車隊
  for(const p of Object.values(P)){delete p.lt;if(p.ro==='d')p.lt=p.t}
  for(const p of Object.values(P)){if(p.nt){p.t=p.nt;p.ro=p.nro;p.y=p.ny;p.sal=p.nsal}else if(p.out||p.y<y){if(!(p.t===me&&!left&&p.ro==='d'&&!p.out)){p.t='';p.ro=''}else p.exp=1}delete p.nt;delete p.ny;delete p.nsal;delete p.nro;delete p.out}
  if(!left)for(const p of Object.values(P))if(!p.ro&&old.pp&&p.fa===me&&p.y===y-1&&!old.gd.includes(p.n))nw.push({e:'👋',ok:0,t:`儲備車手${p.n}合約到期，離開車隊`});
  // 新秀
  addRook(P,y,9);
  const on=t=>Object.values(P).filter(p=>p.t===t&&p.ro==='d'),put=(p,t,ro='d')=>{p.t=t;p.ro=ro;p.y=y+Math.floor(rnd()*3);p.sal=mkSal(p);delete p.exp};
  // 到期車手：預設離隊。玩家交代過副領隊，而且信任夠，才會續約。走掉的人不會又被簽回來
  const bye=new Set();
  if(!left)for(const p of on(me).filter(p=>p.exp).sort((a,b)=>tr[b.n]-tr[a.n])){if(keepOf(old,p.n,'d')&&tr[p.n]>=45&&on(me).filter(q=>!q.exp).length<2){put(p,me);nw.push({e:'✍️',ok:1,t:`副領隊趕在最後一天，和${p.n}續約到 ${p.y}`})}else{p.t='';p.ro='';delete p.exp;bye.add(p.n);nw.push({e:'👋',ok:0,t:`${p.n}合約到期，離開車隊`})}}
  const order=[...TEAM0].sort((a,b)=>rk[a.id]-rk[b.id]);
  for(const t of order)while(on(t.id).length>2){const p=on(t.id).sort((a,b)=>avg(a)-avg(b))[0];p.t='';p.ro=''}
  const okm=(p,t)=>{const mate=on(t)[0];return!(mate&&(REL[p.n]&&REL[p.n][1].includes(mate.n)||REL[mate.n]&&REL[mate.n][1].includes(p.n)))},mine=p=>p.ro==='r'&&p.t===me&&!left;
  const say=(p,t)=>nw.length<6&&(t.id===me||avg(p)>=82)&&nw.push({e:'📰',ok:1,t:t.id===me?`副領隊幫你簽下${p.n}，補上空出來的席位`:`${p.n}加盟${t.name}`});
  // 有實績的車手先找位子：前段車隊有空就去，沒空就看能不能擠掉比較弱的車手
  for(const p of Object.values(P).filter(p=>p.ro!=='d'&&tierOf(p)>=2&&!mine(p)).sort((a,b)=>avg(b)-avg(a))){const G=order.filter(t=>t.id!==me&&!(t.id==='xn'&&p.lt!=='dn')&&okm(p,t.id)&&!(REL[p.n]&&REL[p.n][3].includes(t.id)));let t=G.find(t=>on(t.id).length<2&&(p.lt===t.id||clsOf(S,t.id)===0));
    if(!t){for(const x of G.filter(t=>clsOf(S,t.id)===0||p.lt===t.id)){const w=on(x.id).filter(q=>avg(q)<avg(p)-(tierOf(q)<2?2:3.5)).sort((a,b)=>avg(a)-avg(b))[0];if(w){w.t='';w.ro='';t=x;break}}}
    if(!t)t=G.find(t=>on(t.id).length<2&&acc(S,p,t.id,1));
    if(!t)for(const x of G.filter(t=>clsOf(S,t.id)===1)){const w=on(x.id).filter(q=>tierOf(q)<2&&avg(q)<avg(p)-4).sort((a,b)=>avg(a)-avg(b))[0];if(w){w.t='';w.ro='';t=x;(S.mk.why??={})[p.n+'|'+x.id]='seat';break}}
    if(!t){const lp=order.find(t=>t.id===p.lt&&t.id!==me),L=(lp?[lp]:[]).concat(p.age>=32||tierOf(p)===2?G.filter(t=>clsOf(S,t.id)>0).reverse():[]);for(const x of L){if(!okm(p,x.id))continue;const w=on(x.id).filter(q=>tierOf(q)<2&&avg(q)<avg(p)-1).sort((a,b)=>avg(a)-avg(b))[0];if(on(x.id).length>=2&&!w)continue;if(on(x.id).length>=2){w.t='';w.ro=''}t=x;if(x.id!==p.lt)(S.mk.why??={})[p.n+'|'+x.id]='seat';break}}
    if(t){put(p,t.id);say(p,t)}}
  for(const t of order)while(on(t.id).length<2){const all=Object.values(P).filter(p=>p.ro!=='d'&&!(t.id===me&&bye.has(p.n))&&!(mine(p)&&t.id!==me)&&okm(p,t.id)),C=all.filter(p=>acc(S,p,t.id));if(!C.length)C.push(...all.filter(p=>tierOf(p)<2));if(!C.length)C.push(...Object.values(P).filter(p=>p.ro!=='d'));C.sort((a,b)=>avg(b)+(b.t===t.id?3:0)+(b.lt===t.id?4:0)-avg(a)-(a.t===t.id?3:0)-(a.lt===t.id?4:0));put(C[0],t.id);say(C[0],t)}
  for(const t of TEAM0)if(t.id!==me&&!Object.values(P).some(p=>p.t===t.id&&p.ro==='r')){const p=Object.values(P).filter(p=>!p.ro).sort((a,b)=>avg(b)+(a.age-b.age)*.3-avg(a))[0];if(p)put(p,t.id,'r')}
  // 自己的車隊：合約寫明一號的人排前面，其他人照原本的順序，新人排後面。一隊只會有一位一號
  const was=n=>{const i=old.gd.indexOf(n);return!left&&i>=0&&TEAM0[i>>1].id===me};if(!left){const M=on(me),nu=M.find(p=>p.pos===1&&!was(p.n))||M.find(p=>p.pos===1);for(const p of M)if(p!==nu&&p.pos===1){p.pos=0;const v=p.care==='role'?10:5;if(was(p.n))tr[p.n]=clamp(tr[p.n]-v,0,100);nw.push({e:'🥇',ok:0,t:`${nu.n}是合約上的一號車手，${p.n}信任 −${v}`})}}
  const od=p=>was(p.n)?old.gd.indexOf(p.n):99;
  S.gd=TEAM0.flatMap(t=>on(t.id).sort((a,b)=>(a.pos===1?-1:0)-(b.pos===1?-1:0)||(t.id===me&&!left?od(a)-od(b):0)||avg(b)-avg(a)).map(p=>p.n));
  S.tr=S.gd.map(n=>tr[n]!=null&&P[n].t===(left?P[n].t:me)&&old.gd.includes(n)&&old.gd.indexOf(n)>>1===TEAM0.findIndex(t=>t.id===P[n].t)?tr[n]:P[n].t===me?P[n].t0||62:60);for(const n of S.gd)delete P[n].t0;
  for(let i=0;i<22;i+=2){const t=TEAM0[i>>1].id,T=S.sf[t];if(S.gd[i]===old.gd[i+1]||S.gd[i+1]===old.gd[i]){[T.re,T.r2]=[T.r2,T.re];if(t!==me||left)continue;[S.mk.re,S.mk.r2]=[S.mk.r2,S.mk.re];for(const g of S.mk.sg)if(isRe(g.k))g.k=g.k==='re'?'r2':'re'}}
  // 交換談好的總監：去對方車隊，自己的位子由副手接任
  if(!left)for(const g of old.mk.go||[]){const x=S.sf[om][g.k],w=S.sf[g.t][g.k];if(!x||!w)continue;S.sf[g.t][g.k]={...x,t:g.t,y:y+2};S.sf[om][g.k]={...w,t:om,n:pick(SFN.filter(n=>!sfFind(S,n)))||'副手',v:clamp(x.v-9,48,90),y:y+1,sal:sfSal(clamp(x.v-9,48,90))};nw.push({e:JOB[x.k][1],ok:0,t:`${JOB[x.k][0]}${x.n}依照交換協議去了${idT(g.t).name}`})}S.mk.go=[];
  // 人員：到期的自動續約（玩家可在季中先談），年紀大的退休
  for(const t in S.sf)for(const k in S.sf[t]){const x=S.sf[t][k];x.age++;x.v=Math.round(clamp(x.v+gauss()*1.2,48,97));if(x.y<y){if(t===me&&!left&&(S.mt.M<35||!keepOf(old,x.n,'s'))){nw.push({e:JOB[x.k][1],ok:0,t:`${JOB[x.k][0]}${x.n}${keepOf(old,x.n,'s')?'離職了':'合約到期離隊'}，由副手接任`});S.sf[t][k]={...x,n:pick(SFN.filter(n=>!sfFind(S,n)))||'副手',v:clamp(x.v-9,48,90),y:y+1}}else x.y=y+1+Math.floor(rnd()*2)}}
  S.mk.sg=left?[]:old.mk.sg;S.ev.q.forEach(q=>{if(q.a!=null){const n=old.gd[q.a],i=S.gd.indexOf(n);q.a=i>=0?i:null}});
  return nw}
if(typeof module!=='undefined')module.exports={};
