// ===== 主場、國籍與兒時夢想 =====
// 車隊主場 {隊:[[賽道…], 強度]}；一條賽道可以同時是很多人的主場
const HOMET={sm:[['gb'],1],mg:[['gb'],1],wl:[['gb'],1],fy:[['gb'],1],dn:[['at'],1],ym:[['it'],1],xn:[['it','im'],.5],fl:[['pr'],1],sh:[['hk'],1],jx:[['cota','us','lv','nj'],1],rw:[['cota','us','lv','nj'],1]};
const HOMEN={英國:['gb'],義大利:['it','im'],摩納哥:['mc'],荷蘭:['nl'],澳洲:['au'],西班牙:['es','ma'],加拿大:['ca'],墨西哥:['mx'],巴西:['br'],中國:['cn'],日本:['jp'],美國:['cota','us','lv','nj'],法國:['pr'],德國:['hk'],泰國:['bkk'],奧地利:['at'],比利時:['be']};
const homeT=(t,k)=>HOMET[t][0].includes(k)?HOMET[t][1]:0,homeD=(nat,k)=>!!(HOMEN[nat]&&HOMEN[nat].includes(k));
// 車手對車隊國籍的認同。小牛算大牛體系，沒有自己的國籍；三芒星班底多在英國，效果減半
const NATT={ym:['義大利',1],fl:['法國',1],sh:['德國',1],sm:['德國',.5],mg:['英國',1],wl:['英國',1],fy:['英國',1],jx:['美國',1],rw:['美國',1],dn:['奧地利',1]};
const natFit=(p,t)=>NATT[t]&&NATT[t][0]===p.nat?NATT[t][1]:0;
// 兒時夢想：每人最多一隊；新秀隨機
const WISH={'太子':'ym','老漢':'ym','摩納哥王子':'ym','熊男':'ym','牛奶仔':'mg','卡肉':'ym','哈甲':'dn'},wishOf=p=>p.wish!==undefined?p.wish:WISH[p.n]||'',wishNew=nat=>{if(rnd()<.5)return'';const T=Object.keys(NATT).filter(t=>NATT[t][0]===nat&&t!=='rw');return T.length&&rnd()<.6?pick(T):pick(['ym','ym','mg','mg','sm','dn','wl'])};
// 夢想何時知道：自家車手信任 65 以上，或談過話的人
const wishKn=(S,p)=>(S.mk.wk||[]).includes(p.n)||p.t===S.team&&p.ro==='d'&&(trOf(S,p.n)??0)>=65;
// 意願加分（挖角和續約共用）
function homeAdd(S,p,add){const t=S.team,w=wishOf(p),f=natFit(p,t);if(w===t)add(p.t===t?'他已經在兒時夢想的車隊':'你們是他兒時夢想的車隊',p.t===t?12:16);else if(p.t===t&&w)add('他心裡還有另一支車隊',-5);if(f)add('你們和他來自同一個國家',6*f);if(t==='xn'&&p.t!==t&&(p.age<=24||p.ro!=='d'&&p.age<28)){add('小牛是通往大牛的跳板',10);if(w==='dn')add('大牛是他的夢想，先從這裡開始',5)}}
const homeAI=(p,t)=>(wishOf(p)===t?p.t===t?2:4:0)+natFit(p,t)*1.2+(t==='xn'&&p.age<=24?1.5:0);
// 比賽：穩重的車手在主場稍快，不穩定的容易失誤
function homeRace(R){for(const c of R.cars){const d=DRIVERS[c.i];if(!homeD(d.nat,TRACK.id))continue;c.home=1;const v=clamp((79-d.st)*.0035,-.03,.025);c.yr=(c.yr||0)+v;c.quali+=v;if(d.st<79&&!c.crashLap&&rnd()<(79-d.st)*.003)c.crashLap=1+Math.floor(rnd()*(TRACK.laps-2))}}
// 正賽後：主場的好壞都會放大
function homeRound(S,k,cars,sum){const w=homeT(S.team,k),D=cars.filter(c=>homeD(DRIVERS[c.i].nat,k)),pod=c=>!c.out&&c.pos<4;if(!w&&!D.length)return;const best=Math.min(...cars.map(c=>c.out?23:c.pos)),ev=(e,ok,t)=>S.co.news.push({e,ok,t}),mv=(q,v)=>S.mt[q]=clamp(S.mt[q]+Math.round(v),0,100);
  if(w){if(best<4){mv('F',(best===1?8:5)*w);mv('B',3*w);ev('🏠',1,`主場站上頒獎台！車迷 +${Math.round((best===1?8:5)*w)}，董事會 +${Math.round(3*w)}`)}else if(!sum){mv('F',-3*w);mv('B',-2*w);ev('🏠',0,`主場空手而回。車迷 −${Math.round(3*w)}，董事會 −${Math.round(2*w)}`)}else mv('F',1)}
  for(const c of D){const n=DRIVERS[c.i].name;if(pod(c)){trAdd(S,n,4);mv('F',2);ev('🏠',1,`${n}在家鄉站上頒獎台，信任 +4，車迷 +2`)}else if(c.out){trAdd(S,n,-2);ev('🏠',0,`${n}在家鄉退賽，信任 −2`)}}}
const homeWho=k=>({t:TEAMS.filter(t=>homeT(t.id,k)).map(t=>t.name),d:DRIVERS.filter(d=>homeD(d.nat,k)).map(d=>d.name)}),homeMine=(t,k)=>homeT(t,k)>0||DRIVERS.some(d=>d.team===t&&homeD(d.nat,k));
