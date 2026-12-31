// ===== 賽道熟練度、拿手賽道、前輩帶領、練習賽（規則，不碰畫面）=====
// 開局點數＝到 2025 年底為止，在那條賽道跑過的正賽次數，最多 10。資料整理自 F1DB（CC BY 4.0）
const EXP0={
'頭哥':'au10 my10 br10 im9 es10 at10 mc10 ca10 gb10 hk10 hu10 be10 it10 jp10 bh10 cn10 tr8 sg10 ae10 cota10 mx9 az8 pr3 pt1 nl5 qa4 sa5 us4 lv3',
'老漢':'au10 my10 bh10 es10 mc10 ca10 gb10 hu10 tr7 it10 be10 cn10 br10 hk7 sg10 jp10 ae10 cota10 at10 mx10 az9 pr4 pt2 im5 nl5 qa4 sa5 us4 lv3',
'豪肯伯':'bh10 au10 my7 cn10 es10 mc10 tr1 ca10 gb10 hk6 hu10 be10 it10 sg10 jp10 br10 ae10 cota10 at9 mx8 az7 pr2 sa4 us3 nl3 qa3 lv3 im2',
'國防部長':'au10 my7 cn10 tr3 es10 mc10 gb10 hu10 be10 it10 sg10 jp10 ae10 br10 bh10 ca10 hk5 cota10 at10 mx9 az8 pr4 pt2 im4 nl4 qa3 sa4 us3 lv2',
'單車哥':'au10 my5 cn8 bh10 es10 mc10 ca10 gb10 hu10 be10 it10 sg10 jp10 ae10 cota10 br10 at10 hk4 mx9 az8 pr4 pt2 im4 tr2 nl4 qa3 sa4 us3 lv2',
'卡肉':'au9 my3 cn7 bh10 es10 mc10 ca9 at10 gb10 hu10 be10 it10 sg9 jp9 cota10 mx10 br10 ae10 az9 hk3 pr4 pt2 im5 tr2 nl5 qa4 sa4 us4 lv3',
'潘子':'au9 my3 cn7 bh10 es10 mc10 ca9 at10 gb10 hu10 be10 it10 sg9 jp9 cota10 mx10 br10 ae10 az9 hk3 pr4 pt2 im5 tr2 nl5 qa4 sa5 us4 lv3',
'松鼠':'be9 it9 sg7 my2 jp7 cota8 mx8 br8 ae8 au6 cn4 bh9 es8 mc7 ca6 az7 at10 gb9 hu8 pr3 hk1 pt2 im5 tr2 nl5 qa4 sa5 us4 lv3',
'喬哥':'au2 cn2 bh4 az2 es3 mc2 ca1 pr2 at5 gb4 hk1 hu3 be3 it3 sg1 jp1 mx2 cota2 br2 ae3 pt2 im2 tr2 nl1 qa1 sa1',
'少爺':'au7 cn5 bh10 es9 mc8 ca7 az8 at10 gb10 hu9 be9 it9 sg7 my1 jp7 cota8 mx8 br8 ae9 pr4 hk2 pt2 im5 tr2 nl5 qa4 sa5 us4 lv3',
'瓦斯':'my1 jp7 mx8 br8 ae9 au6 bh9 cn4 az7 es8 mc7 ca6 pr4 at10 gb9 hk2 hu8 be8 it8 sg6 cota7 pt2 im5 tr2 nl5 qa4 sa5 us4 lv3',
'摩納哥王子':'au6 bh9 cn4 az7 es8 mc7 ca6 pr4 at10 gb9 hk2 hu8 be8 it8 sg6 jp6 cota7 mx7 br7 ae8 pt2 im5 tr2 nl5 qa4 sa5 us4 lv3',
'牛奶仔':'au5 bh8 cn3 az6 es7 mc6 ca5 pr3 at9 gb8 hk1 hu7 be7 it7 sg5 jp5 mx6 cota6 br6 ae7 pt2 im5 tr2 nl5 qa4 sa5 us4 lv3',
'阿邦':'au5 bh7 cn3 az5 es6 mc5 ca5 pr2 at7 gb7 hk1 hu6 be6 it5 sg5 jp5 mx5 cota5 br5 ae6 pt1 im4 tr1 sa4 us4 nl4 qa3 lv3',
'皇帝':'au5 bh8 cn3 az6 es7 mc6 ca5 pr3 at9 gb8 hk1 hu7 be7 it7 sg5 jp5 mx6 cota6 br6 ae7 pt2 im5 tr2 nl5 qa4 sa5 us4 lv3',
'十一郎':'bh5 im4 pt1 es5 mc5 az5 pr2 at6 gb5 hu5 be5 nl5 it5 tr1 cota5 mx5 br5 qa4 sa5 ae5 au4 us4 ca4 sg4 jp4 lv3 cn2',
'關羽':'bh3 sa3 au3 im2 us3 es3 mc3 az3 ca3 gb3 at3 pr1 hu3 be3 nl3 it3 sg3 jp3 cota3 mx3 br3 ae3 qa2 lv2 cn1',
'陳皮':'bh3 sa3 au3 az3 us3 mc3 es3 ca3 at3 gb3 hu3 be3 nl3 it3 sg3 jp3 qa3 cota3 mx3 br3 lv3 ae3 cn2 im2',
'超商':'nl2 it2 sg2 jp2 qa3 cota2 mx2 br2 lv2 ae2 au1 cn1 bh1 sa1 us1 im1 mc1 es1 ca1 at1 gb1 be1 hu1 az1',
'熊男':'sa2 az2 br2 au1 cn1 jp1 bh1 us1 im1 mc1 es1 ca1 at1 gb1 be1 hu1 nl1 it1 sg1 cota1 mx1 lv1 qa1 ae1',
'可樂瓶':'it2 az2 sg2 cota2 mx2 br2 lv2 qa2 ae2 im1 mc1 es1 ca1 at1 gb1 be1 hu1 nl1',
'機車二代':'ae1 au1 cn1 jp1 bh1 sa1 us1',
'太子':'au1 cn1 jp1 bh1 sa1 us1 im1 mc1 es1 ca1 at1 gb1 be1 hu1 nl1 it1 az1 sg1 cota1 mx1 br1 lv1 qa1 ae1',
'嘎比':'au1 cn1 jp1 bh1 sa1 us1 im1 mc1 es1 ca1 at1 gb1 be1 hu1 nl1 it1 az1 sg1 cota1 mx1 br1 lv1 qa1 ae1',
'哈甲':'au1 cn1 jp1 bh1 sa1 us1 im1 mc1 es1 ca1 at1 gb1 be1 hu1 nl1 it1 az1 sg1 cota1 mx1 br1 lv1 qa1 ae1',
'林北':''};
const FAV0={'老漢':'gb hu','潘子':'mx nl','摩納哥王子':'it az','頭哥':'my hk','牛奶仔':'sg at','陳皮':'hu qa','皇帝':'ca lv','卡肉':'sg mc','國防部長':'az sa','單車哥':'at','瓦斯':'it br','松鼠':'hu','豪肯伯':'gb br','少爺':'tr','哈甲':'nl','熊男':'mx','太子':'ca'};
const STP=[0,1,2.5,4.5,7,10],STREET=['mc','sg','az','sa','lv'],NSTAR=n=>STP.filter((v,i)=>i&&n>=v).length;
// p.k＝{賽道:點數}、p.kl＝{賽道:最後一次跑的年份}、p.fv＝[拿手賽道]
const skP=p=>{if(!p.k){p.k={};for(const x of(EXP0[p.n]||'').split(' ')){const m=x.match(/^([a-z]+)(\d+)$/);if(m)p.k[m[1]]=+m[2]}p.kl={};p.fv=(FAV0[p.n]||'').split(' ').filter(Boolean)}return p},
starOf=(p,t)=>NSTAR(skP(p).k[t]||0),isFav=(p,t)=>skP(p).fv.includes(t),addK=(p,t,v)=>{skP(p);p.k[t]=Math.round(clamp((p.k[t]||0)+v,0,10)*100)/100};
// 舊存檔：過了幾季，就當作每年都跑過當季賽曆
function skFix(S){let c=0;if(!S.pp)return 0;for(const p of Object.values(S.pp))if(!p.k){skP(p);c=1;if(S.y>2026&&p.ro==='d')for(const x of S.cal?parCal(S.cal):calOf(S.y))addK(p,x.k,Math.min(S.y-2026,Math.max(0,p.age-18)))}return c}
// ---- 前輩帶領 ---- 25 歲以下年輕、28 起成熟、35 起資深
const ageK=a=>a<=25?'y':a<=27?'m':a<=34?'a':'s',AGEN={y:'年輕車手',m:'車手',a:'成熟車手',s:'資深車手'},GROW={y:-.15,m:0,a:.3,s:.45},FAMI={y:-.15,m:0,a:.25,s:.5};
const REL0=JSON.stringify(REL);
function applyRel(S){const b=JSON.parse(REL0);for(const k in REL)delete REL[k];Object.assign(REL,b);if(S&&S.rl)for(const[a,c,v]of S.rl)for(const[x,y]of[[a,c],[c,a]]){const r=REL[x]??=[[],[],[],[]];r[1]=r[1].filter(n=>n!==y);if(v&&!r[0].includes(y))r[0]=[...r[0],y]}}
const relOf=(a,b)=>{const h=(x,y,k)=>REL[x]&&REL[x][k].includes(y);return h(a,b,1)||h(b,a,1)?0:h(a,b,0)||h(b,a,0)?1.3:1};
// 這位年輕車手的隊友能帶他多少。g 成長、f 熟悉賽道
function mentor(S,n){const p=S.pp[n],i=S.gd.indexOf(n);if(!p||i<0||p.age>25)return null;const m=S.pp[S.gd[i^1]];if(!m)return null;const k=ageK(m.age),r=k==='y'||k==='m'?1:relOf(n,m.n);return{m:m.n,k,r,g:GROW[k]*r,f:FAMI[k]*r}}
const senior=S=>S.gd.some((n,i)=>TEAM0[i>>1].id===S.team&&S.pp[n]&&S.pp[n].age>=35);
// 搭檔兩季以上，前輩和年輕車手的關係會變好
const duoK=(a,b)=>[a,b].sort().join('|');
function duoYear(S,old,left){const D={},nw=[];S.rl=old.rl||[];for(let i=0;i<22;i+=2){const[a,b]=[old.gd[i],old.gd[i+1]],k=duoK(a,b),n=((old.duo||{})[k]||0)+1;D[k]=n;const p=old.pp[a],q=old.pp[b];if(n<2||!p||!q||Math.min(p.age,q.age)>25||Math.max(p.age,q.age)<28)continue;
    const r=relOf(a,b),me=TEAM0[i>>1].id===old.team&&!left,ok=me?Math.min(old.tr[i],old.tr[i+1])>=60:rnd()<.5;if(r===1.3||r===0&&!ok||rnd()>=(r?.35:.3))continue;
    S.rl=[...S.rl.filter(x=>duoK(x[0],x[1])!==k),[a,b,r?1:0]];if(me)nw.push({e:'🤝',ok:1,t:r?`${a}和${b}一起待久了，現在是好朋友`:`${a}和${b}終於和解，不再互相躲著走`})}
  S.duo=D;applyRel(S);return nw}
// 連續三年沒跑掉一星，最低留兩星
function skYear(P,y){for(const p of Object.values(P)){skP(p);for(const t in p.k){const g=y-1-(p.kl[t]??2025),s=NSTAR(p.k[t]);if(g>0&&g%3===0&&s>2)p.k[t]=STP[s-1]}}}
// ---- 練習賽 ----
const PRA={long:['🛞','長距離測試','正賽輪胎磨損少 4%，進站估算更準'],lap:['⏱️','單圈測試','排位每圈快 0.07 秒'],fam:['🗺️','熟悉賽道','三星以下的車手，這週末多一星'],part:['🔬','測試新零件','開發中的零件，失敗率少 12%']},
praTx=(k,sp)=>sp?PRA[k][2].replace(' 4%',' 2.4%').replace('0.07','0.04').replace('12%','8%'):PRA[k][2];
const praNo=(S,k,W)=>k==='part'&&!(S.co&&S.co.pj.length)?'目前沒有開發中的零件':k==='fam'&&!S.gd.some((n,i)=>TEAM0[i>>1].id===S.team&&starOf(S.pp[n],W.trk)<=3)?'兩位車手都很熟了':'';
function praPick(S,W){const L=S.gd.filter((n,i)=>TEAM0[i>>1].id===S.team).map(n=>starOf(S.pp[n],W.trk)),T=TRACKS[W.trk];return Math.min(...L)<=1?'fam':S.co&&S.co.pj.some(p=>!p.ts)&&S.r%3===1?'part':STREET.includes(W.trk)||T.ot<.8?'lap':'long'}
var skCtx=null; // 畫面那邊提供：()=>[週末, 賽季, 存檔, 進站估算誤差]
// 把熟練度和練習賽套進這一場。由 newQuali 呼叫，每場只算一次
function skGo(R){if(!skCtx)return;const[W,S,put,hint]=skCtx();if(!W||W.ex||!S||!S.pp||R.skd)return;R.skd=1;const t=TRACK.id,sp=W.S.length>2,z=sp?.6:1,st=STREET.includes(t)?1.5:1;
  if(!W.pr)W.pr=praPick(S,W);if(praNo(S,W.pr,W))W.pr='long';
  if(!W.ap){W.ap={};for(let i=0;i<22;i+=2){const id=TEAM0[i>>1].id,m=Math.min(...[0,1].map(j=>starOf(S.pp[S.gd[i+j]]||{n:''},t)));W.ap[id]=m<=1&&rnd()<.6?'fam':rnd()<.5?'long':'lap'}
    if(W.pr==='part')for(const p of S.co.pj)p.ts=Math.min(.2,(p.ts||0)+(sp?.08:.12));S.we=W;put(S)}
  for(const c of R.cars){const d=DRIVERS[c.i],p=S.pp[d.name];if(!p)continue;const k=c.mine?W.pr:W.ap[d.team];let s=starOf(p,t);if(k==='fam'&&s<=3)s++;c.sk=s;c.fav=isFav(p,t);const e=s-3,M=mentor(S,p.n);
    c.quali+=-e*.03*st-(c.fav?.04:0)-(k==='lap'?.07*z:0);c.yr=(c.yr||0)+(e<0?-e*.0133:-e*.015)*st;c.em=Math.max(.6,(1-e*.1)*(M&&M.k==='y'?1.1:1));if(k==='long')c.wk=1-.04*z;
    if(c.em>1){if(!c.crashLap&&rnd()<(103-d.st)*.0011*TRACK.sc*(TRACK.part||1)*(c.em-1))c.crashLap=1+Math.floor(rnd()*(TRACK.laps-2))}else if(c.crashLap&&rnd()<1-c.em)c.crashLap=0}
  if(W.pr==='long')for(const c of R.cars)if(c.mine)hint[c.i]=Math.round((hint[c.i]||0)*.5)}
// 跑完一場：累積熟練度，偶爾開發出新的拿手賽道
function skRound(S,R,o,W){const t=TRACK.id,sp=R.sp,x=[...R.cars].sort((a,b)=>a.quali-b.quali);
  o.forEach((c,i)=>{const n=DRIVERS[c.i].name,p=S.pp[n];if(!p)return;const s0=starOf(p,t);if(sp){addK(p,t,.15);return}
    const M=mentor(S,n);addK(p,t,(c.out?.5:1)+(M?M.f:0)+((c.mine?W.pr:W.ap&&W.ap[TEAM0[c.i>>1].id])==='fam'?.3:0));p.kl[t]=S.y;const s1=starOf(p,t);
    if(c.mine&&s1>s0&&s1===5)S.co.news.push({e:'🗺️',ok:1,t:`${n}已經把${TRACKS[t].n}摸透了，熟悉度滿星`});
    if(c.out||s1<2||p.fv.length>1||p.fv.includes(t))return;const up=x.indexOf(c)-i;
    if(rnd()<(i===0?.22:i<3?.1:up>=6?.1:0)){p.fv.push(t);if(c.mine||avg(p)>=84)S.co.news.push({e:'💫',ok:c.mine?1:0,t:`${TRACKS[t].n}成了${n}的拿手賽道`})}})}
