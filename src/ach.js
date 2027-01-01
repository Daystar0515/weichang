// ===== 成就、稱號與個人檔案 =====
// load().ach＝{代號:{y 年, t 車隊, r 第幾站}}；load().car＝領隊生涯累計；load().drv＝跟每位車手一起拿下的成績；load().me＝通行證設定
// S.cr＝這份生涯：{n 執教季數, st 目前車隊連霸, tt 奪冠過的車隊, f 被開除次數, mt 車手連續同隊季數, up 升上大牛的人, ms 四環里程碑}
const ACH=[
 ['sm1','sm','王朝','連續 4 季拿下車隊冠軍',1],['sm2','sm','皇帝與太子','兩人包辦年度車手前二'],['sm3','sm','引擎帝國','三支用三芒星引擎的車隊，同一場都得分'],
 ['ym1','ym','終結等待','帶躍馬重新拿下車隊冠軍',1],['ym2','ym','言聽計從','整季沒有車手抗命，而且親自指揮至少 10 場正賽'],['ym3','ym','紅色主場','在義大利站贏得正賽'],
 ['dn1','dn','後繼有人','潘子離隊後，仍然拿下車隊冠軍',1],['dn2','dn','破除詛咒','潘子的隊友待滿三季，沒有換人'],['dn3','dn','慢熱冠軍','夏休時不在前三，季末拿下車隊冠軍'],
 ['mg1','mg','青出於藍','用買來的引擎，擊敗原廠拿下車隊冠軍',1],['mg2','mg','木瓜規則','季末兩位車手的積分差距在 10 分以內'],['mg3','mg','沒人被犧牲','整季不叫車手讓車，車隊仍進前二'],
 ['xn1','xn','弟弟贏過哥哥','車隊年度積分超越大牛',1],['xn2','xn','名師出高徒','送三位車手升上大牛'],['xn3','xn','最快的手','拿下年度最速換胎獎'],
 ['fl1','fl','重返榮耀','找到長期靠山後，拿下車隊冠軍',1],['fl2','fl','世紀和解','瓦斯和松鼠當隊友跑完一季，兩人信任都有 70'],['fl3','fl','有備無患','2030 年前，確定 2030 年用哪家引擎'],
 ['jx1','jx','以小博大','用全圍場最低的預算，拿下車隊榜前四',1],['jx2','jx','動物園開張','松鼠和熊男同一場都得分'],['jx3','jx','懸崖勒馬','熊男 2026 整季沒有被禁賽'],
 ['sh1','sh','準時抵達','2030 賽季結束前，拿下車隊冠軍',1],['sh2','sh','說到做到','2027 年進前七，2029 年進前五'],['sh3','sh','最後的香檳','豪肯伯退休前，再站上一次頒獎台'],
 ['wl1','wl','王朝重生','帶威力重新拿下車隊冠軍',1],['wl2','wl','煥然一新','四種設施全部升到 5 級'],['wl3','wl','軍師獻策','照卡肉的建議進站後，站上頒獎台'],
 ['fy1','fy','拼圖完成','用紅日引擎拿下車隊冠軍',1],['fy2','fy','等待第 33 勝','頭哥退休前，再贏一場正賽'],['fy3','fy','不只是少爺','少爺站上頒獎台'],
 ['rw1','rw','白手起家','用自製引擎拿下車隊冠軍',1],['rw2','rw','第一分','拿下隊史首分'],['rw3','rw','薪火相傳','23 歲以下的新人站上頒獎台，隊友是 35 歲以上的老將'],
 ['a1','','首冠','第一次贏得分站冠軍'],['a2','','雙喜臨門','同一季拿下車手和車隊冠軍'],['a3','','伯樂','把 2026 開季不在場上的車手，帶成世界冠軍'],
 ['a4','','走到哪贏到哪','帶三支不同的車隊拿下車隊冠軍'],['a5','','東山再起','被開除後，帶新車隊拿下車隊冠軍'],['a6','','撿到寶','從自由市場簽來的車手贏得分站'],
 ['a7','','不只有錢','帶資車手站上頒獎台'],['a8','','代打英雄','代打的車手拿到積分'],['a9','','聽君一席話','照場上軍師的建議進站，並贏得比賽'],
 ['a10','','完璧歸趙','整季兩台車都沒有退賽'],['a11','','雨中豪賭','雨戰中全場最早換上雨胎，並贏得比賽'],['a12','','圍場長青樹','同一份生涯執教滿 20 季'],['a13','','打臉專家','季末名次比媒體的季前預測高 4 名以上'],
 ['a14','','換一件外套','接受別隊的邀約，主動跳槽'],['a15','','名將','領隊名聲達到 65'],['a16','','傳奇領隊','領隊名聲達到 85'],['a17','','明年見','整季對戰贏過宿敵，車隊排名也比他高'],['a18','','願賭服輸','和宿敵打賭贏三次'],['a19','','自家孩子','青訓學院的學員坐上你的正式席位'],['a20','','自己當老闆','持有一支車隊 51% 以上的股份'],['a21','','從小養到大','青訓學院畢業的車手，替你贏下正賽']];
const ACHX=Object.fromEntries(ACH.map(a=>[a[0],a])),FAN=['','新晉車迷','資深車迷','死忠車迷'],MED=['','銅','銀','金'],MDC=['#45454e','#c98a5a','#cfd3dc','#f2c14e'];
const achOf=()=>load().ach||{},achN=t=>{const h=achOf();return ACH.filter(a=>a[1]===t&&h[a[0]]).length},FLD=[['圍場觀光客','11 隊都有新晉車迷以上'],['圍場老面孔','11 隊都有資深車迷以上'],['圍場活化石',`${ACH.length} 個成就全部完成`]];
const fldOf=()=>{const m=Math.min(...TEAMS.map(t=>achN(t.id)));return[m>=1,m>=2,Object.keys(achOf()).filter(k=>ACHX[k]).length===ACH.length]};
const titles=()=>{const f=fldOf(),L=[];for(let i=2;i>=0;i--)if(f[i])L.push(FLD[i][0]);for(const t of[...TEAMS].map(t=>[t,achN(t.id)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]))L.push(t[0].name+FAN[t[1]]);L.push('圍場新人');return L};
let achQ=[],achB=false;
function achGive(ids,S){const h=achOf(),nw=ids.filter(k=>ACHX[k]&&!h[k]);if(!nw.length)return;const f0=fldOf(),was=Object.fromEntries(TEAMS.map(t=>[t.id,achN(t.id)]));for(const k of nw)h[k]={y:S.y,t:S.team,r:S.r};save({ach:h});
  for(const k of nw){const a=ACHX[k];achQ.push([a[1],a[2],a[3]])}for(const t of TEAMS){const n=achN(t.id);if(n>was[t.id])achQ.push([t.id,'新稱號：'+t.name+FAN[n],`${MED[n]}徽章，可以放上圍場通行證`])}fldOf().forEach((x,i)=>{if(x&&!f0[i])achQ.push(['','新稱號：'+FLD[i][0],FLD[i][1]])});achPop()}
function achPop(){if(achB||!achQ.length)return;achB=true;const[t,n,c]=achQ.shift(),e=$('#acT');e.innerHTML=`${t?`<i class="tg tg-${t}"></i>`:'<i class="tro" aria-hidden="true">🏆</i>'}<p><small>${n.startsWith('新稱號')?'拿到新稱號':'成就解鎖'}</small><b>${n.replace('新稱號：','')}</b><span>${c}</span></p>`;e.hidden=false;AU.fx.good();setTimeout(()=>{e.hidden=true;achB=false;achPop()},achQ.length>2?2200:3600)}
const crOf=S=>S.cr||(S.cr={n:S.y-2026,st:0,tt:[],f:0,mt:{},up:[],ms:0});
// 舊存檔第一次進來：用比賽紀錄補一份累計，不跳通知
function achSeed(){const d=load();if(d.car)return;const P=d.past||[],H=(d.hist||[]).filter(x=>x&&Array.isArray(x.c)),C={s:P.length,f:0,w:0,pd:0,tc:0,dc:0,tm:{}},V={};
  P.forEach((x,i)=>{C.tm[x.t]=(C.tm[x.t]||0)+1;if(x.c===x.t)C.tc++;const n=i?P[i-1]:d.season&&{y:d.season.y,t:d.season.team};if(n&&n.y===x.y+1&&n.t!==x.t)C.f++});
  for(const x of H)for(const[n,p]of x.c){const v=V[n]??={w:0,pd:0,p:0,c:0,r:0,b:0,t:{}};v.p+=p?(x.s?SPTS:PTS)[p-1]||0:0;if(x.s)continue;v.r++;v.t[x.t]=(v.t[x.t]||0)+1;if(p&&(!v.b||p<v.b))v.b=p;if(p===1){C.w++;v.w++}if(p&&p<4){C.pd++;v.pd++}}
  save({car:C,drv:V,...(C.w?{ach:{a1:{y:2026,t:H.find(x=>x.c.some(c=>c[1]===1&&!x.s)).t,r:0},...(d.ach||{})}}:{})})}
const abl=d=>[d.q,d.r,d.ty,d.df,d.wet,d.st],useEng=(S,t)=>S.ec&&S.ec[t]?S.ec[t].n:t0Of(t).engine;
// 每場比賽後。o＝名次表，a＝自己的兩台車。衝刺賽只算得分類的成就
function achRace(S,o,a){const t=S.team,cr=crOf(S),G=[],got=c=>!c.out&&(R.sp?SPTS:PTS)[c.pos-1]>0,nm=c=>D(c).name,sc=a.filter(got),win=!R.sp&&a.find(c=>!c.out&&c.pos===1),pod=R.sp?[]:a.filter(c=>!c.out&&c.pos<4),add=(k,x)=>x&&G.push(k),A=k=>a.find(c=>nm(c)===k);
  if(t==='sm')add('sm3',new Set(o.filter(got).map(c=>teamOf(c).id).filter(i=>useEng(S,i)==='三芒星')).size>=3);
  if(t==='ym')add('ym3',win&&TRACK.id==='it');
  if(t==='jx')add('jx2',sc.some(c=>nm(c)==='松鼠')&&sc.some(c=>nm(c)==='熊男'));
  if(t==='sh')add('sh3',pod.some(c=>nm(c)==='豪肯伯'));
  if(t==='wl'){add('wl2',facOf(S).every(x=>x>=5));add('wl3',a.some(c=>c.adp&&nm(c)==='卡肉')&&pod.length)}
  if(t==='fy'){add('fy2',win&&nm(win)==='頭哥');add('fy3',pod.some(c=>nm(c)==='少爺'))}
  if(t==='fl'&&S.y<2030){const e=S.ec&&S.ec.fl;add('fl3',e&&(e.own||e.y>=2030||e.nx&&e.nx.y>=2030))}
  if(t==='rw'){add('rw2',sc.length);add('rw3',pod.some(c=>D(c).age<=23&&a.some(m=>m!==c&&D(m).age>=35)))}
  add('a1',win);{const pc=n=>S.pp&&S.pp[n]&&S.pp[n].ac===t;add('a19',!R.sp&&a.some(c=>pc(nm(c))&&S.pp[nm(c)].ro==='d'));add('a21',win&&pc(nm(win)))}add('a6',win&&S.pp&&S.pp[nm(win)]&&S.pp[nm(win)].fa===t);
  add('a7',pod.some(c=>S.pp&&S.pp[nm(c)]&&S.pp[nm(c)].pk));
  add('a8',sc.some(c=>S.aw&&Object.values(S.aw).some(x=>x.i===c.i&&x.s===nm(c))));add('a9',win&&win.adp);
  {const e=R.events.find(e=>e.type==='pit'&&wetTy(e.to));add('a11',win&&e&&e.c===win.i&&!R.auto)}
  if(!R.sp){S.rf=(S.rf||0)+(R.rf||0);S.yo=(S.yo||0)+(R.yo||0);if(!R.auto)S.hd=(S.hd||0)+1}else{S.rf=(S.rf||0)+(R.rf||0);S.yo=(S.yo||0)+(R.yo||0)}
  const C=load().car,V=load().drv||{};if(C){if(!R.sp){C.w+=win?1:0;C.pd+=pod.length}for(const c of a){const d=D(c),v=V[d.name]??={w:0,pd:0,p:0,c:0,r:0,b:0,t:{}};v.p+=c.out?0:(R.sp?SPTS:PTS)[c.pos-1]||0;v.nat=d.nat;v.age=d.age;v.h=abl(d);if(R.sp)continue;v.r++;v.t[t]=(v.t[t]||0)+1;if(!c.out){if(!v.b||c.pos<v.b)v.b=c.pos;v.w+=c.pos===1;v.pd+=c.pos<4}}
    const K=Object.keys(V);if(K.length>60){K.sort((x,y)=>V[x].w-V[y].w||V[x].p-V[y].p);for(const k of K.slice(0,K.length-60))if(!a.some(c=>nm(c)===k))delete V[k]}save({car:C,drv:V})}
  achGive(G,S)}
// 整季跑完，第一次走進頒獎典禮時算一次
function achSeason(S,d,T,P){if(S.ae)return;S.ae=1;const t=S.team,cr=crOf(S),G=[],add=(k,x)=>x&&G.push(k),W=T[0].id===t,rk=T.findIndex(x=>x.id===t)+1,M=DRIVERS.filter(x=>x.team===t),ch=DRIVERS[d[0].i],mc=ch.team===t,pOf=i=>d.find(x=>x.i===i).p,C=calS(S),e=S.ec&&S.ec[t],own=e&&e.own;
  cr.n++;cr.st=W?cr.st+1:0;if(W&&!cr.tt.includes(t))cr.tt.push(t);cr.mt=Object.fromEntries(M.map(x=>[x.name,(cr.mt[x.name]||0)+1]));
  if(t==='sm'){add('sm1',cr.st>=4);const q=d.slice(0,2).map(x=>DRIVERS[x.i]);add('sm2',q.every(x=>x.team==='sm'&&['皇帝','太子'].includes(x.name)))}
  if(t==='ym'){add('ym1',W);add('ym2',!S.rf&&(S.hd||0)>=10)}
  if(t==='dn'){add('dn1',W&&!M.some(x=>x.name==='潘子'));add('dn2',Object.entries(cr.mt).some(([n,v])=>n!=='潘子'&&v>=3));let k=-1;C.forEach((c,i)=>{if(+c.d.split('/')[0]<=7)k=i});const g=S.log[k];add('dn3',W&&g&&g.tp&&g.tp.filter(v=>v>g.tp[TEAMS.findIndex(x=>x.id===t)]).length>=3)}
  if(t==='mg'){add('mg1',W&&!own);add('mg2',M.length===2&&pOf(M[0].i)>0&&Math.abs(pOf(M[0].i)-pOf(M[1].i))<=10);add('mg3',!S.yo&&rk<=2&&(S.hd||0)>=10)}
  if(t==='xn'){add('xn1',T.find(x=>x.id==='xn').p>T.find(x=>x.id==='dn').p);add('xn3',P[0].id==='xn')}
  if(t==='fl'){add('fl1',W&&cr.bk);const i=n=>M.find(x=>x.name===n);add('fl2',i('瓦斯')&&i('松鼠')&&[i('瓦斯'),i('松鼠')].every(x=>S.tr[x.i]>=70))}
  if(t==='jx'){add('jx1',rk<=4);add('jx3',S.y===2026&&!(S.bn||[]).includes('熊男')&&M.some(x=>x.name==='熊男'))}
  if(t==='sh'){add('sh1',W&&S.y<=2030);if(S.y===2027&&rk<=7)cr.ms|=1;if(S.y===2029&&rk<=5)cr.ms|=2;add('sh2',cr.ms===3)}
  if(t==='wl')add('wl1',W);if(t==='fy')add('fy1',W&&useEng(S,'fy')==='紅日');if(t==='rw')add('rw1',W&&own);
  add('a2',W&&mc);add('a3',mc&&!DR0.some(x=>x.name===ch.name));add('a4',cr.tt.length>=3);add('a5',W&&cr.f>0);
  add('a10',S.log.length>=C.length&&S.log.every(g=>g&&g.m.length===2&&g.m.every(x=>x>0)));add('a12',cr.n>=20);add('a13',winMy(S)-rk>=4);
  const A=load().car,V=load().drv||{};if(A){A.s++;if(S.df==='h')A.hd=(A.hd||0)+1;A.tm[t]=(A.tm[t]||0)+1;if(W)A.tc++;if(mc){A.dc++;if(V[ch.name])V[ch.name].c++}save({car:A,drv:V})}
  save({season:S});achGive(G,S)}
// 換季：生涯資料跟著走
function achYear(S,old,left,vol){const cr=S.cr=crOf(old);if(left){if(vol)achGive(['a14'],S);else cr.f++;cr.st=0;cr.mt={};cr.ms=0;cr.bk=0;const A=load().car;if(A&&!vol){A.f++;save({car:A})}return}
  if(S.team==='xn'){for(const n of old.gd.filter((n,i)=>seatT(i)==='xn'))if(S.pp[n]&&S.pp[n].t==='dn'&&S.pp[n].ro==='d'&&!cr.up.includes(n))cr.up.push(n);if(cr.up.length>=3)achGive(['xn2'],S)}}
// ---- 個人檔案頁 ----
let meT=0,meA='',meD='',meU='',meB=null,meRun=0;
const medal=(t,l,s=58)=>`<span class="md" style="--m:${MDC[l]};--s:${s}px">${t?`<i class="tg tg-${t}" ${l?'':'data-x'}></i>`:`<i class="tro" ${l?'':'data-x'}>🏆</i>`}</span>`;
const meGet=()=>{const m=load().me||{},c=load().car||{tm:{}},S=season(),tm=Object.entries(c.tm).sort((a,b)=>b[1]-a[1])[0];return{n:m.n||'領隊',t:m.t||S&&S.team||tm&&tm[0]||sel,ti:titles().includes(m.ti)?m.ti:titles()[0],b:(m.b||[]).filter(x=>achN(x)),a:m.b?0:1}};
const meMed=m=>m.a?TEAMS.map(t=>[t.id,achN(t.id)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]):m.b;
const drvL=()=>Object.entries(load().drv||{}).filter(([,v])=>v.r).sort(([,a],[,b])=>b.c-a.c||b.w-a.w||b.pd-a.pd||b.p-a.p);
function mePage(t){if(t!=null)meT=t;achSeed();const h=achOf(),N=Object.keys(h).filter(k=>ACHX[k]).length;$('#iH').textContent='個人檔案';
  const tabs=`<div class="tb2" id="meN">${['成就','圍場通行證','車手卡'].map((n,i)=>`<button data-me="${i}" aria-pressed="${i===meT}">${n}${i?'':` <b class="n">${N} / ${ACH.length}</b>`}</button>`).join('')}</div>`;let b='';
  if(meT===0){if(!meA)meA=season()?season().team:sel;const L=meA==='*'?ACH.filter(a=>!a[1]):ACH.filter(a=>a[1]===meA),n=L.filter(a=>h[a[0]]).length,f=fldOf(),nm=meA==='*'?'通用成就':tById(meA).name;
    b=`<div class="ac"><nav aria-label="選擇車隊">${TEAMS.map(t=>{const v=achN(t.id);return`<button data-ac="${t.id}" aria-pressed="${meA===t.id}">${medal(t.id,v,44)}<span>${t.name}</span><em class="n">${v} / 3</em></button>`}).join('')}<button data-ac="*" aria-pressed="${meA==='*'}">${medal('',ACH.filter(a=>!a[1]&&h[a[0]]).length?3:0,44)}<span>通用</span><em class="n">${ACH.filter(a=>!a[1]&&h[a[0]]).length} / ${ACH.filter(a=>!a[1]).length}</em></button></nav>
    <section><div class="ah">${medal(meA==='*'?'':meA,meA==='*'?n?3:0:n,72)}<div><h2>${meA==='*'?nm:n?nm+FAN[n]:nm}</h2><p>${meA==='*'?`完成 ${n} 個。${FLD.map((x,i)=>f[i]?x[0]+' ✓':'').filter(Boolean).join('、')||'11 隊都完成一個成就，就能拿到「圍場觀光客」稱號。'}`:n===3?'三個都完成了，金徽章到手。':`再完成 ${1} 個，就是${nm}${FAN[n+1]}，拿到${MED[n+1]}徽章。`}</p></div></div>
    <ul class="${meA==='*'?'al':'at'}">${L.map(a=>{const g=h[a[0]];return`<li class="${g?'on':''}"><b>${a[4]?'<small>終極</small>':''}${a[2]}</b><em>${g?`${g.y} 年${g.r?`第 ${g.r} 站`:''}`:'還沒完成'}</em><span>${a[3]}</span></li>`}).join('')}</ul></section></div>`}
  else{const V=drvL();if(meT===2&&!V.length)b='<p>跑完一場正賽，和你合作過的車手就會出現在這裡。</p>';else{
    if(meT===2&&!V.some(x=>x[0]===meD))meD=V[0][0];const m=meGet(),bs=meMed(m),E=TEAMS.map(t=>[t,achN(t.id)]).filter(x=>x[1]);
    b=`<div class="cdp"><div class="cv"><img id="meI" alt="${meT===1?'圍場通行證':meD+'的車手卡'}"></div><div class="cc">${meT===1?`<label for="meNm">你的名字</label><input id="meNm" maxlength="8" value="${m.n}" autocomplete="off"><h3>主隊</h3><div class="tl">${TEAMS.map(t=>`<button data-mt="${t.id}" aria-label="${t.name}" aria-pressed="${m.t===t.id}"><i class="tg tg-${t.id}"></i></button>`).join('')}</div><h3>稱號</h3><div class="ch2">${titles().slice(0,6).map(t=>`<button data-ti="${t}" aria-pressed="${t===m.ti}">${t}</button>`).join('')}</div>${E.length?`<h3>徽章，最多三個</h3><div class="ch2">${E.map(([t,n])=>`<button data-mb="${t.id}" aria-pressed="${bs.includes(t.id)}">${t.name}${MED[n]}</button>`).join('')}</div>`:'<p class="dim">完成車隊成就，就能把徽章放上通行證。</p>'}`
    :`<h3>選一位車手</h3><div class="ch2 dv">${V.slice(0,12).map(([n,v])=>`<button data-md="${n}" aria-pressed="${n===meD}">${n}<small>${v.w?v.w+' 勝':v.pd?v.pd+' 次頒獎台':Math.round(v.p)+' 分'}</small></button>`).join('')}</div>`}<button class="go" id="meS" disabled>${saveLb()}</button><p class="dim" id="meM" role="status">${matchMedia('(pointer:coarse)').matches?'也可以長按圖片儲存。':'也可以在圖片上按右鍵另存。'}</p></div></div>`}}
  $('#iB').innerHTML=tabs+b;if(meT&&$('#meI'))meDraw();if(screen!=='info')show('info')}
const meSet=o=>save({me:{...(load().me||{}),...o}});
$('#iB').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.me){mePage(+d.me);window.scrollTo(0,0)}else if(d.ac){meA=d.ac;mePage()}else if(d.mt){meSet({t:d.mt});mePage()}else if(d.ti){meSet({ti:d.ti});mePage()}
  else if(d.mb){let L=meMed(meGet());L=L.includes(d.mb)?L.filter(x=>x!==d.mb):[...L,d.mb].slice(-3);meSet({b:L});mePage()}else if(d.md){meD=d.md;mePage()}else if(b.id==='meS')meSave()});
$('#iB').addEventListener('input',e=>{if(e.target.id!=='meNm')return;const v=e.target.value.replace(/[<>"'`&]/g,'').slice(0,8);meSet({n:v.trim()});clearTimeout(window.meTm);window.meTm=setTimeout(meDraw,350)});
// ---- 圖片：1080×1350，適合貼在社群 ----
const imgC={};function svgI(k,src){return imgC[k]||=new Promise((ok,no)=>{let s=src.startsWith('data:')?new TextDecoder().decode(ub64(src.split(',')[1])):src;const v=(s.match(/viewBox="([^"]+)"/)||[])[1]?.split(/[ ,]+/).map(Number);if(v&&!/^<svg[^>]*\swidth=/.test(s))s=s.replace('<svg ',`<svg width="${v[2]}" height="${v[3]}" `);const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{delete imgC[k];no(new Error('圖片讀取失敗'))};i.src='data:image/svg+xml;base64,'+b64(new TextEncoder().encode(s))})}
const FNT="'Titillium Web','Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif";
async function meDraw(){const run=++meRun,cv=document.createElement('canvas'),x=cv.getContext('2d'),W=cv.width=1080,H=cv.height=1350;const btn=$('#meS');if(btn)btn.disabled=true;
  const tx=(s,X,Y,z,o={})=>{x.fillStyle=o.c||'#fff';x.textAlign=o.a||'left';x.textBaseline='alphabetic';let k=z;do{x.font=`${o.w||900} ${k}px ${FNT}`;k-=4}while(o.m&&k>18&&x.measureText(s).width>o.m);x.fillText(s,X,Y);return x.measureText(s).width},fit=(im,X,Y,w,h,al=.5)=>{const r=Math.min(w/im.naturalWidth,h/im.naturalHeight),a=im.naturalWidth*r,b=im.naturalHeight*r;x.drawImage(im,X+(w-a)*al,Y+(h-b)/2,a,b)};
  const foot=(c='#fff')=>{x.fillStyle='#ffffff2e';x.fillRect(70,1262,W-140,2);tx('圍場人生',70,1314,34,{c});tx('daystar0515.github.io/weichang',W-70,1312,26,{c:'#c4c4ce',w:600,a:'right'})};
  try{const m=meGet(),V=load().drv||{},all='圍場通行證領隊執教季數分站冠軍車隊冠軍被換下次數頒獎台一起跑過最佳名次積分年度單圈正賽保胎攻防雨戰穩定人生歲場次第車手卡還沒有徽章0123456789/.'+m.n+m.ti+meD+TEAMS.map(t=>t.name).join('');
    try{await Promise.race([Promise.all(['900 60px "Noto Sans TC"','700 30px "Noto Sans TC"','900 60px "Titillium Web"','600 30px "Titillium Web"'].map(f=>document.fonts.load(f,all))),new Promise(r=>setTimeout(r,2500))])}catch{}
    x.fillStyle='#0a0a0c';x.fillRect(0,0,W,H);
    if(meT===1){const L=LOGO[m.t],C=load().car||{s:0,f:0,w:0,tc:0},[a,b]=await Promise.all([svgI(m.t+'l',L.l),svgI(m.t+'s',L.s)]);
      x.fillStyle=L.bg;x.fillRect(0,0,W,380);x.fillStyle='#0a0a0c';x.beginPath();x.roundRect(W/2-130,46,260,38,19);x.fill();fit(a,150,130,W-300,190);
      {const o=document.createElement('canvas'),q=o.getContext('2d');o.width=o.height=820;const z=Math.min(820/b.naturalWidth,820/b.naturalHeight);q.drawImage(b,(820-b.naturalWidth*z)/2,(820-b.naturalHeight*z)/2,b.naturalWidth*z,b.naturalHeight*z);q.globalCompositeOperation='source-in';q.fillStyle='#fff';q.fillRect(0,0,820,820);x.save();x.globalAlpha=.075;x.drawImage(o,430,420);x.restore()}
      tx('圍場通行證',70,470,44,{c:'#c4c4ce',w:700});tx('領隊',W-70,470,44,{a:'right',c:'#c4c4ce',w:700});
      tx(m.n||'領隊',66,640,150,{m:W-140});const w=(x.font=`900 46px ${FNT}`,x.measureText(m.ti).width);x.fillStyle='#fff';x.fillRect(70,682,w+48,76);tx(m.ti,94,736,46,{c:'#0a0a0c'});if(C.hd){const q=`硬派 ${C.hd} 季`,k=(x.font=`900 46px ${FNT}`,x.measureText(q).width);x.fillStyle='#e10600';x.fillRect(70+w+64,682,k+48,76);tx(q,94+w+64,736,46)}
      const B=meMed(m);for(let i=0;i<3;i++){const cx=180+i*250,cy=912,t=B[i];x.lineWidth=12;if(!t){x.strokeStyle='#3a3a42';x.lineWidth=5;x.setLineDash([12,12]);x.beginPath();x.arc(cx,cy,88,0,7);x.stroke();x.setLineDash([]);continue}const n=achN(t);x.save();x.beginPath();x.arc(cx,cy,88,0,7);x.clip();x.drawImage(await svgI(t+'i',LOGO[t].i),cx-88,cy-88,176,176);x.restore();x.strokeStyle=MDC[n];x.beginPath();x.arc(cx,cy,94,0,7);x.stroke()}
      [['執教季數',C.s],['分站冠軍',C.w],['車隊冠軍',C.tc],['被開除',C.f]].forEach((q,i)=>{const X=70+i*245;tx(String(q[1]),X,1162,104);tx(q[0],X,1212,32,{c:'#c4c4ce',w:700})});foot()}
    else{const v=V[meD],P=season()&&season().pp&&season().pp[meD]||DR0.find(d=>d.name===meD)||{},t=Object.entries(v.t).sort((a,b)=>b[1]-a[1])[0][0],L=LOGO[t],h=v.h||(P.q?abl(P):[75,75,75,75,75,75]),nat=v.nat||P.nat||'';
      const hel=(q=>{const n=parseInt(q.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)<60})(L.bg)?L.fg:L.bg;
      const[b,f]=await Promise.all([svgI(t+'s',L.s),svgI('fig'+t,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-240 -260 480 560">${fig(0,0,1,hel,'drv')}</svg>`)]);
      const g=x.createLinearGradient(0,0,0,860);g.addColorStop(0,L.bg);g.addColorStop(1,'#0a0a0c');x.fillStyle=g;x.fillRect(0,0,W,860);x.save();x.globalAlpha=.16;fit(b,440,40,700,700);x.restore();x.drawImage(f,330,130,730,852);
      const g2=x.createLinearGradient(0,620,0,860);g2.addColorStop(0,'#0a0a0c00');g2.addColorStop(1,'#0a0a0c');x.fillStyle=g2;x.fillRect(0,620,W,240);x.fillStyle='#0a0a0c';x.fillRect(0,860,W,H-860);
      const dk0=L.fg||'#fff';tx(tById(t).name,70,118,46,{c:dk0,w:700});const nl=meD.length>3?[meD.slice(0,Math.ceil(meD.length/2)),meD.slice(Math.ceil(meD.length/2))]:[meD],nz=meD.length>2?160:190;nl.forEach((s,i)=>tx(s,62,(nz===190?300:282)+i*172,nz,{m:490,c:dk0}));tx(nat,70,(nz===190?372:352)+(nl.length-1)*172,46,{c:dk0,w:700});
      // 六角圖
      const cx=285,cy=1010,r=150,pt=(i,k)=>[cx+Math.cos(-Math.PI/2+i*Math.PI/3)*k,cy+Math.sin(-Math.PI/2+i*Math.PI/3)*k],pg=k=>{x.beginPath();h.forEach((_,i)=>{const p=pt(i,k(i));i?x.lineTo(...p):x.moveTo(...p)});x.closePath()};
      x.lineWidth=2;x.strokeStyle='#4a4a54';for(const k of[.33,.66,1]){pg(()=>r*k);x.stroke()}pg(i=>r*Math.max(.08,Math.min(1,(h[i]-55)/45)));x.globalAlpha=.5;x.fillStyle=hel;x.fill();x.globalAlpha=1;x.lineWidth=6;x.strokeStyle=hel;x.stroke();
      ['單圈','正賽','保胎','攻防','雨戰','穩定'].forEach((n,i)=>{const p=pt(i,r+44),al=i%3===0?'center':i<3?'left':'right',dx=i%3===0?0:i<3?-12:12;tx(`${n} ${Math.round(h[i])}`,p[0]+dx,p[1]+(i===3?22:i===0?4:11),30,{a:al,w:700})});
      [['一起出賽',v.r],['積分',Math.round(v.p)],['分站冠軍',v.w],['頒獎台',v.pd],['最佳名次',v.b?'P'+v.b:'—'],['年度冠軍',v.c]].forEach((q,i)=>{const X=600+(i%2)*220,Y=914+Math.floor(i/2)*118;tx(String(q[1]),X,Y,70);tx(q[0],X,Y+38,28,{c:'#c4c4ce',w:700})});foot()}
    const bl=await new Promise(r=>cv.toBlob(r,'image/png'));if(run!==meRun||!$('#meI'))return;meB=bl;URL.revokeObjectURL(meU);$('#meI').src=meU=URL.createObjectURL(bl);$('#meS').disabled=false}
  catch(e){if(run===meRun&&$('#meM'))$('#meM').textContent='圖片做不出來，請重新整理再試一次。';ERR.length<3&&ERR.push('卡片：'+e.message)}}
const saveLb=()=>typeof window.claude?.use!=='function'&&matchMedia('(pointer:coarse)').matches&&navigator.canShare?'儲存或分享':'下載圖片';
const meSave=()=>meB&&saveImg(meB,meU,meT===1?'paddock-pass.png':'driver-card.png',t=>{const e=$('#meM');if(e)e.textContent=t});
async function saveImg(B,U,n,M){
  if(typeof window.claude?.use==='function'){const D=await dlApi;if(!D){M('這裡不能下載，請在圖片上按右鍵或長按儲存。');return}try{await D.save({filename:n,data:B});M('圖片存好了。')}catch(x){M(x&&x.code==='declined'?'已取消下載。':'這裡不能下載，請在圖片上按右鍵或長按儲存。')}return}
  const f=new File([B],n,{type:'image/png'});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});M('完成。')}catch(x){if(x.name!=='AbortError')M('分享失敗，請長按圖片儲存。')}return}
  const a=document.createElement('a');a.href=U;a.download=n;document.body.append(a);a.click();a.remove();M('已送出下載。')}
