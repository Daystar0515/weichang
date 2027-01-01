// ===== Team Radio：畫面與觸發 =====
let radQ=load().rq!==0;
const raEng=c=>{const S=season();return S&&!WE.ex&&S.sf&&S.sf[S.team]?.[c.i%2?'r2':'re']?.v||75},raF=()=>WE.ex?0:season()?.ra||0,vs=(c,k,x,big)=>say(c,vo(D(c),k,x),big);
function rad(c,k,x,hint,opts,def){R.rq=(R.rq||0)+1;R.rqL=R.lead;AU.fx.radio();dialog(`📻 ${D(c).name}`,'',opts,def);const d=$('#dlg');d.classList.add('rad');d.style.setProperty('--rc',teamOf(c).color);
  $('#dP').innerHTML=`<span class="rw" aria-hidden="true">${'<i></i>'.repeat(14)}</span><span class="rq">「${vo(D(c),k,x)}」</span><span class="rh">${hint}</span>`}
// 被對手超過之後的抱怨
function raPass(v,c){if(!raOk(R,radQ)||ask||R.lead<2||v.out||v.pitT||rnd()>.3)return;const bad=raFoul(D(c)),e=raEye(bad,raEng(v)),nm=D(c).name,O=voOf(D(v)),n=raF(),x={v:nm};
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
      if(o==='pit'){orderPit(c,want[c.i],1);say(null,'🔧 技師準備好了，這次停站會多花約 4 秒檢查。')}else if(o==='save'){vs(c,'ok');say(null,`🛟 ${d.name}先放慢 5 圈，保護車子。`)}else vs(c,'no')};
    rad(c,'car',{},`工程師看了數據：${['看不出異常','有一點波動，不確定','確實不太正常'][e]}。`,[['🛟 放慢 5 圈，保護車子','每圈慢約 0.8 秒，可能救回來',fx('save')],...(L>4?[['🔧 進站檢查','多花約 4 秒，最保險',fx('pit')]]:[]),['🔥 繼續拼','賭車子沒事',fx('push')]],0);return}
  if(D(c).trait!=='軍師'&&c.lap>6&&L>7&&!R.wz&&g&&c.pq!==c.stops){const now=g.r<1.5,err=raErr(d),far=g.best.k>3;if(now?rnd()<.26*(1-err):far&&rnd()<.03*err*2){c.pq=c.stops;const ty=now?g.now.next:okTy(c,want[c.i]);want[c.i]=ty;
      const go=()=>{c.reg=g.r;c.pitReq=okTy(c,ty);c.adv=now?1:0;c.adp=1;if(now)trust(c,2,'採納他的正確建議');vs(c,'ok')},no=()=>{if(now)trust(c,-1,'駁回他的正確建議');vs(c,'no')},O=[['✅ 聽他的，進站',`這圈換${TYRES[ty].n}`,go],['✋ 維持原計畫','留在場上',no]];
      rad(c,'pit',{},`P${c.pos}，${TYRES[c.tyre].n}已經跑了 ${c.age} 圈。`,[...O,['📐 先問工程師','聽完再決定',()=>{const e=raEye(!now,raEng(c)),q=R.rq;rad(c,'pit',{},`工程師：${['「數字也支持現在進站。」','「差不多，現在進或晚一點進都可以。」','「現在太早了，會虧時間。」'][e]}`,O,1);R.rq=q}]],1);return}}
  if(!c.mw&&!m.out&&!m.pitT&&c.pos===m.pos+1&&(m.p-c.p)*TRACK.base<1.8&&lapDelta(R,c)+.1<lapDelta(R,m)&&c.lap>3){c.mq=(c.mq||0)+1;if(c.mq<2)return;c.mw=1;const O=voOf(d);
    rad(c,'mate',{m:D(m).name},`${D(m).name}就在前面，他這幾圈每圈快約 ${(lapDelta(R,m)-lapDelta(R,c)).toFixed(1)} 秒。`,[[`🔀 叫${D(m).name}讓車`,'被要求讓車的人會不高興',()=>{vs(c,'ok');orderYield(m)}],['🔒 保持位置','先顧車隊積分',()=>{trust(c,O.h>=2?-4:-2,'被要求跟在隊友後面');vs(c,'no')}],['⚔️ 讓他們自己比','公平，但可能互相拖累',()=>{trust(c,1,'車隊讓他們公平競爭');say(null,'🟢 兩台車可以自由競爭，但不准碰撞。')}]],2)}}
// 被叫讓車之後，怎麼安撫他。每個人吃的那一套不同
function raYield(c){if(!radQ||R.auto||ask)return vs(c,'yl');const O=voOf(D(c)),a=(k,t,s,tx)=>[t,s,()=>{const ok=O.w===k;trust(c,ok?3:k==='d'&&O.h<2?-1:O.h>=2?-2:0,ok?'你知道怎麼跟他說話':'他不吃這一套');vs(c,ok?'ok':'no')}];
  rad(c,'yl',{},'他會照做，但你要怎麼跟他說？',[a('e','📊 解釋原因','「隊友的胎比較新，我們要一起拿最多分。」'),a('d','🗣️ 直接講','「這是車隊指令，謝謝。」'),a('a','🙇 向他道歉','「我知道這不公平，算我欠你一次。」')],0);R.rq--}
