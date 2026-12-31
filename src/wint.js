// ===== 季前準備（純規則）：冬季頭條、新車發表、季前測試、戰力評估 =====
// S.ps＝{L 要看的頁, i 看到第幾頁, hd 頭條資料, de 開季宣言, te 測試重點與結果, n 媒體預測的車隊順序, o 去年排名, en 引擎榜, eo 去年引擎榜}
const WTF=[['⏱️','衝單圈','換上最軟的輪胎，看看極限在哪裡。','q'],['🛞','跑長距離','一次跑滿一場正賽，慢慢收集數據。','l'],['🔩','測可靠度','能跑多久就跑多久，看哪個零件先投降。','r']];
const WDE=[['🏆','放話爭冠','「今年我們是來贏的。」','車迷和士氣上升，老闆期望提高一名'],['📋','穩紮穩打','「我們會一站一站來。」','沒有加成，也沒有額外壓力'],['🤫','壓低期待','「今年是學習的一年。」','老闆期望降低一名，車迷會有點失望']];
// 有實績的車手去中後段車隊，頭條會說明原因
const WHY={wish:'他小時候的房間裡，貼的就是這支車隊的海報。這次他沒有問薪水。',nat:'代表自己國家的車隊出賽，他說這件事不能只用名次來算。',age:'他說想在最後幾季，做一件比名次更有意思的事。',up:'他看過他們的數據，說這支車隊再兩年就會嚇到所有人。',seat:'前段車隊沒有空位了。他不想坐在家裡看轉播。',odd:'沒有人看得懂這筆轉會，連他的隊友都是看新聞才知道的。'};
// 換季前先記下去年的樣子
function winSnap(old){const gd=[...old.gd];for(const n in old.aw||{}){const i=gd.indexOf(old.aw[n].s);if(i>=0&&!gd.includes(n))gd[i]=n}applyEn(old);
  return{gd,av:Object.fromEntries(gd.map(n=>[n,old.pp[n]?Math.round(avg(old.pp[n])):70])),ec:Object.fromEntries(TEAM0.map(t=>[t.id,old.ec[t.id].n])),eo:winEng(old),mk:Object.keys(old.en)}}
const winEng=S=>Object.keys(S.en).sort((a,b)=>ENGINES[a].t-ENGINES[b].t);
// 整體實力：賽車加上兩位車手，數字越小越快
function winPow(S){applyW(S);applyEn(S);return Object.fromEntries(TEAMS.map((t,i)=>{const e=ENGINES[t.engine],car=((91-t.aero)*TRACKS.gb.w[0]*RG[0]+(94-t.chassis)*TRACKS.gb.w[1]*RG[1]+e.t*TRACKS.gb.w[2]*RG[2]+(t.eo||0))*BAL+(ADJ[t.id]||0),dr=[0,1].reduce((a,k)=>{const p=S.pp[S.gd[i*2+k]];return a+(p?(97-p.r)*.028-(p.era||0)*.07:.5)},0)/2;return[t.id,car+dr]}))}
// 媒體預測：看得準不準，取決於測試時收集了什麼
function winRank(S,sd){const v=winPow(S);for(const k in v)v[k]+=gauss()*sd;if(S.ps.o){const K=Object.keys(v).filter(k=>k!==S.team);v[pick(K)]+=sd*2.6;v[pick(K)]-=sd*2.6} /* 有人藏實力，有人演過頭 */S.ps.n=Object.keys(v).sort((a,b)=>v[a]-v[b]);S.ps.en=winEng(S)}
// 開新的一季時呼叫。A＝去年的快照，rk＝去年排名；第一季沒有這兩個，只看戰力評估
function winNew(S,A,rk,moved,nw){
  if(!A){S.ps={L:['rk'],i:0};winRank(S,.05);return}
  const P=S.pp,at=n=>TEAM0[A.gd.indexOf(n)>>1].id,nt=n=>TEAM0[S.gd.indexOf(n)>>1].id,now=new Set(S.gd),H=[],mv=[],rt=[],out=[],inn=[];
  for(const n of A.gd){if(!P[n])rt.push([n,at(n),A.av[n]]);else if(!now.has(n))out.push([n,at(n),A.av[n]]);else if(at(n)!==nt(n))mv.push([n,at(n),nt(n),A.av[n]])}
  for(const n of S.gd)if(!A.gd.includes(n))inn.push([n,nt(n),P[n].age]);
  mv.sort((a,b)=>b[3]-a[3]);const ec=TEAM0.filter(t=>S.ec[t.id].n!==A.ec[t.id]).map(t=>[t.id,A.ec[t.id],S.ec[t.id].n,S.ec[t.id].own?1:0]);
  // 每則候選頭條有一個份量，最大的上封面
  const me=S.team,T=id=>idT(id).name,ch=TEAM0.find(t=>rk[t.id]===1).id,add=(w,k,t,h,s,n)=>H.push({w,k,t,h,s,n});
  if(moved)add(95,'me',me,`${T(me)}換了新領隊`,`沒錯，就是你。員工正在打聽你喜歡喝什麼咖啡。`);
  if(S.rt&&S.rt.big)add(92,'rg',S.rt.n[0],RGB[S.rt.id][0],`規則大改，11 支車隊全部從白紙開始畫。去年的冠軍，今年也只是其中一隊。`);
  for(const[n,t,a]of rt)add(a>=88?90+(a-88)*.3:58,'rt',t,`${n}退休`,a>=88?`一個時代結束了。最後一次走出${T(t)}的車庫時，全場起立。`:`他把安全帽放進箱子，說以後星期天終於可以睡晚一點。`,n);
  for(const[n,f,t,a]of mv)add(52+(a-80)*2.2+(t===me||f===me?6:0),'mv',t,`${n}加盟${T(t)}`,WHY[(S.mk.why||{})[n+'|'+t]]||(a>=90?`整個冬天最大的轉會。${T(f)}的車庫裡，還留著他的水壺。`:`他離開${T(f)}，說想找一個新的開始。`),n);
  for(const[t,a,b,o]of ec)add(o?74:46,'ec',t,o?`${T(t)}自己造引擎`:`${T(t)}換上${b}引擎`,o?`他們不想再看別人的臉色。圍場裡多了一家引擎製造商。`:`合作多年的${a}成為過去，工程師整個冬天都在改管線。`);
  add(40,'ch',ch,`${T(ch)}準備衛冕`,`其他十隊整個冬天只在討論一件事：怎麼把他們拉下來。`);
  H.sort((a,b)=>b.w-a.w);const c=S.chg;if(S.mk)delete S.mk.why;
  S.ps={L:['hd','ca','te','rk'],i:0,o:TEAM0.map(t=>t.id).sort((a,b)=>rk[a]-rk[b]),eo:A.eo,hd:{c:H[0],b:H.slice(1).filter(h=>h.w>45&&h.n!==H[0].n).slice(0,2).map(h=>h.h),mv,rt,out,inn,ec,nw:nw.slice(0,24)}}}
function winDe(S,i){const p=S.ps,sg=(k,v)=>{const o=S.mt[k];S.mt[k]=clamp(o+v,0,100);return S.mt[k]-o},o=[];if(p.de!=null)return p.do;p.de=i;S.x0=S.exp;
  if(i===0){S.exp=Math.max(1,S.exp-1);o.push(['📣 車迷',sg('F',7)],['🔧 士氣',sg('M',6)])}else if(i===2){S.exp=Math.min(11,S.exp+1);o.push(['📣 車迷',sg('F',-6)])}
  return p.do=o}
// 測試結果：g 1 順利、0 普通、-1 出狀況；名次是衝單圈的速度，看看就好
function winTe(S,i){const p=S.ps;if(p.te)return p.te;const z=rnd(),bad=.2-(S.mt.M-50)*.002,g=z<bad?-1:z<bad+.3?1:0,E=[['c',30,2],['c',15,5],['r',12,6]][i],v=Math.round(E[1]*(g>0?1.5:g<0?.4:1)/(E[0]==='c'?5:2))*(E[0]==='c'?5:2);
  S.ev.fx.push({k:E[0],v,n:E[2],t:''});const L=[[118,96,131],[152,168,171],[139,174,186]][i].map((x,d)=>Math.round((x+(rnd()-.5)*22)*(g<0&&d===1?.35:1)));winRank(S,[.17,.1,.25][i]);
  const v0=winPow(S),q=Object.keys(v0).map(k=>[k,v0[k]+gauss()*.22-(k===S.team&&i===0?.25:0)+(k===S.team&&i!==0?.18:0)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  return p.te={i,g,L,fx:S.ev.fx.at(-1),q:q.indexOf(S.team)+1,top:q[0]}}
// 季末對答案
const winMy=S=>S.ps&&S.ps.n?S.ps.n.indexOf(S.team)+1:0;
function winEnd(S,r){if(!S.ps||S.ps.de!==0||S.ps.ok!=null)return;const ok=r<=S.exp;S.ps.ok=ok?1:0;S.mt.B=clamp(S.mt.B+(ok?4:-8),0,100);S.mt.F=clamp(S.mt.F+(ok?4:-3),0,100)}
