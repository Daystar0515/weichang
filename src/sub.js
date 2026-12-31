// ===== 受傷代打與季中決裂（規則，不碰畫面）=====
// S.aw＝{缺陣車手:{i 席位, tr 信任, l 還要幾站, s 代打, why}}；S.gone＝{季中離隊的人:車隊}；S.tp＝各隊積分（換人後仍屬於車隊）
// S.pend＝等玩家決定 {t:'inj'受傷|'brk'決裂|'rep'找替補, i, n, l, why}
const seatI=(S,n)=>{const i=S.gd.indexOf(n);return i>=0?i:S.aw&&S.aw[n]?S.aw[n].i:-1},trOf=(S,n)=>S.aw&&S.aw[n]?S.aw[n].tr:S.tr[S.gd.indexOf(n)],
trAdd=(S,n,v)=>{if(S.aw&&S.aw[n])S.aw[n].tr=clamp(S.aw[n].tr+v,0,100);else{const i=S.gd.indexOf(n);if(i>=0)S.tr[i]=clamp(S.tr[i]+v,0,100)}};
const seatT=i=>TEAM0[i>>1].id,seatBusy=(S,i)=>!!S.aw&&Object.entries(S.aw).some(([n,a])=>a.i===i||n===S.gd[i])||!!S.pend&&S.pend.i===i;
const WHYC=['撞車後手腕骨折','撞車後腦震盪，隊醫不放行','撞車後肋骨裂了'],WHYO=['在家騎車摔斷鎖骨','食物中毒，連水都喝不下','重感冒加上耳朵發炎，不能搭飛機','闌尾炎，剛開完刀'],injLen=()=>{const z=rnd();return z<.35?1:z<.6?2:z<.8?3:z<.92?4:5};
function putSeat(S,i,n,tr){if(!S.tp)S.tp=TEAM0.map((t,k)=>[0,1].reduce((a,j)=>a+((S.d&&S.d[S.gd[k*2+j]]||{}).p||0),0));S.gd[i]=n;S.tr[i]=Math.round(tr);if(S.ev)S.ev.q=S.ev.q.filter(q=>q.a!==i);applyGrid(S)}
const nwPush=(S,t)=>S.mk.nw.unshift({y:S.y,r:S.r,t});
// 可以上場的人：自家儲備、自由身；大牛和小牛可以互相借人
function subPool(S,t,rep){const on=new Set([...S.gd,...Object.keys(S.aw||{})]),sis={dn:'xn',xn:'dn'}[t],L=[];
  for(const p of Object.values(S.pp)){if(p.n===S.pend?.n)continue;if(!on.has(p.n)){if(p.t===t&&p.ro==='r')L.push([p,'own',0]);else if(!p.ro)L.push([p,'free',Math.round((mkSal({...p,ro:'d'})/23*1.1+20)/10)*10]);else if(!rep&&sis&&p.t===sis&&p.ro==='r')L.push([p,'sis',30])}
    else if(!rep&&t==='dn'&&p.t==='xn'&&p.ro==='d'&&S.gd.includes(p.n)&&!seatBusy(S,S.gd.indexOf(p.n)))L.push([p,'lend',60])}
  return L.sort((a,b)=>avg(b[0])-avg(a[0]))}
function subMenu(S,t,rep){if(Object.values(S.pp).filter(p=>!p.ro).length<3)addRook(S.pp,S.y,3,68);const P=subPool(S,t,rep),g=k=>P.filter(x=>x[1]===k),L=[...g('own').slice(0,2),...g('lend').slice(0,1),...g('sis').slice(0,1),...g('free')];return L.slice(0,4)}
// i 席位的車手缺陣 l 站，由 s 代打
function startOut(S,i,l,why,s,kind){const n=S.gd[i];S.aw??={};S.aw[n]={i,tr:S.tr[i],l,why,s};if(kind==='lend'){const j=S.gd.indexOf(s),r=subPool(S,'xn').find(x=>x[0].n!==s&&(x[1]==='own'||x[1]==='free'));if(r){S.aw[s]={i:j,tr:S.tr[j],l,why:'借給大牛',s:r[0].n};putSeat(S,j,r[0].n,60)}}putSeat(S,i,s,S.pp[s].t===seatT(i)?66:60);nwPush(S,`${n}${why}，${s}代打 ${l} 站`)}
function backIn(S,n){const a=S.aw[n];delete S.aw[n];if(!S.pp[n])return;putSeat(S,a.i,n,a.tr);return a}
function subTick(S,all){for(const n of Object.keys(S.aw||{})){const a=S.aw[n];if(!all&&--a.l>0)continue;const mine=seatT(a.i)===S.team;backIn(S,n);if(a.why!=='借給大牛'){const w=a.why.includes('處罰分')?'禁賽期滿歸隊':'傷癒歸隊';nwPush(S,n+w);if(mine)S.co.news.push({e:'💪',ok:1,t:`${n}${w}，${a.s}功成身退`})}}}
// 季中離隊：積分留給車隊，人變成自由身
function leaveNow(S,i){const n=S.gd[i],p=S.pp[n],t=seatT(i);(S.gone??={})[n]=t;p.hx=[...(p.hx||[]),t];p.t='';p.ro='';if(p.nt===t){delete p.nt;delete p.ny;delete p.nsal;delete p.nro}delete p.out;if(t===S.team){if(p.ag!=null)S.mk.ag[p.ag]=clamp(S.mk.ag[p.ag]-12,0,100);for(const c of S.mk.cs)if(c.n===n&&c.st<9)c.st=9}return n}
function fillSeat(S,i,p,tr){if(!p.t&&seatT(i)===S.team)p.fa=S.team;p.t=seatT(i);p.ro='d';p.y=Math.max(S.y,p.nt?0:p.y||0);p.sal=mkSal(p);delete p.sub;putSeat(S,i,p.n,tr)}
// ---- 處罰分 ---- S.pt＝{車手:[[發生時間 年*100+站, 點數, 原因]]}；12 個月內滿 12 點禁賽一站，禁完清掉
const PTMAX=12,ptOf=(S,n)=>((S.pt||{})[n]||[]).filter(x=>x[0]>S.y*100+S.r-100).reduce((a,x)=>a+x[1],0),ptAdd=(S,n,p,why)=>{((S.pt??={})[n]??=[]).push([S.y*100+S.r,p,why]);S.pt[n]=S.pt[n].filter(x=>x[0]>S.y*100+S.r-100)};
const PWHY={1:['黃旗區沒有減速','擋到後車的飛馳圈','防守時變換路線兩次','慢車沒有讓開'],2:['把對手擠出賽道','撞上前車尾部','安全車期間違規超車'],3:['造成對手退賽的碰撞','雙黃旗下超車']};
// 賽後裁判室：超車越多、越不穩定的車手風險越高；點數多的人會自己收斂
function stewards(S,R){const out=[],ps={};for(const e of R.events)if(e.type==='pass')ps[e.c]=(ps[e.c]||0)+1;
  for(const c of R.cars){const d=DRIVERS[c.i],n=d.name,has=ptOf(S,n),k=Math.max(.25,1+(82-d.st)*.045)*(has>=8?.45:has>=5?.8:1);let p=0;if(c.out&&c.why==='撞車'&&rnd()<.24*k)p=rnd()<.35?3:2;else if(rnd()<Math.min(.13,(ps[c.i]||0)*.0065+.012)*k)p=rnd()<.55?1:rnd()<.85?2:3;if(!p)continue;
    const why=pick(PWHY[p]),g=p>1&&rnd()<.6?p===3?5:3:0;ptAdd(S,n,p,why);out.push({i:c.i,n,p,why,g})}return out}
// 滿 12 點：其他車隊自動找代打，自己的車隊讓玩家選
function banCheck(S){for(let i=0;i<22;i++){const n=S.gd[i];if(ptOf(S,n)<PTMAX||seatBusy(S,i))continue;const why='累積滿 12 點處罰分';(S.bn??=[]).push(n);if(seatT(i)===S.team){if(!S.pend){S.pend={t:'inj',ban:1,i,n,l:1,why};S.pt[n]=[]}continue}
    const b=subPool(S,seatT(i)).find(x=>x[1]==='own')||subPool(S,seatT(i)).find(x=>x[1]==='free');if(!b)continue;S.pt[n]=[];startOut(S,i,1,why,b[0].n,b[1]);S.co.news.push({e:'⛔',ok:1,t:`${n}累積滿 12 點處罰分，下一站禁賽，${b[0].n}代打`})}}
// 裁判找上自己的車手：0 接受 1 申訴 2 讓車手自己說明
function steDo(S,o){const P=S.pend,{n,p}=P,L=S.pt[n]||[],k=L.findLastIndex(x=>x[1]===p),i=S.gd.indexOf(n),gp=v=>{if(v)S.ev.fx.push({k:'g',i,v,n:1})};S.pend=null;const tag=(q,g)=>[[`⚖️ 處罰分 +${q}，累計 ${ptOf(S,n)} / 12`,-1],...(g?[[`下一場正賽退 ${g} 位`,-1]]:[])];let R;
  if(o===0){gp(P.g);S.mt.B=clamp(S.mt.B+1,0,100);R=['你簽了名，走出裁判室。整件事只花了七分鐘。',tag(p,P.g)]}
  else if(o===1){S.mt.$-=30;S.co.led.ev=(S.co.led.ev||0)-30;const z=rnd();trAdd(S,n,3);if(z<.4){if(k>=0)L.splice(k,1);R=['新的車載畫面說服了裁判，處分全部撤銷。',[['處分撤銷',1],[`${n}信任 +3`,1],['💰 −30 萬',-1]]]}else if(z<.85){gp(P.g);R=['裁判看完新證據，認為原判沒有問題。',[...tag(p,P.g),[`${n}信任 +3`,1],['💰 −30 萬',-1]]]}else{if(k>=0)L[k][1]++;gp(P.g);R=['新畫面拍得更清楚，也更不利。裁判加了 1 點。',[...tag(p+1,P.g),[`${n}信任 +3`,1],['💰 −30 萬',-1]]]}}
  else{const ok=rnd()*100<(S.pp[n]?.st||75)-40;if(ok){if(k>=0&&--L[k][1]<=0)L.splice(k,1);R=[`${n}講得很清楚，也先道了歉。裁判把點數減了 1 點，也不用退位。`,[...(p>1?tag(p-1,0):[['處罰分撤銷',1]]),[`${n}信任 +1`,1]]];trAdd(S,n,1)}else{gp(P.g);R=[`${n}說：「那他為什麼不讓開？」裁判寫字的速度變快了。`,[...tag(p,P.g),['📣 車迷 +2',1]]];S.mt.F=clamp(S.mt.F+2,0,100)}}
  banCheck(S);return R}
// 每站正賽結束後：倒數、受傷、決裂。crash＝撞車退賽的席位
function subRound(S,crash,cars,N){const left=N-S.r;subTick(S,left<=0);if(left<=0){S.pend=null;return}
  for(let i=0;i<22;i++){if(seatBusy(S,i))continue;const cr=crash.includes(i);if(rnd()>=(cr?.07:.0013))continue;const l=Math.min(left,injLen()),why=pick(cr?WHYC:WHYO),t=seatT(i),n=S.gd[i];
    if(t===S.team){if(!S.pend)S.pend={t:'inj',i,n,l,why};continue}
    const P=subPool(S,t).filter(x=>x[1]!=='lend'||S.team!=='xn'),b=P.find(x=>x[1]==='lend'&&rnd()<.5)||P.find(x=>x[1]==='own')||P.find(x=>x[1]==='free');if(!b)continue;const star=avg(S.pp[n])>=86;startOut(S,i,l,why,b[0].n,b[1]);if(star)S.co.news.push({e:'🏥',ok:0,t:`${idT(t).name}的${n}${why}，${b[0].n}代打 ${l} 站`})}
  // 其他車隊偶爾也會季中換人
  if(S.r>=6)for(const t of TEAM0){if(t.id===S.team||rnd()>=.005||Object.values(S.gone||{}).includes(t.id))continue;const k=TEAM0.indexOf(t)*2,i=avg(S.pp[S.gd[k]])<avg(S.pp[S.gd[k+1]])?k:k+1;if(seatBusy(S,i)||avg(S.pp[S.gd[i]])>=84||S.pp[S.gd[i]].nt===t.id)continue;const b=subPool(S,t.id,1).find(x=>x[1]==='own')||subPool(S,t.id,1).find(x=>x[1]==='free');if(!b)continue;const n=leaveNow(S,i);fillSeat(S,i,b[0],62);nwPush(S,`${t.name}和${n}提前分手，${b[0].n}頂上`);S.co.news.push({e:'💥',ok:1,t:`${t.name}和${n}提前分手，${b[0].n}頂上`})}
  banCheck(S);
  // 自家車手信任跌到谷底
  S.wr??={};for(const c of cars){const i=c.i,n=S.gd[i];if(seatBusy(S,i)||S.pend)continue;if(S.tr[i]>=25)delete S.wr[n];else if(S.tr[i]<15){if(!S.wr[n]){S.wr[n]=1;S.co.news.push({e:'🧨',ok:0,t:`${n}不接你的電話了。信任再不拉回 15，他可能季中就走`})}else if(c.trust<c.trust0||rnd()<.35)S.pend={t:'brk',i,n}}}}
// 決裂的三種處理：0 和談、1 協議分手、2 照合約走
const brkFee=(S,n)=>{const p=S.pp[n],N=23;return Math.max(100,Math.round(p.sal*(Math.max(0,N-S.r)/N+Math.max(0,p.y-S.y)*.5)*.5/10)*10)};
function brkDo(S,o){const P=S.pend,{i,n}=P,j=i^1,L=S.co.led,m=S.gd[j],cut=v=>{S.mt.$-=v;L.ev=(L.ev||0)-v};S.wx??={};
  if(o===0){cut(150);S.tr[i]=35;S.tr[j]=clamp(S.tr[j]-6,0,100);S.wx[n]=1;delete S.wr[n];S.pend=null;return[`你飛到他家，談了四個小時。${n}願意再試一次，只有這一次。`,[[`${n}信任回到 35`,1],[`${m}信任 −6`,-1],['💰 −150 萬',-1]]]}
  if(o===1){const f=brkFee(S,n);cut(f);S.mt.M=clamp(S.mt.M+2,0,100);leaveNow(S,i);nwPush(S,`${n}和${idT(S.team).name}協議分手`);S.pend={t:'rep',i,n};return[`聲明只有兩行字：「感謝彼此，祝一切順利。」${n}當天就清空了休息室。`,[[`💰 −${f} 萬`,-1],['🔧 士氣 +2',1]]]}
  if(rnd()<.5){S.tr[i]=12;S.mt.F=clamp(S.mt.F-2,0,100);delete S.wr[n];S.pend=null;return[`${n}照常出現在車庫，戴著耳機，一句話也沒說。`,[['📣 車迷 −2',-1]]]}
  S.mt.F=clamp(S.mt.F-5,0,100);S.mt.B=clamp(S.mt.B-5,0,100);leaveNow(S,i);nwPush(S,`${n}在社群上宣布離開${idT(S.team).name}`);S.pend={t:'rep',i,n};return[`${n}半夜發了一張空車庫的照片，寫著：「到此為止。」記者比你先知道。`,[['📣 車迷 −5',-1],['🏛️ 董事會 −5',-1]]]}
function pickSub(S,x){const P=S.pend,[p,k,c]=x;S.pend=null;if(P.t==='rep'){fillSeat(S,P.i,p,62);nwPush(S,`${p.n}接下${P.n}的席位`);return`${p.n}簽字的時候手有點抖。下一站開始，這台車是他的了。`}
  if(c){S.mt.$-=c*P.l;S.co.led.ev=(S.co.led.ev||0)-c*P.l}startOut(S,P.i,P.l,P.why,p.n,k);return k==='own'?`${p.n}已經在模擬器裡等這通電話等了很久。`:k==='lend'?`${p.n}換上你們的賽車服，拉鍊有點緊。小牛那邊改由儲備上場。`:`${p.n}連夜搭飛機過來，座椅趕在凌晨三點做好。`}
