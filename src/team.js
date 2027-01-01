// ===== 車隊經營（純規則，不碰畫面）=====
// S.w＝所有車隊的實力 {a 空力, c 底盤, p 進站, b 底蘊, a0 c0 b0 基準, f 設施等級}，跨季延續
// S.co＝玩家車隊 {ops 營運費, h 剩餘風洞時數, hf 上下半季, rdc 本季研發支出, pj 進行中的項目 {k 部位, s 投入程度, b 大膽}, n 各部位做過幾次, rel 可靠度加成, nx 明年新車, bd 擴建中的設施, sp 贊助合約, of 贊助提案, led 收支, news 工廠消息, auto 技術總監代管}
const TEAM0=TEAMS.map(t=>({...t})),t0Of=id=>TEAM0.find(t=>t.id===id);
const FAC=[['風洞','🌪️','研發效果更好，失敗機率更低'],['工廠','🏭','決定能同時研發幾項，頂級時還會加快'],['模擬器','🖥️','車手更適應賽道，每一級讓兩台車快一點'],['進站訓練場','🔧','換胎更快，失誤更少']];
const FAC0={sm:[5,5,5,4],ym:[5,4,4,4],dn:[4,4,5,5],mg:[5,4,4,3],xn:[3,3,4,5],fl:[3,4,3,2],jx:[2,2,2,1],sh:[4,4,3,4],wl:[2,1,3,3],fy:[5,5,4,3],rw:[3,3,2,2]};
const facCost=l=>[0,500,1000,1700,2500][l],facYr=l=>[0,1,1,2,3][l];
// 研發部位：代號 名稱 圖示 說明 空力 底盤 可靠度 風險 費用倍率
const PARTS={fw:['前翼','🪽','慢彎更靈活',.8,.35,0,0,1],fl:['底板','🛞','下壓力最多，也最容易失算',1.35,0,0,.08,1.1],sp:['側箱與散熱','🌬️','空力和可靠度一起進步',.7,0,6,0,1],su:['懸吊','🔩','底盤更穩，彎中更好開',0,1.35,0,0,1],wt:['減重','⚖️','什麼都快一點，但很貴',.6,.7,-3,.03,1.3],re:['可靠度','🛡️','不會變快，但比較不會壞',0,0,14,-.1,.8],nx:['明年新車','📐','今年沒有幫助，效果留到下一季',.75,.75,0,-.05,1]};
// 投入程度分五級。空力項目吃風洞時數，機械項目只花錢
const INV=[.4,.7,1,1.4,2],HRS=[20,35,50,70,100],INVN=['小修','改良','標準','大改','全新'],AERO=k=>k==='fw'||k==='fl'||k==='sp'||k==='nx';
// 風洞時數：基準每兩個月 80 小時，半季 240 小時。第 1 名 70%，每低一名多 5%，第 10、11 名同為 115%
const atr=rk=>Math.min(115,65+5*rk),hrsOf=rk=>Math.round(240*atr(rk)/100),RDCAP=5000;
const facOf=S=>S.w[S.team].f,slots=S=>Math.max(2,facOf(S)[1]);
// ---- 引擎 ----
// p 馬力（內燃機）、e 電能、pot 成長潛力；t＝換算成的圈速損失。FIA 只評估內燃機
const ENG0={'三芒星':{p:92,e:94,pot:55},'大牛':{p:95,e:86,pot:65},'躍馬':{p:84,e:84,pot:70},'四環':{p:83,e:80,pot:80},'紅日':{p:74,e:70,pot:85}},ENB=JSON.parse(JSON.stringify(ENGINES));
const engOf=(S,t)=>S&&S.ec&&S.ec[t]?S.ec[t].n:t0Of(t).engine;
const enInit=()=>Object.fromEntries(Object.entries(ENG0).map(([n,x])=>[n,{...x,pot:x.pot+Math.round(rnd()*20-10),p0:x.p,e0:x.e,rel:ENB[n].rel,g:0,gx:0,rl:0,up:[]}]));
function applyEn(S){const E=S&&S.en,T={};if(E)for(const n in E)if(!ENB[n]){ENB[n]={t:.35,low:76,rel:72};ENGINES[n]={...ENB[n]}}for(const n in ENB){const x=E&&E[n];if(E&&!x)continue;T[n]=ENB[n].t-(x?.02*(x.p-x.p0+x.e-x.e0):0)}const m=Math.min(...Object.values(T));for(const n in T){ENGINES[n].t=T[n]-(E?m:0);ENGINES[n].rel=E?E[n].rel:ENB[n].rel}}
const gapP=(S,n)=>(Math.max(...Object.values(S.en).map(x=>x.p))-S.en[n].p)*.75,evalAt=y=>y===2026?[5,11,18]:[6,12,18];
const enMine=S=>{const t=t0Of(S.team),n=engOf(S,S.team);return t.name===n||S.team==='fy'&&n==='紅日'?n:null};
const relief=d=>d>=10?800:d>=8?700:d>=6?600:d>=4?450:300,potN=v=>v>=75?'高':v>=55?'中':'低';
// 升級一次：a＝p 馬力、e 電能、r 可靠度
function enUp(x,a,k=1){const v=(.8+x.pot*.009)*k*(.75+rnd()*.5);if(a==='r')x.rel=clamp(x.rel+v*2.2,50,95);else x[a]+=v;return v}
// FIA 評估：第一次落後 2% 以上就定案，之後不累加；前兩期都沒拿到，第三期也不能拿
function enEval(S,per){const mine=enMine(S),out=[];for(const n in S.en){const x=S.en[n],d=gapP(S,n);if(d<2||x.gv||per===2)continue;const c=d>=4?2:1;x.gv=c;x.g=c;x.gx=c;x.rl=relief(d);out.push(`${n} +${c}`);if(n!==mine||S.co.auto)for(let i=0;i<c;i++)x.up.push(S.r+2+i*4)}
  const top=Object.keys(S.en).find(n=>gapP(S,n)<.01),me=engOf(S,S.team);S.co.news.push({e:'📏',ok:1,t:`FIA 第 ${per+1} 次引擎評估：${top}馬力最強${out.length?`，獲准多升級：${out.join('、')}`:'，沒有新增升級機會'}`+(mine&&out.some(o=>o.startsWith(me))?'。去總部安排升級':'')})}
const enCost=(S,nx)=>nx?600:Math.max(100,900-S.en[enMine(S)].rl);
function enGo(S,a){const n=enMine(S),x=n&&S.en[n],c=n&&enCost(S);if(!x||x.g<1||S.mt.$<c||S.co.eu)return false;S.mt.$-=c;S.co.led.engd=(S.co.led.engd||0)-c;x.g--;S.co.eu={a,left:3,all:3};return true}
function enNext(S,a){const n=enMine(S),x=n&&S.en[n],q=S.co.en2||=[];if(!x||q.length>=1+x.gx||S.mt.$<600)return false;S.mt.$-=600;S.co.led.engd=(S.co.led.engd||0)-600;q.push(a);return true}
const AN={p:'馬力',e:'電能',r:'可靠度'};
function enRound(S){const mine=enMine(S),per=evalAt(S.y).indexOf(S.r);if(per>=0)enEval(S,per);const me=engOf(S,S.team);
  for(const n in S.en){const x=S.en[n];if(x.up.includes(S.r)){x.up=x.up.filter(v=>v!==S.r);if(x.g>0)x.g--;const a=aiAx(S.en,x);enUp(x,a);if(n===me)S.co.news.push({e:'⚙️',ok:1,t:`${n}引擎升級送到了，${AN[a]}提升`})}}
  const u=S.co.eu;if(u&&--u.left<=0){const x=S.en[mine];S.co.eu=null;if(rnd()<.12)S.co.news.push({e:'⚙️',ok:0,t:`${mine}引擎升級在測試台上沒過，這次機會用掉了`});else{const v=enUp(x,u.a,1.15);S.co.news.push({e:'⚙️',ok:1,t:`${mine}引擎升級完成，${u.a==='r'?'可靠度提升':`${AN[u.a]} +${v.toFixed(1)}`}，客戶車隊也會拿到同一規格`})}}}
// 電腦的升級方向：哪一項落後比較多就先補哪一項
const aiAx=(E,x)=>{const g=k=>Math.max(...Object.values(E).map(v=>v[k]))-x[k],d=g('e')-g('p');return rnd()<.12?'r':rnd()<clamp(.62-d*.035,.2,.85)?'p':'e'};
function enYear(S,old){const mine=enMine(old),E=S.en;for(const n in E){const x=E[n],hand=n===mine&&!old.co.auto;const q=hand?old.co.en2||[]:Array.from({length:1+x.gx},()=>aiAx(E,x));q.forEach(a=>enUp(x,a,hand?1.15:1));x.rel=clamp(x.rel+1,50,95);x.g=x.gx=x.gv=0;x.rl=0;x.up=[]}
  for(const k of['p','e']){const s=Math.max(...Object.values(E).map(x=>x[k]))-(k==='p'?95:94);for(const n in E){E[n][k]-=s;E[n][k+'0']-=s}}}
function worldInit(){return Object.fromEntries(TEAM0.map(t=>[t.id,{a:t.aero,c:t.chassis,p:t.pit,b:t.base,a0:t.aero,c0:t.chassis,b0:t.base,f:[...FAC0[t.id]]}]))}
// 客戶吃虧多少秒：沒有原廠整合約 0.28 秒；第一季用新引擎再多 0.25 秒，跑到季末幾乎追平，忠誠值高的學得快
function eoOf(S,t){const c=S&&S.ec&&S.ec[t.id];if(!c)return undefined;const nw=c.since===S.y?Math.max(.03,(c.own?.16:.25)*(1-Math.min(1,(S.r||0)/22*(.75+c.loy/200)))):0;return(c.own?c.built?Math.max(0,.2-.05*(S.y-c.since)):0:t.id==='fy'&&c.n==='紅日'?0:c.lock?.18:.28)+nw}
// 引擎帳：客戶付鎖定的費用，製造商付開發營運費，賣給客戶能賺回三成
const feeOf=S=>S.ec?S.ec[S.team].fee:engFee(S.team),sellOf=S=>{if(!S.ec)return 0;const c=S.ec[S.team];if(!c.own)return 0;return Math.round(Object.entries(S.ec).filter(([t,x])=>t!==S.team&&x.n===c.n).reduce((a,[,x])=>a+x.fee,0)*.3)};
function applyW(S){regW(S);for(const t of TEAMS){const o=t0Of(t.id),w=S&&S.w&&S.w[t.id];t.aero=(w?w.a:o.aero)+(lpV(S,t.id)||0);t.chassis=w?w.c:o.chassis;t.pit=w?w.p:o.pit;t.base=w?w.b:o.base;t.strat=o.strat;t.engine=engOf(S,t.id);t.eo=eoOf(S,t);if(S&&S.co&&t.id===S.team){t.strat=clamp(o.strat+sfD(S,'st')+(S.dl&&S.dl.st||0),40,98);t.pit=clamp(t.pit+sfD(S,'pt')*.7,40,99)}}applyEn(S);applyGrid(S);applyRel(S)}
const salary=d=>Math.round((300+Math.max(0,(d.q+d.r)/2-74)**2*9)/10)*10;
const prizeOf=rk=>9000-(rk-1)*600,ownerOf=(id,B)=>Math.round(t0Of(id).money*90*(.92+(B??60)/750)),engFee=id=>{const t=t0Of(id);return t.name===t.engine?2600:id==='xn'?1700:id==='fy'?1500:2000};
const LAST0={mg:1,sm:2,ym:4,dn:3,xn:6,fl:10,jx:8,sh:9,wl:5,fy:7,rw:11}; // 2025 年名次
const spQ=(rk,F)=>.75+(11-rk)*.05+(F-50)*.006;
// 每季固定收支。ops 在接手車隊時校準，讓每隊一開始能動用的錢符合財力
const discr=id=>1500+(t0Of(id).money-50)*70;
function budget(S){const co=S.co,id=S.team,sal=Object.values(S.pp).filter(p=>p.t===id&&p.ro).map(p=>[p.n,p.sal]).concat(S.adv?[[S.adv.n,S.adv.sal]]:[]),sp=co.sp.filter(Boolean).reduce((a,x)=>a+x.amt,0),up=facOf(S).reduce((a,l,i)=>a+(l-FAC0[id][i]),0)*60;
  return{owner:(S.dl&&S.dl.id===id?S.dl.yr:0)+Math.max(1500,Math.round(ownerOf(id,S.mt.B)-.75*Math.max(0,prizeOf(co.last)-co.pz))),prize:prizeOf(co.last),sp,pay:Object.values(S.pp).filter(p=>p.t===id&&p.ro==='d').reduce((a,p)=>a+(p.pay||0),0),eng:feeOf(S),sell:sellOf(S),debt:typeof debtNow==='function'?debtNow(S):0,sal,ops:co.ops+up+(co.sfp0!=null?sfPay(S)-co.sfp0:0)}}
const netOf=b=>b.owner+b.prize+b.sp+(b.pay||0)+(b.sell||0)-(b.debt||0)-b.eng-b.sal.reduce((a,x)=>a+x[1],0)-b.ops;
function coInit(S,last){const id=S.team;S.co={last,pz:prizeOf(last),ops:0,h:hrsOf(last),hf:0,rdc:0,pj:[],n:{},rel:0,nx:[0,0],bd:null,sp:[null,null,null],of:null,led:{},news:[],auto:false};
  const q=spQ(last,S.mt.F)*2500,b=budget(S);S.co.sf0=sf0Of(S);S.co.sfp0=sfPay(S);S.co.ops=Math.max(1000,Math.round((netOf(b)+q-discr(id)*dfOf(S).m)/10)*10);offers(S)}
// 贊助：三個位置，各有三份提案。固定型、成績型、話題型
const BRANDS='北極星電信、藍鯨能源、大山銀行、螢火蟲電競、海風航空、銀河雲端、老虎輪業、晨光保險、黑膠唱片、九命電池、三明治軟體、鐵木工具、候鳥旅遊、薄荷牙膏、方糖支付、雷雨飲料、石頭廚具、月台咖啡、貓步球鞋、長頸鹿物流'.split('、');
const SLOT=[['主贊助',1400,'側箱最大的位置'],['車頭與前翼',700,'轉播鏡頭最常拍到'],['尾翼',400,'後車的車手看得最清楚']];
function offers(S){const q=(spQ(S.co.last,S.mt.F)+(fanAv(S)-62)*.004)*(S.ca?1+(S.ca.rep-30)*.0018:1),pool=[...BRANDS].filter(b=>!S.co.sp.some(x=>x&&x.b===b)).sort(()=>rnd()-.5),r=v=>Math.round(v/10)*10,ex=S.exp||6;
  S.co.of=SLOT.map((s,i)=>S.co.sp[i]?null:[0,1,2].map(k=>{const v=s[1]*q*(.92+rnd()*.16),b=pool.pop(),yr=1+Math.floor(rnd()*3);
    return k===0?{b,k,amt:r(v),yr,t:'固定金額，沒有額外條件'}:k===1?(ex<=4?{b,k,amt:r(v*.62),yr,on:'pod',bn:r(v*.034),t:'每次有車手站上頒獎台'}:{b,k,amt:r(v*.62),yr,on:'pts',bn:r(v*(ex<=7?.045:.075)),t:'每次拿到積分'}):{b,k,amt:r(v*1.28),yr,on:'fan',f:-1.2,t:'活動很多：車迷每站 −1，車手信任每 3 站 −1'}}))}
// s＝投入程度 0–4，b＝大膽設計
const estG=(S,k,s,b)=>{const P=PARTS[k],v=INV[s],f=facOf(S),t=S.w[S.team],dn=.8**(S.co.n[k]||0),q=v**.7*(b?1.5:1),e=1.1*q*(1+(f[0]-3)*(AERO(k)?.07:.02)+(AERO(k)?sfD(S,'ae')*.008:0))*dn,ct=s=>.2+(100-s)/37.5;return{a:P[3]*e*ct(t.a),c:P[4]*e*ct(t.c),r:P[5]*q*dn,risk:clamp(.16+P[6]+(b?.2:0)-(v-1)*.08-(f[0]-3)*.03-sfD(S,'td')*.004-(Object.values(S.pp).some(p=>p.t===S.team&&p.ro==='r')?.02:0)-(senior(S)?.02:0),.03,.6),cost:Math.round((AERO(k)?170+160*v:340*v)*P[7]/10)*10,wk:Math.max(2,[2,2,3,4,5][s]+(k==='nx'?1:0)-(f[1]>=5?1:0)),h:AERO(k)?HRS[s]:0}};
const ptS=(a,c)=>(a*.0286+c*.0266)*BAL; // 點數換算成一般賽道每圈秒數
const rdWhy=(S,k,s,b)=>{const g=estG(S,k,s,b),co=S.co;return co.pj.some(p=>p.k===k)?'這個部位正在開發':co.pj.length>=slots(S)?'工廠人手已滿':co.h<g.h?'風洞時數不夠':co.rdc+g.cost>RDCAP?'超過研發預算上限':S.mt.$<g.cost?'資金不足':''};
function rdStart(S,k,s,b){if(rdWhy(S,k,s,b))return false;const g=estG(S,k,s,b),co=S.co;S.mt.$-=g.cost;co.rdc+=g.cost;co.led.rd=(co.led.rd||0)-g.cost;co.h-=g.h;co.pj.push({k,s,b:b?1:0,left:g.wk,all:g.wk});return true}
// 技術總監代管：先用風洞時數，再做機械項目，手上留一點錢；季末改做明年新車
function rdAuto(S){const co=S.co;let n=0,go=1;while(go&&n++<8&&co.pj.length<slots(S)){go=0;const by=(a,b)=>(co.n[a]||0)-(co.n[b]||0),all=['fl','su','fw','wt','sp','re'].sort(by),K=S.r>=19?['nx']:S.r>=17?['nx',...all]:[...all,'nx'];
    for(const k of K){for(const s of[2,1])if(S.mt.$>=estG(S,k,s,0).cost+300&&rdStart(S,k,s,0)){go=1;break}if(go)break}}
  const m=enMine(S);if(m&&S.r>=15&&!(co.en2||[]).length&&S.mt.$>1500)co.en2=['p']}
// 項目完成：成功、打折或失敗
function rdDone(S,p){const co=S.co,g=estG(S,p.k,p.s,p.b),P=PARTS[p.k],t=S.w[S.team],z=rnd();let m;const iv=INV[p.s]**.7;co.n[p.k]=(co.n[p.k]||0)+iv;
  if(z<g.risk-(p.ts||0)){const bad=p.b&&rnd()<.35;m=bad?-.3:0;if(!bad&&p.k!=='nx')co.n[p.k]-=iv/2}else m=.75+rnd()*.5;const lk=S.adv&&S.adv.job==='rd'?1.08:1,a=g.a*m*lk,c=g.c*m*lk;
  if(p.k==='nx'){co.nx[0]+=a;co.nx[1]+=c}else{t.a=clamp(t.a+a,40,98);t.c=clamp(t.c+c,40,98)}if(m>0)co.rel=clamp(co.rel+g.r*m,-20,45);
  const s=ptS(a,c),nm=P[0];co.news.push({e:P[1],ok:m>0,t:p.k==='nx'?(m>0?`明年新車有進展，預估每圈快 ${s.toFixed(3)} 秒`:'明年新車的這個方向行不通，得重來'):p.k==='re'?(m>0?`可靠度改善完成，故障機率下降約 ${Math.round(g.r*m)}%`:'可靠度測試沒有找到問題的根源'):m>0?`新${nm}裝車，每圈快 ${s.toFixed(3)} 秒${m>1.1?'，比預期還好':''}`:m<0?`新${nm}裝車後反而慢了 ${(-s).toFixed(3)} 秒，數據對不上`:`新${nm}上賽道後沒有效果，退回舊版`})}
// 每站結束：收支、研發進度、贊助條件
function coRound(S,sum,cars,N,half){const co=S.co,b=budget(S),L=co.led,add=(k,v)=>{v=Math.round(v);L[k]=(L[k]||0)+v;S.mt.$+=v},pod=cars.some(c=>!c.out&&c.pos<4);
  add('owner',b.owner/N);add('prize',b.prize/N);add('sp',b.sp/N);if(b.pay)add('pay',b.pay/N);add('eng',-b.eng/N);if(b.sell)add('sell',b.sell/N);if(b.debt)add('debt',-b.debt/N);add('sal',-b.sal.reduce((a,x)=>a+x[1],0)/N);add('ops',-b.ops/N);add('fan',(S.mt.F*.35+fanCash(S))*(blHas(S,'shop')?1.4:1));
  for(const s of co.sp)if(s){if(s.on==='pod'&&pod||s.on==='pts'&&sum)add('bn',s.bn);if(s.on==='fan'){S.mt.F=clamp(S.mt.F-1,0,100);if(S.r%3===0)DRIVERS.forEach(d=>{if(d.team===S.team)S.tr[d.i]=clamp(S.tr[d.i]-1,0,100)})}}
  for(const c of cars)if(!c.out&&c.pos<4&&c.i!=null&&S.pp[S.gd[c.i]]?.bn)add('sal',-40);
  if(S.mt.$<0)S.mt.B=clamp(S.mt.B+dfB(S,-2),0,100);
  for(const p of co.pj)p.left--;for(const p of co.pj.filter(p=>p.left<=0))rdDone(S,p);co.pj=co.pj.filter(p=>p.left>0);enRound(S);lpRound(S);if(half!=null&&!co.hf&&half.on){co.hf=1;co.h=hrsOf(half.rk);co.news.push({e:'🌪️',ok:1,t:`年中重算風洞時數：目前第 ${half.rk}，下半季有 ${co.h} 小時（基準的 ${atr(half.rk)}%）`})}if(co.auto)rdAuto(S)}
// 換季：設施完工、實力重算、合約倒數。rk＝各隊最終名次
function worldNext(S,old,rk){const w=S.w,me=old.team,co=old.co;
  for(const t of TEAM0){const x=w[t.id],r=rk[t.id]||6;if(t.id===me)continue;const d=clamp((x.b0-x.b)*.15+(6-r)*.12+gauss()*.5,-2,2);x.b=clamp(x.b+d,30,99);x.a=clamp(x.a0+(x.b-x.b0)*.3+.62*(x.a-x.a0)+gauss()*1.7,42,98);x.c=clamp(x.c0+(x.b-x.b0)*.3+.62*(x.c-x.c0)+gauss()*1.7,42,98)}
  const x=w[me],msg=[];let db=clamp((co.last-rk[me])*.5,-2,2.5);if(co.bd&&co.bd.y<=S.y){const i=co.bd.i;x.f[i]++;db+=1.5;if(i===3)x.p=clamp(x.p+4,40,98);msg.push({e:FAC[i][1],ok:1,t:`${FAC[i][0]}擴建完工，升到 ${x.f[i]} 級`})}
  x.b=clamp(x.b+db,30,99);x.a0=clamp(x.a0+db*.5,40,92);x.c0=clamp(x.c0+db*.5,40,94);const kp=v=>v>88?.55:.82;x.a=clamp(x.a0+kp(x.a)*(x.a-x.a0)+co.nx[0],42,98);x.c=clamp(x.c0+kp(x.c)*(x.c-x.c0)+co.nx[1],42,98);return msg}
// 季末結餘：1500 萬以內全留，超過的部分老闆收回六成
const sweep=v=>v>1500?Math.round((v-1500)*.6):0;
// 其他隊也在進步：玩家的車每季會慢慢被追近，去年名次越好追得越兇
const chase=S=>.045+(11-S.co.last)*.009+(S.co.last<=2?.055:0);
function coNext(S,old,rk,msg){const co=old.co,last=rk[old.team],sw=sweep(S.mt.$);if(sw){S.mt.$-=sw;S.mt.B=clamp(S.mt.B+3,0,100);msg.push({e:'💼',ok:1,t:`上季結餘很漂亮，老闆收回 ${sw.toLocaleString()} 萬，並且對你更滿意`})}S.co={...co,last,h:hrsOf(last),hf:0,rdc:0,eu:null,en2:[],pj:[],n:{},rel:co.rel*.5,nx:[0,0],bd:co.bd&&co.bd.y>S.y?co.bd:null,sp:co.sp.map(s=>s&&s.yr>1?{...s,yr:s.yr-1}:null),led:{},news:msg};offers(S);if(S.dg?S.dg.fi:S.co.auto)coAutoSp(S);if(S.co.auto)rdAuto(S)}
function coAutoSp(S){S.co.of?.forEach((o,i)=>{if(o&&!S.co.sp[i]){S.co.sp[i]=o[0];S.co.of[i]=null}})}
// 老闆的期望：一半看去年期望，一半看去年成績；豪門不會低於前四
const expNext=(id,e,r)=>clamp(Math.round((e+r)/2-.2),1,['sm','ym','dn','mg'].includes(id)?4:11);
if(typeof module!=='undefined')module.exports={};
