// ===== Team Radio：畫面與觸發 =====
let radQ=load().rq!==0;
const raEng=c=>{const S=season();return S&&!WE.ex&&S.sf&&S.sf[S.team]?.[c.i%2?'r2':'re']?.v||75},raF=()=>WE.ex?0:season()?.ra||0,vs=(c,k,x,big)=>{if(R.trs!==c.i)say(c,vo(D(c),k,x),big,voEn(D(c),k,x))};
function rad(c,k,x,hint,opts,def){R.rq=(R.rq||0)+1;R.rqL=R.lead;AU.fx.radio();dialog(`📻 ${D(c).name}`,'',opts,def);const d=$('#dlg');d.classList.add('rad');d.style.setProperty('--rc',teamOf(c).color);
  $('#dP').innerHTML=`<span class="rw" aria-hidden="true">${'<i></i>'.repeat(14)}</span><span class="rq">"${voEn(D(c),k,x)}"</span><span class="tz">${vo(D(c),k,x)}</span><span class="rh">${hint}</span>`}
// 被對手超過之後的抱怨
function raPass(v,c){if(!raOk(R,radQ)||ask||R.trs===v.i||R.lead<2||v.out||v.pitT||rnd()>.3)return;const bad=raFoul(D(c)),e=raEye(bad,raEng(v)),nm=D(c).name,O=voOf(D(v)),n=raF(),x={v:nm};
  rad(v,'cmp',x,`被${nm}超過了。工程師看了重播：${['看起來是正常超車','角度不好，很難說','好像真的有把他擠出去'][e]}。`,[
    ['🚩 向賽會申訴',`屬實的話，${nm}可能加罰 5 秒${n?`。本季已經失敗 ${n} 次，裁判會比較沒耐心`:''}`,()=>{(R.apl||=[]).push({at:R.lead+2,bad,v:v.i,c:c.i});vs(v,'ok');say(null,`📨 已經向賽會申訴${nm}的動作，等候裁決。`)}],
    ['🧘 要他專心開車','脾氣好的車手聽得進去',()=>{trust(v,O.h>=3?-2:O.h===2?-1:1,O.h>=2?'抱怨時被要求冷靜':'你幫他穩住情緒');vs(v,'no')}],
    ['👂 說你看到了，先放著','不申訴，也不多說',()=>{if(bad&&O.h>=2)trust(v,-1,'覺得車隊沒有挺他');vs(v,bad?'no':'yl')}]],2)}
// 裁決
function raJudge(){const L=(R.apl||[]).filter(a=>a.at<=R.lead);if(!L.length)return;R.apl=R.apl.filter(a=>a.at>R.lead);
  for(const a of L){const c=R.cars[a.c];
    const v=R.cars[a.v];if(c.out){say(null,`⚖️ ${D(c).name}已經退賽，賽會不再處理申訴。`);continue}
    if(raAppeal(a.bad,raF())){punish(R,c,'off',5,0,a.v,a.v);evI=R.events.length;say(null,`⚖️ 申訴成立！${D(c).name}加罰 5 秒。`,1);AU.fx.good();trust(v,3,'車隊替他申訴成功')}
    else{say(null,`⚖️ 賽會認為${D(c).name}的動作沒有問題，不處罰。`,1);AU.fx.bad();if(!WE.ex){const S=season();S.ra=(S.ra||0)+1;save({season:S})}}}}
// 每圈檢查：車況、想進站、卡在隊友後面
function raTick(c,g){if(c.softTo&&c.lap>=c.softTo){c.softTo=0;if(c.mode==='save')c.mode='normal';if(!c.out)say(null,`🟢 ${D(c).name}恢復正常節奏。`)}
  if(!raOk(R,radQ)||ask||c.pitReq||c.punc||c.out)return;const d=D(c),L=TRACK.laps-c.lap,m=mate(c);
  const k=raCar(R,c);if(k){c.cw=k;if(k==='minor'){c.cwS=.12;c.yr=(c.yr||0)+.12}const e=raEye(k!=='none',raEng(c)),fx=o=>()=>{raFix(R,c,o);
      if(o==='pit'){orderPit(c,okTy(c,want[c.i]||'M'),1);say(null,'🔧 技師準備好了，這次停站會多花約 4 秒檢查。')}else if(o==='save'){vs(c,'ok');say(null,`🛟 ${d.name}先放慢 5 圈，保護車子。`)}else vs(c,'no')};
    rad(c,'car',{},`工程師看了數據：${['看不出異常','有一點波動，不確定','確實不太正常'][e]}。`,[['🛟 放慢 5 圈，保護車子','每圈慢約 0.8 秒，可能救回來',fx('save')],...(L>4?[['🔧 進站檢查','多花約 4 秒，最保險',fx('pit')]]:[]),['🔥 繼續拼','賭車子沒事',fx('push')]],0);return}
  if(D(c).trait!=='軍師'&&c.lap>6&&L>7&&!R.wz&&g&&c.pq!==c.stops){const now=g.r<1.5,err=raErr(d),far=g.best.k>3;if(now?rnd()<.26*(1-err):far&&rnd()<.03*err*2){c.pq=c.stops;const ty=now?(g.now.next||okTy(c,want[c.i]||'M')):okTy(c,want[c.i]||'M');want[c.i]=ty;
      const go=()=>{c.reg=g.r;c.pitReq=okTy(c,ty);c.adv=now?1:0;c.adp=1;if(now)trust(c,2,'採納他的正確建議');vs(c,'ok')},no=()=>{if(now)trust(c,-1,'駁回他的正確建議');vs(c,'no')},O=[['✅ 聽他的，進站',`這圈換${TYRES[ty].n}`,go],['✋ 維持原計畫','留在場上',no]];
      rad(c,'pit',{},`P${c.pos}，${TYRES[c.tyre].n}已經跑了 ${c.age} 圈。`,[...O,['📐 先問工程師','聽完再決定',()=>{const e=raEye(!now,raEng(c)),q=R.rq;rad(c,'pit',{},`工程師：${['「數字也支持現在進站。」','「差不多，現在進或晚一點進都可以。」','「現在太早了，會虧時間。」'][e]}`,O,1);R.rq=q}]],1);return}}
  if(!c.mw&&!m.out&&!m.pitT&&c.pos===m.pos+1&&(m.p-c.p)*TRACK.base<1.8&&lapDelta(R,c)+.1<lapDelta(R,m)&&c.lap>3){c.mq=(c.mq||0)+1;if(c.mq<2)return;c.mw=1;const O=voOf(d);
    rad(c,'mate',{m:D(m).name},`${D(m).name}就在前面，他這幾圈每圈快約 ${(lapDelta(R,m)-lapDelta(R,c)).toFixed(1)} 秒。`,[[`🔀 叫${D(m).name}讓車`,'被要求讓車的人會不高興',()=>{vs(c,'ok');orderYield(m)}],['🔒 保持位置','先顧車隊積分',()=>{trust(c,O.h>=2?-4:-2,'被要求跟在隊友後面');vs(c,'no')}],['⚔️ 讓他們自己比','公平，但可能互相拖累',()=>{trust(c,1,'車隊讓他們公平競爭');say(null,'🟢 兩台車可以自由競爭，但不准碰撞。')}]],2)}}
// 被叫讓車之後，怎麼安撫他。每個人吃的那一套不同
function raYield(c){if(!radQ||R.auto||ask)return vs(c,'yl');const O=voOf(D(c)),a=(k,t,s,tx)=>[t,s,()=>{const ok=O.w===k;trust(c,ok?3:k==='d'&&O.h<2?-1:O.h>=2?-2:0,ok?'你知道怎麼跟他說話':'他不吃這一套');vs(c,ok?'ok':'no')}];
  rad(c,'yl',{},'他會照做，但你要怎麼跟他說？',[a('e','📊 解釋原因','「隊友的胎比較新，我們要一起拿最多分。」'),a('d','🗣️ 直接講','「這是車隊指令，謝謝。」'),a('a','🙇 向他道歉','「我知道這不公平，算我欠你一次。」')],0);R.rq--}

// ===== 轉播無線電：全場車手都可能跳出來，不用回應，幾秒後消失 =====
let trOn=load().trp!==0,trZh=load().trz!==0,trT=0,trX=[];
const trUI=()=>document.documentElement.classList.toggle('nozh',!trZh),CNO={太子:12,皇帝:63,摩納哥王子:16,老漢:44,潘子:3,哈甲:6,牛奶仔:1,陳皮:81,超商:30,林北:41,瓦斯:10,可樂瓶:43,松鼠:31,熊男:87,豪肯伯:27,嘎比:5,卡肉:55,阿邦:23,頭哥:14,少爺:18,國防部長:77,單車哥:11};trUI();
function trHide(){clearTimeout(trT);trT=0;$('#trp').hidden=true}
// 致敬句一季一次；普通台詞隔大約 10 站才會再出現
const trCut=u=>{while(u.filter(x=>typeof x==='string').length>60)u.splice(u.findIndex(x=>typeof x==='string'),1)};
const trUsed=()=>{const S=WE&&!WE.ex&&season();if(!S)return trX;return S.tru&&S.tru.y===S.y?S.tru.u:[]},trMark=id=>{const S=WE&&!WE.ex&&season();if(!S){trX.push(id);trCut(trX);return}if(!S.tru||S.tru.y!==S.y)S.tru={y:S.y,u:[]};S.tru.u.push(id);trCut(S.tru.u);save({season:S})};
const trOk=(gap,f)=>trOn&&!R.auto&&!ask&&!trT&&!redOn&&R.phase==='race'&&(f||!R.flag&&TRACK.laps-R.lead>1&&(R.trn||0)<(R.sp?3:8)&&R.lead-(R.trL??-9)>=gap);
function trPop(c,en,zh,id,meme){trMark(id);R.trn=(R.trn||0)+1;R.trL=R.lead;if(meme)R.trm=(R.trm||0)+1;R.trs=c.i;say(c,zh,0,en);
  const e=$('#trp'),d=D(c),t=teamOf(c);e.style.setProperty('--rc',t.color);e.innerHTML=`<span class="no" aria-hidden="true">${CNO[d.name]||''}</span><span class="th"><i class="tg tg-${t.id}"></i><b>${d.name}</b><small>P${c.pos}</small><em>TEAM RADIO</em><span class="rw">${'<i></i>'.repeat(9)}</span></span><span class="te">"${en}"</span><span class="tz">${zh}</span>`;
  e.hidden=false;trT=setTimeout(trHide,Math.min(7500,3400+en.length*40+(trZh?600:0)))}
$('#trp').onclick=trHide;
const trM=(c,k,U)=>{const q=(R.trm||0)<Math.min(3,1+Math.floor(R.lead/TRACK.laps*3))||k==='crash',L=[];MEME.forEach((m,i)=>{if(m[0]===D(c).name&&m[1]===k&&!U.includes(i)&&(q||i>=MEMEN))L.push(i)});if(!L.length)return null;const i=pick(L);return()=>trPop(c,MEME[i][2],MEME[i][3],i,i<MEMEN)},
trG=(c,k,U,x={})=>{const id=D(c).name+VK.indexOf(k);return U.includes(id)||!voEn(D(c),k)?null:()=>trPop(c,voEn(D(c),k,x),vo(D(c),k,x),id)};
// 每圈看一次場上的狀況，話要和真的發生的事對得上
function trLap(){if(R.sc||R.vsc||R.goLine||redOn){for(const c of R.cars)c.trf=c.trp=0;return}const o=R.order.map(i=>R.cars[i]).filter(c=>!c.out&&!c.done&&!c.pitT&&!c.punc),B=TRACK.base,L=TRACK.laps-R.lead,n=o.length,fl=Math.min(...R.cars.map(c=>c.best));
  o.forEach((c,i)=>{c.tra=i?(o[i-1].p-c.p)*B:99;c.trb=i<n-1?(c.p-o[i+1].p)*B:99;c.trf=c.tra<1.3?(c.trf||0)+1:0;c.trp=c.trb<1.1?(c.trp||0)+1:0});
  if(!trOk(4)||rnd()>.36)return;const U=trUsed(),A=[],G=[];
  o.forEach((c,i)=>{const w=c.wear/lifeOf(c.tyre),q={early:R.lead<4,lead:!i&&c.trb>3.5&&R.lead>TRACK.laps*.25,traf:c.trf>2&&o[i-1].mine+c.mine<2,trafb:c.trf>2&&o[i-1].trf<1,pres:c.trp>2,mate:i&&o[i-1].team===c.team&&c.tra<2,top:(i===3||i===4)&&R.lead>8,tail:i>=n-2&&L<13,calm:R.lead>6&&c.tra>2.5&&c.trb>2.5,long:c.age>13&&w>.5&&w<.9&&L>8&&!c.pitReq,end:L<13&&!oneTy(c)&&c.age>7&&w<.75&&!R.wz,purp:R.lead>5&&c.best===fl&&c.last===c.best};
    for(const k in q)if(q[k]){const f=trM(c,k,U);if(f)A.push(f)}
    if(!c.mine){const P=i<10?1:.4,add=(k,x)=>{const f=rnd()<P&&trG(c,k,U,x);if(f)G.push(f)};if(w>.84&&!wetTy(c.tyre))add('old');if(c.relLap>c.lap&&c.relLap-c.lap<5)add('car');if(q.mate&&c.trf>1&&rnd()<.3)add('mate');if(w<.45&&c.age>9&&!c.pitReq&&R.lead>8&&rnd()<.2)add('stay');if(q.end&&rnd()<.5)add('stay')}});
  const T=A.length&&(!G.length||rnd()<.6)?A:G;if(T.length)pick(T)()}
// 事件發生的當下
function trEv(e){if(!trOn||R.auto)return;const c=e.c!==undefined?R.cars[e.c]:null,v=e.v>=0?R.cars[e.v]:null,one=(c,k,g,p,x,pg=0,f)=>{if(!c||!trOk(g,f))return;const U=trUsed(),a=trM(c,k==='cmp'?'lost':k,U);if(a&&rnd()<p)a();else if(pg&&!c.mine&&rnd()<pg){const b=trG(c,k,U,x);if(b)b()}},all=(k,g,p,gk)=>{if(!trOk(g))return;const U=trUsed(),L=R.cars.filter(c=>!c.out&&!c.done),A=L.map(c=>trM(c,k,U)).filter(Boolean);if(A.length&&rnd()<p)pick(A)();else if(gk){const G=L.filter(c=>!c.mine&&c.pos<11).map(c=>trG(c,gk,U)).filter(Boolean);if(G.length)pick(G)()}};
  if(e.type==='pass'&&R.lead>0){if(!e.nq&&!c.pitT&&!v.pitT){one(v,rnd()<.5?'cmp':'lost',3,.3,{v:D(c).name},v.pos<11?.05:.01);if(!trT)one(c,'over',3,.3,{p:e.pos,v:D(v).name},e.pos<6?.07:.01)}}
  else if(e.type==='pit'){if(e.slow)one(c,'slow',2,.8,{},c.pos<11?.45:.1)}
  else if(e.type==='pitout'){const a=R.cars.find(x=>x!==c&&!x.out&&!x.done&&!x.pitT&&x.p>c.p&&(x.p-c.p)*TRACK.base<1.6);if(a)one(c,'jam',2,.8)}
  else if(e.type==='ste'){if(!e.post)one(c,'pen',2,.8)}
  else if(e.type==='nfa'){if(v&&!e.gv&&!v.out)one(v,'nfa',2,.9)}
  else if(e.type==='out'){if(e.why==='撞車'&&!c.mine)one(c,'crash',0,.9,{},0,1)}
  else if(e.type==='rain')all('rain',1,.6,'rain')
  else if(e.type==='vscEnd')all('vend',2,.8)
  else if(e.type==='scEnd')all('rest',2,.8)
  else if(e.type==='flag'&&!c.dq){trHide();const m=R.cars.find(x=>x!==c&&x.team===c.team&&!x.out),U=trUsed();if(!trOk(0,1))return;const a=m&&trM(m,'mwin',U),w=MEME.findIndex((q,i)=>q[0]===D(c).name&&q[1]==='win'&&!U.includes(i));if(a&&rnd()<.5)a();else if(w>=0&&rnd()<.6)trPop(c,MEME[w][2],MEME[w][3],w);else trPop(c,voEn(D(c),'win'),vo(D(c),'win'),D(c).name+'w')}}
