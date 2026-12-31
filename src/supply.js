// ===== 引擎供應、合約與自研（規則，不碰畫面）=====
// S.ec＝{隊:{n 引擎, y 合約到哪一季, fee 每季費用（簽約時鎖定）, yrs 合作滿幾季, loy 忠誠值, since 從哪一季開始用, own 自家製造, lock 不能換, nx 明年已簽 {n,y,fee}, bad 連續墊底}}
// S.eb＝玩家的自研計畫 {y0 開始, pr 進度 0-100, q 品質, fy 今年投入過, go 明年換上}；S.ea＝AI 的自研 {t, y}
const LOY0={jx:80,wl:75,mg:65,fl:20,rw:10},YRS0={jx:5,wl:5,mg:5},capE=y=>y>=2030?2:4,maker=n=>TEAM0.find(t=>t.name===n),BIG3=['sm','ym','dn'];
function ecInit(S){const y=S.y,ec={};for(const t of TEAM0){const own=t.name===t.engine,x=ec[t.id]={n:t.engine,since:2025,yrs:YRS0[t.id]||0,loy:LOY0[t.id]??60,y:2029,fee:engFee(t.id),bad:0};if(own)x.own=1;else if(t.id==='xn'){x.lock=1;x.loy=100;x.y=2099}else x.y=Math.min(2029,Math.max(y,2026+(t.id==='fy'?3:t.id==='fl'||t.id==='rw'?2+Math.floor(rnd()*2):Math.floor(rnd()*3))))}S.ec=ec}
// 舊存檔：補上合約；原廠多出來的客戶收入先從營運費扣掉，不影響預算
function ecFix(S){if(S.ec)return 0;ecInit(S);if(S.co)S.co.ops+=sellOf(S);return 1}
const usersOf=(S,n)=>TEAM0.filter(t=>S.ec[t.id].n===n).map(t=>t.id);
// 明年已經佔住的名額：原廠、合約還沒到期的、已經簽好明年的
const heldNext=(S,n,me)=>TEAM0.filter(t=>{const c=S.ec[t.id];if(t.id===me)return false;return c.nx?c.nx.n===n:c.n===n&&(c.own||c.lock||c.y>S.y)}).length,roomNext=(S,n,me)=>capE(S.y+1)-heldNext(S,n,me);
// 陣營戰績係數：最佳車隊 60%，全陣營平均 40%
const CO5=[1.4,1.2,1,.85,.7];function campRk(S){const rk=S.rkN||LAST0,v=n=>{const U=usersOf(S,n).map(t=>rk[t]||11);return U.length?Math.min(...U)*.6+U.reduce((a,x)=>a+x,0)/U.length*.4:12};return Object.keys(S.en).sort((a,b)=>v(a)-v(b))}
function quote(S,n,t){const c=S.ec[t],same=c.n===n,k=S.y===2026&&S.r<12?1:CO5[Math.min(4,campRk(S).indexOf(n))],rk=S.rkN||LAST0,m=maker(n),riv=m&&!same&&(rk[t]||11)<=3&&(rk[m.id]||11)<=4;return Math.round(2000*k*(same?1-Math.min(.15,c.yrs*.03):1)*(riv?1.2:1)*(same&&c.loy<35?1.15:1)/10)*10}
// 供應商願不願意：回傳 '' 代表可以，否則是原因
function sellNo(S,n,t){const c=S.ec[t],m=maker(n);if(c.lock)return'和大牛綁定，不能換';if(m&&m.id===t)return'';if(roomNext(S,n,t)<1)return'明年的名額滿了';if(c.n===n&&c.loy<20)return'對方不想續約';if(n==='大牛'&&S.y+1<2030&&t!=='xn'&&heldNext(S,n,t)>=3)return'大牛只留給自己人';return''}
const lastY=(S,k)=>S.y+1<2030?Math.min(2029,S.y+k):S.y+k,breakFee=(S,t)=>{const c=S.ec[t];return c.own||c.y<=S.y?0:Math.round(c.fee*(Math.min(c.y,2040)-S.y)*.5/10)*10};
function enSign(S,n,k){const t=S.team,c=S.ec[t],b=breakFee(S,t);if(sellNo(S,n,t)||S.mt.$<b||c.n===n&&c.y>S.y)return false;if(b){S.mt.$-=b;S.co.led.eng=(S.co.led.eng||0)-b}if(c.n===n)c.loy=clamp(c.loy+5,0,100);c.nx={n,y:lastY(S,k),fee:quote(S,n,t)};S.mk.nw.unshift({y:S.y,r:S.r,t:c.n===n?`${idT(t).name}和${n}引擎續約到 ${c.nx.y}`:`${idT(t).name}明年改用${n}引擎`});return true}
// AI 客戶選引擎：看圈速、價格和感情
function aiEng(S,t){const c=S.ec[t],N=Object.keys(S.en).filter(n=>!sellNo(S,n,t));if(!N.length)return null;const v=n=>-ENGINES[n].t*9-(100-ENGINES[n].rel)*.035-quote(S,n,t)/900+(n===c.n?c.loy*.035:0)+gauss()*.6;return N.map(n=>[n,v(n)]).sort((a,b)=>b[1]-a[1])[0][0]}
function supRound(S){if(S.r<12)return;for(const T of TEAM0){const t=T.id,c=S.ec[t];if(t===S.team||c.own||c.lock||c.nx||c.y>S.y||rnd()>=.16)continue;const n=aiEng(S,t);if(!n)continue;c.nx={n,y:lastY(S,1+Math.floor(rnd()*3)),fee:quote(S,n,t)};S.mk.nw.unshift({y:S.y,r:S.r,t:n===c.n?`${T.name}和${n}引擎續約`:`${T.name}明年改用${n}引擎`});if(n!==c.n)S.co.news.push({e:'⚙️',ok:1,t:`${T.name}明年改用${n}引擎`})}
  const me=S.ec[S.team];if(S.r===12&&!me.own&&!me.lock&&!me.nx&&me.y<=S.y)S.co.news.push({e:'⚙️',ok:0,t:'引擎合約今年到期。其他車隊開始搶明年的名額了'})}
// ---- 自研 ----
const EBF=[['基本',600,28,5],['積極',1200,42,9],['全力',2000,58,14]],ebCost=S=>S.team==='fl'?1100:S.team==='jx'?1050:1500,ebK=S=>S.team==='fl'?.75:1;
function ebNo(S){const t=S.team,c=S.ec[t];if(c.own)return'你們已經自己造引擎';if(c.lock)return'小牛和大牛共用引擎，不能自研';if(t==='rw')return'母廠的計畫已經在進行，2030 年推出';if(S.eb)return'計畫已經開始';if(Object.keys(S.en).length>=7)return'製造商已經滿 7 家';if(t==='jx'&&(S.mt.B<55||S.mt.F<50))return'要董事會 55、車迷 50 以上，橢圓車廠才肯出資';if(S.mt.$<ebCost(S))return'資金不足';return''}
function ebStart(S){if(ebNo(S))return false;const c=ebCost(S),e=S.ec[S.team];S.mt.$-=c;S.co.led.engd=(S.co.led.engd||0)-c;S.eb={y0:S.y,pr:10,q:0,fy:0,go:0};e.loy=clamp(e.loy-(S.team==='mg'?40:15),0,100);S.co.news.push({e:'🏗️',ok:1,t:`${idT(S.team).name}宣布自己造引擎。${e.n}的態度冷了下來`});return true}
function ebFund(S,i){const f=EBF[i],c=Math.round(f[1]*ebK(S)/10)*10;if(!S.eb||S.eb.fy===S.y||S.eb.pr>=100||S.mt.$<c)return false;S.mt.$-=c;S.co.led.engd=(S.co.led.engd||0)-c;S.eb.fy=S.y;S.eb.pr=Math.min(100,Math.round(S.eb.pr+f[2]*(.88+rnd()*.24)));S.eb.q+=f[3]*(.85+rnd()*.3);if(S.eb.pr>=100)S.co.news.push({e:'🔥',ok:1,t:'自家引擎第一次在測試台上跑完全程！'});return true}
const ebReady=S=>S.eb&&S.eb.pr>=100&&S.y>S.eb.y0,ebEst=S=>{const q=S.eb?S.eb.q:0;return[77+q*.36,75+q*.33+(S.team==='wl'?4:0),62+q*.5]};
// 新引擎進入世界。數值以四環開局為基準
function enBorn(S,t,q,bonus=0){const n=idT(t).name,k=Object.keys(S.en).find(n=>ENG0[n]),dp=S.en[k].p0-ENG0[k].p,de=S.en[k].e0-ENG0[k].e;S.en[n]={p:77+q*.36+dp+gauss()*1.5,e:75+q*.33+bonus+de+gauss()*1.5,p0:83+dp,e0:80+de,pot:Math.round(66+rnd()*22),rel:clamp(62+q*.5+gauss()*3,52,84),g:0,gx:0,rl:0,up:[]};const c=S.ec[t];Object.assign(c,{n,own:1,built:1,y:2099,fee:2600,since:S.y,yrs:0,loy:100,bad:0});delete c.nx;return n}
// ---- 換季 ---- 回傳新聞
function supplyNext(S,old,rk,left){const nw=[],E=S.ec=old.ec,y=S.y,me=S.team;S.en=old.en;S.eb=left?null:old.eb;S.ea=old.ea||null;const go=(t,n,yy,fee)=>{const c=E[t],same=c.n===n;if(!same){c.yrs=0;c.loy=t==='fl'?25:30;c.since=y}c.n=n;c.y=yy;c.fee=fee;delete c.own;delete c.nx};
  for(const T of TEAM0){const c=E[T.id];if(!c.own&&!c.lock){c.yrs++;c.loy=clamp(c.loy+(rk[T.id]<=6?5:3)-(maker(c.n)&&rk[T.id]<rk[maker(c.n).id]?2:0),0,100)}c.bad=rk[T.id]>=10?c.bad+1:0}
  // 自家引擎上場
  if(S.eb&&S.eb.go){if(rnd()<.15&&!S.eb.late){S.eb.late=1;S.eb.go=0;S.eb.pr=92;nw.push({e:'🏗️',ok:0,t:'自家引擎沒有通過耐久測試，要再延一季'})}else{const u=E[me].n,bf=E[me].y>=y?Math.round(E[me].fee*(E[me].y-y+1)*.5/10)*10:0;if(bf&&old.mt)old.mt.$-=bf;const n=enBorn(S,me,S.eb.q,me==='wl'?4:0);S.eb=null;nw.push({e:'🔥',ok:1,t:`${n}引擎正式上場。你們不再是${u}的客戶`})}}
  if(y>=2030&&!E.rw.own){enBorn(S,'rw',me==='rw'&&S.dl&&S.dl.id==='rw'?Math.round(8+S.dl.m*.28):15);nw.push({e:'🔥',ok:1,t:'仁王盾推出自製引擎，成為新的製造商'})}
  if(S.ea&&S.ea.y<=y&&S.ea.t!==me&&!E[S.ea.t].own&&Object.keys(S.en).length<7){const n=enBorn(S,S.ea.t,13+rnd()*8);nw.push({e:'🔥',ok:1,t:`${n}不再買引擎，今年開始自己造`});S.ea=null}else if(S.ea&&(S.ea.t===me||S.ea.y<=y))S.ea=null;
  if(!S.ea&&!S.eb&&y>=2028&&rnd()<.07){const L=['mg','fl','wl'].filter(t=>t!==me&&!E[t].own);if(L.length){const t=pick(L);S.ea={t,y:y+2+Math.floor(rnd()*2)};nw.push({e:'🏗️',ok:1,t:`${idT(t).name}宣布要自己造引擎，預計 ${S.ea.y} 年上場`})}}
  // 連續墊底的製造商可能放棄
  for(const T of TEAM0){const c=E[T.id],n=c.n;if(!c.own||T.id===me||BIG3.includes(T.id)||c.bad<2||rnd()>=.3||Object.keys(S.en).length<=5)continue;delete c.own;delete c.built;c.y=y-1;c.loy=30;delete S.en[n];for(const U of TEAM0)if(U.id!==T.id&&E[U.id].n===n){E[U.id].y=y-1;if(E[U.id].nx&&E[U.id].nx.n===n)delete E[U.id].nx}for(const U of TEAM0)if(E[U.id].nx&&E[U.id].nx.n===n){delete E[U.id].nx;E[U.id].y=y-1}nw.push({e:'🏳️',ok:1,t:`${T.name}放棄自己造引擎，改當客戶`})}
  // 簽好的先生效，再處理到期的。名額不夠時，FIA 指派給客戶最少的一家
  const cnt=n=>TEAM0.filter(t=>E[t.id].n===n&&(E[t.id].own||E[t.id].y>=y)).length,ord=[...TEAM0].sort((a,b)=>(b.id===me)-(a.id===me)||rk[a.id]-rk[b.id]);applyEn(S);
  for(const T of ord){const c=E[T.id],x=c.nx;if(!x)continue;if(!S.en[x.n]){delete c.nx;continue}if(c.n!==x.n)nw.push({e:'⚙️',ok:1,t:`${T.name}換上${x.n}引擎`});go(T.id,x.n,x.y,x.fee)}
  const S1={...S,y:y-1,r:23,rkN:rk};for(const T of ord){const c=E[T.id];if(c.own||c.lock||c.y>=y&&S.en[c.n])continue;const can=Object.keys(S.en).filter(n=>cnt(n)<capE(y)),keep=S.en[c.n]&&can.includes(c.n)&&c.loy>=20;let n;if(T.id===me)n=keep?c.n:null;else n=can.filter(n=>!sellNo(S1,n,T.id)).map(n=>[n,-ENGINES[n].t*9-quote(S1,n,T.id)/900+(n===c.n?c.loy*.035:0)]).sort((a,b)=>b[1]-a[1])[0]?.[0];
    if(!n)n=(can.length?can:Object.keys(S.en)).sort((a,b)=>cnt(a)-cnt(b)||ENGINES[b].t-ENGINES[a].t)[0];const f=S.en[n]&&c.n===n?quote(S1,n,T.id):quote(S1,n,T.id);if(T.id===me)nw.push(n===c.n?{e:'⚙️',ok:1,t:`副領隊和${n}引擎續約一季，每季 ${f.toLocaleString()} 萬`}:{e:'⚙️',ok:0,t:`沒有簽到引擎，FIA 指派${n}供應你們一季`});else if(n!==c.n)nw.push({e:'⚙️',ok:1,t:`${T.name}換上${n}引擎`});go(T.id,n,T.id===me?y:Math.min(y<2030?2029:2099,y+Math.floor(rnd()*3)),f)}
  if(y===2030)for(const T of TEAM0)if(!E[T.id].own)E[T.id].since=2030;
  return nw}
