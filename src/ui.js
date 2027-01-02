{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let MEM=null;/* 有值時，所有進度只放在記憶體，不碰玩家的存檔 */
const NS='pitwall.v1',load=()=>{if(MEM)return structuredClone(MEM);try{return JSON.parse(localStorage.getItem(NS))||{}}catch{return{}}},save=o=>{if(MEM){MEM=structuredClone({...MEM,...o});return}try{localStorage.setItem(NS,JSON.stringify({...load(),...o}))}catch{}};
const DESC={"sm": "重返王座的霸主，賽車和引擎都是頂級。拿不到冠軍就算失敗，引擎偶爾會出事。", "ym": "太久沒贏的豪門。底盤和起步一流，但策略組常出包，車迷和董事會都沒耐心了。", "dn": "進站和策略都是頂尖水準。自己做引擎才剛起步，賽車脾氣也比較難捉摸。", "mg": "沒有自家引擎的衛冕冠軍，買三芒星的引擎來打三芒星。", "xn": "車好開、進站快，專門培養新人。跟大牛是一家人，有靠山也有束縛。", "fl": "換上頂級引擎重新出發。賽車還差一截，但隨時可能往上衝。", "jx": "預算最少的實在派。進站全場最慢，要靠策略搶分。", "sh": "資金雄厚的新車廠，什麼都自己做，引擎還很容易故障。", "wl": "昔日的冠軍老店。賽車偏重，正在一步步重建。", "fy": "設施最新、口袋很深，但紅日引擎每圈慢一秒，成長空間也最大。", "rw": "全新車隊，什麼都從零開始，拿到第一分就是奇蹟。"};
const HARD={sm:'壓力最大',ym:'期待很高',dn:'爭冠',mg:'爭勝',xn:'適合新手',fl:'搶分',jx:'搶分',sh:'搶分',wl:'困難',fy:'非常困難',rw:'地獄'};
// 某台車某種胎的庫存，例如「新 2 舊 1」
const setTx=(c,t)=>{if(wetTy(t))return'';const n=c.sets[t].filter(x=>!x).length,o=c.sets[t].length-n;return n||o?[n?`新 ${n}`:'',o?`舊 ${o}`:''].filter(Boolean).join(' '):'用完'};
const TY=t=>`<span class="ty" style="border-color:${TYRES[t].color}" title="${TYRES[t].n}">${t}</span>`;
const LOGO=window.LOGO,badge=t=>`<i class="tg tg-${t.id}"></i>`;{const s=document.createElement('style');s.textContent=Object.entries(LOGO).map(([k,v])=>`.tg-${k}{background-image:url(${v.i})}`).join('');document.head.append(s)}
const hex=t=>{const K=[['空力',t.aero],['底盤',t.chassis],['進站',t.pit],['策略',t.strat],['財力',t.money],['底蘊',t.base]],P=(i,r)=>{const a=-Math.PI/2+i*Math.PI/3;return[120+Math.cos(a)*r,112+Math.sin(a)*r]},poly=f=>K.map((k,i)=>P(i,f(k)).map(v=>v.toFixed(1)).join()).join(' ');
 return`<svg viewBox="0 0 240 236" role="img" aria-label="${K.map(k=>k.join('')).join('、')}">${[26,52,78].map(r=>`<polygon points="${poly(()=>r)}" fill="none" stroke="#4a4a54"/>`).join('')}<polygon points="${poly(k=>Math.max(6,(k[1]-25)/75*78))}" fill="${t.color}" fill-opacity=".45" stroke="${t.color}" stroke-width="3"/>${K.map((k,i)=>{const[x,y]=P(i,97);return`<text x="${x}" y="${y}" fill="#fff" font-size="13" text-anchor="middle">${k[0]}<tspan x="${x}" dy="15" font-weight="700">${k[1]}</tspan></text>`}).join('')}</svg>`};

let sel=load().team||'xn',R=null,speed=1,last=0,evI=0,ask=null,real=!!load().real,tick=0,pts=null,hintOff={},adv={},want={},screen='home';
// 電腦版：整頁剛好一個畫面，依視窗大小等比縮放
let dk=false;function fit(){const w=innerWidth,h=innerHeight,on=w>=1000&&h>=520,z=on?Math.max(.7,Math.min(2,h/720,w/1240)):1,E=document.documentElement,ch=on!==dk;dk=on;E.classList.toggle('dk',on);E.style.setProperty('--z',z);E.style.setProperty('--h',h/z+'px');if(on)$('#top').insertBefore($('#cam'),$('#bCin'));else if(ch)$('#map').insertBefore($('#cam'),$('#lights'));if(ch&&screen==='res'&&RS)rTabTo(+($('#rTabs [aria-pressed=true]')?.dataset.i||0))}
addEventListener('resize',()=>{fit();mbFit()});
const show=s=>{screen=s;if(s!=='cal'&&s!=='hq'&&s!=='pad')$('#tst').hidden=true;setBg(s);for(const i of['home','info','pick','cal','pad','off','ev','hq','ng','fin','reg','ps','wk','pre','race','res'])$('#'+i).hidden=i!==s;scrollTo(0,0);coach(s)};
// 背景：目前賽道的輪廓，上面有幾台車在跑。比賽、首頁、選隊和頒獎典禮不顯示
function setBg(s){const e=$('#bg');if(!e)return;const off=s==='home'||s==='race'||s==='pick'||s==='fin';e.hidden=off;if(off)return;const d=outline(TRACK.id),k=TRACK.id+sel;if(e.dataset.k===k)return;e.dataset.k=k;
  const me=LOGO[sel].bg,T=TEAMS.filter(t=>t.id!==sel).slice(0,7).map(t=>LOGO[t.id].bg),v=26,g=GEOD[TRACK.id].line;
  e.innerHTML=`<svg viewBox="-20 -20 1000 650"><path class="t0" d="${d}"/><path class="t1" d="${d}"/><circle cx="${g[0]}" cy="${g[1]}" r="7" fill="#e10600"/>${still?'':[...T,me].map((c,i)=>`<circle r="${i===T.length?10:7}" fill="${c}" stroke="#0a0a0c" stroke-width="3"><animateMotion dur="${v+i*.35}s" begin="-${(i*1.7+4).toFixed(1)}s" repeatCount="indefinite" path="${d}"/></circle>`).join('')}</svg>`}
const mine=()=>R.cars.filter(c=>c.mine),D=c=>DRIVERS[c.i],mate=c=>mine().find(m=>m!==c);

const PER={"太子": ["樂觀，學得快，經驗少", "入彎速度快，補油溫和"], "皇帝": ["自律、好勝，受挫會自我懷疑", "重視出彎，較早補油"], "摩納哥王子": ["忠誠、感性，對自己嚴格", "單圈頂尖"], "老漢": ["自信、有主見", "正賽和雨戰頂尖"], "潘子": ["直率、強勢", "討厭彎中轉向不足"], "哈甲": ["情緒化，不怕挑戰", "單圈快，長距離掉速"], "牛奶仔": ["幽默、敏感", "煞車與油門重疊，適應力強"], "陳皮": ["冷靜、話少", "平順，低抓地力吃力"], "超商": ["強硬，抗壓性高", "攻防激進"], "林北": ["自信，天不怕地不怕", "靠天賦衝單圈"], "瓦斯": ["重感情，有領袖氣質", "平順，擅長管理比賽"], "可樂瓶": ["熱情、敢拚", "有速度但不穩定"], "松鼠": ["獨立、倔強", "防守頑強"], "熊男": ["開朗、直接", "憑直覺，進攻性強"], "豪肯伯": ["沉穩務實", "單圈和雨地可靠"], "嘎比": ["陽光、勤奮", "善用模擬器，學賽道快"], "卡肉": ["冷靜、聰明、有主見", "適應力強"], "阿邦": ["溫和幽默，有責任感", "擅長高速彎"], "頭哥": ["好勝、老謀深算", "攻防和讀比賽頂尖"], "少爺": ["低調，比外界以為的投入", "擅長雨戰和起步第一圈"], "國防部長": ["熱情、有韌性", "保胎和防守"], "單車哥": ["隨和，有團隊精神", "排位可靠，回饋清楚"]};
const theme=()=>{const l=LOGO[sel];document.body.style.setProperty('--tb',l.bg);document.body.style.setProperty('--tf',l.fg);document.body.style.setProperty('--lg',`url(${l.i})`)};
// ---- 首頁 ----
let H=null;const hc=$('#home canvas'),hx2=hc.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function goHome(){if(MEM){MEM=null;wbDemo=null}wbStop();finRun++;$('#cf').hidden=true;AU.rain(0);R=null;ask=null;AU.set('menu');drawHome();show('home');liveAt();inApp()}
let HT=TRACKS.gb,liveT=0,trk='gb',WE=null;
function drawHome(){{const L=load(),n=L.lv!==VER&&(L.season||L.hist),b=$('#hV');b.className=n?'new':'';b.innerHTML=`${n?'<i>新</i>':''}${VER} 更新日誌`}{const T=Object.values(TRACKS);HT=T[Math.floor(Math.random()*T.length)];setTrack(HT.id)}$('#hT').textContent=`${HT.f} ${HT.n}，${HT.km} 公里，${HT.laps} 圈`;
  const S=season(),go=S&&S.r<calS(S).length,nx=go&&calS(S)[S.r],st=S&&TEAMS.find(t=>t.id===S.team);
  const m=[...(S?[['cont','🏁',go?`繼續 ${S.y} 賽季`:`${S.y} 賽季總結`,go?`${st.name}，第 ${nx.r} 站 ${TRACKS[nx.k].n}`:`${st.name}，準備 ${S.y+1} 賽季`],['pick','🆕','開新賽季','重新選一支車隊']]:[['pick','🏁','開始賽季','挑一支車隊，跑完整個 2026']]),['gal','🗺️','賽道圖鑑',`${Object.keys(TRACKS).length} 條，可以試跑`],['me','🪪','個人檔案',`成就 ${Object.keys(load().ach||{}).length} / ${ACH.length}`],['hist','📊','比賽紀錄','最近 20 場'],['help','📖','怎麼玩','3 分鐘上手'],['save','💾','存檔','匯出與匯入'],['rep','💬','社群與回報','加入 Discord'],...(window.WBDEMO?[['wb','🌊','試玩風波','1.4.0 搶先看']]:[])];
  $('#menu').innerHTML=m.map((x,i)=>`<button ${i?'':'class="main"'} style="--i:${i}" ${x[0]?`data-m="${x[0]}"`:'disabled'}><span aria-hidden="true">${x[1]}</span><span>${x[2]}<small>${x[3]}</small></span></button>`).join('');
  const s=c=>TEAMS.map(t=>`<button data-t="${t.id}" ${c?'tabindex="-1" aria-hidden="true"':`aria-label="選擇${t.name}"`} style="--b:${LOGO[t.id].bg}"><img src="${LOGO[t.id].l}" alt=""></button>`).join('');
  if(!$('#strip button'))$('#strip>div').innerHTML=s(0)+s(1);
  H=newRace('',{wx:'dry'});startRace(H);for(let i=0;i<4000;i++)step(H,.25);drawLive()}
// 即時排名放在離賽道最遠的空位
let LVK='';function liveAt(){const lv=$('#live'),W=hc.clientWidth,k=HT.id+W;if(!W||k===LVK)return;LVK=k;const s=960/W,w=228*s,h=172*s;let b=[-1];
  for(let x=70;x<=895-w;x+=20)for(let y=6;y<=604-h;y+=20){let d=1e9;for(let i=0;i<1200;i+=10){const p=G.P[i],a=Math.max(x-p[0],0,p[0]-x-w),c=Math.max(y-p[1],0,p[1]-y-h);d=Math.min(d,Math.hypot(a,c))}if(d>b[0]+.5)b=[d,x,y]}
  lv.style.visibility=b[0]<14?'hidden':'';lv.style.left=b[1]/9.6+'%';lv.style.top=b[2]/6.1+'%'}
function drawLive(){liveAt();const o=H.order.map(i=>H.cars[i]);$('#live').innerHTML=`<p>展示賽，第 ${H.lead+1} 圈</p>`+o.slice(0,5).map((c,i)=>`<div><b class="n">${i+1}</b><i class="tg tg-${teamOf(c).id}"></i><span>${D(c).name}</span><span class="n">${i?'+'+((o[0].p-c.p)*TRACK.base).toFixed(1):'領先'}</span></div>`).join('')}
function homeFrame(dt){if(!still){step(H,Math.min(.4,dt*4));if(H.over||H.lead>TRACK.laps*.8){H=newRace('',{wx:'dry'});startRace(H)}if((liveT+=dt)>.6){liveT=0;drawLive()}}
  const w=hc.clientWidth;if(!w)return;const dpr=Math.min(2,devicePixelRatio||1),W=Math.round(w*dpr),h=Math.round(W*61/96);if(hc.width!==W){hc.width=W;hc.height=h}const g=hx2,z=W/960,px=v=>v*dpr/z;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,h);g.setTransform(z,0,0,z,0,0);g.lineJoin=g.lineCap='round';g.strokeStyle='#5a5a64';g.lineWidth=px(2);g.stroke(PITP);g.strokeStyle='#fff';g.lineWidth=px(w<600?5:8);g.stroke(TRK);
  const q=at(0);g.save();g.translate(q[0],q[1]);g.rotate(q[2]);g.fillStyle='#e10600';g.fillRect(-px(3),-px(16),px(6),px(32));g.restore();
  for(const i of[...H.order].reverse()){const c=H.cars[i];if(c.out||c.done)continue;const p=place(c)[1],k=px(w<600?6:9);g.beginPath();g.arc(p[0],p[1],k+px(2.500),0,7);g.fillStyle='#0a0a0c';g.fill();g.beginPath();g.arc(p[0],p[1],k,0,7);g.fillStyle=LOGO[teamOf(c).id].bg;g.fill()}}
// ---- 存檔匯出與匯入 ----
const SVK='pitwall.bak',b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},ub64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)),pipe=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
const pack=async()=>'PW1.'+b64(await pipe(new TextEncoder().encode(JSON.stringify(load())),new CompressionStream('deflate-raw')));
// 讀進來的內容一律先檢查：格式、車隊、席位，而且文字裡不能有網頁標記
function svBad(d){const T=id=>TEAMS.some(t=>t.id===id),S=d&&d.season;let n=0;const dirty=o=>{if(++n>2e5)return true;if(typeof o==='string')return/[<>"'`&]/.test(o)||o.length>400;if(o&&typeof o==='object')return Object.entries(o).some(([k,v])=>k==='__proto__'||/[<>"'`&]/.test(k)||dirty(v));return false};
  if(!d||typeof d!=='object'||Array.isArray(d))return'這不是《圍場人生》的存檔。';if(!S)return'這份存檔裡沒有賽季進度。';if(!Number.isInteger(S.y)||S.y<2026||S.y>2200||!T(S.team)||!Number.isInteger(S.r)||S.r<0||!Array.isArray(S.log)||typeof S.d!=='object')return'存檔內容不完整，可能複製時漏掉了一段。';if(S.gd&&(!Array.isArray(S.gd)||new Set(S.gd).size!==22||!S.pp||S.gd.some(n=>!S.pp[n])))return'存檔裡的車手名單對不起來。';if(dirty(d))return'存檔裡有不該出現的內容，為了安全沒有讀取。';return''}
async function unpack(t){t=t.trim();if(t.startsWith('PW1.')){const o=await pipe(ub64(t.slice(4).replace(/\s/g,'')),new DecompressionStream('deflate-raw'));if(o.length>8e6)throw 0;t=new TextDecoder().decode(o)}return JSON.parse(t)}
const svLine=d=>{const S=d&&d.season;if(!S)return'';const C=calS(S);return`${S.y} 賽季，${tById(S.team).name}，${S.r>=C.length?'賽季結束':`準備第 ${S.r+1} 站`}`};
// claude.ai 裡要透過平台下載；放在自己的網站時用一般下載
const dlApi=(async()=>{try{return typeof window.claude?.use==='function'?await Promise.race([window.claude.use('downloads'),new Promise(r=>setTimeout(()=>r(null),20000))]):null}catch{return null}})();
let svIn=null;const svMsg=(t,ok)=>{const e=$('#svM');e.textContent=t;e.className=ok?'up':'dn'};
function svDraw(){const d=load(),S=d.season,B=(()=>{try{return JSON.parse(localStorage.getItem(SVK))}catch{return null}})();
  $('#iB').innerHTML=`<div class="sv2"><section class="pn"><h2>匯出目前進度</h2><p>${S?svLine(d):'還沒有賽季進度，先開始一個賽季吧。'}</p><p class="dim">進度只存在這個瀏覽器。清除瀏覽資料或換裝置之前，先匯出一份。</p><div class="bar"><button class="go" data-v="dl" ${S?'':'disabled'}>下載存檔</button><button data-v="cp" ${S?'':'disabled'}>複製存檔碼</button></div><textarea id="svO" readonly hidden aria-label="存檔碼"></textarea></section>
   <section class="pn"><h2>匯入存檔</h2>${svIn?`<p>要換成這份進度嗎？</p><p class="hl2">${svLine(svIn)}</p><p class="dim">${S?`現在的進度（${svLine(d)}）會先備份，之後可以換回來。`:'目前沒有進度會被蓋掉。'}</p><div class="bar"><button class="go" data-v="ok">換成這份</button><button data-v="no">取消</button></div>`:`<p class="dim">選擇存檔檔案，或貼上存檔碼。</p><div class="bar"><button data-v="fi">選擇檔案</button><input type="file" id="svF" accept=".json,.txt,application/json,text/plain" hidden></div><textarea id="svT" placeholder="在這裡貼上存檔碼" aria-label="貼上存檔碼"></textarea><div class="bar"><button data-v="rd">讀取存檔碼</button>${B&&B.season?`<button data-v="bk">換回匯入前的進度</button>`:''}</div>`}</section></div><p id="svM" role="status"></p>`}
async function svTry(t){try{const d=await unpack(t),b=svBad(d);if(b){svMsg(b);return}svIn=d;svDraw()}catch{svMsg('讀不出來。請確認檔案或存檔碼是完整的。')}}
function svPut(d){const old=localStorage.getItem(NS);{const o=load();d={...d,ach:{...(o.ach||{}),...(d.ach||{})}};if(!d.car&&o.car){d.car=o.car;d.drv=o.drv}if(!d.me&&o.me)d.me=o.me}try{localStorage.setItem(SVK,old||'{}');localStorage.setItem(NS,JSON.stringify(d))}catch{if(old)try{localStorage.setItem(NS,old)}catch{}svMsg('瀏覽器空間不夠，沒有匯入，原本的進度還在。');return}const S=season();sel=S.team;R=null;WE=null;ask=null;subR=null;ngC=null;theme();if(coEnsure(S))save({season:S});applyW(S);AU.fx.good();svIn=null;svDraw();svMsg('匯入完成，回首頁就能繼續。',1)}
$('#iB').addEventListener('click',async e=>{const v=e.target.closest('[data-v]')?.dataset.v;if(!v)return;const S=season();
  if(v==='dl'){const n=`paddock-${S.y}-${S.team}-R${String(S.r).padStart(2,'0')}.txt`,t=await pack();
    if(typeof window.claude?.use==='function'){const D=await dlApi;if(!D){svMsg('這裡不能下載檔案，請改用複製存檔碼。');return}try{await D.save({filename:n,data:t});svMsg(`已存成檔案：${n}`,1)}catch(x){svMsg(x&&x.code==='declined'?'已取消下載。':x&&x.code==='rate_limited'?'稍等一下再按一次。':'這裡不能下載檔案，請改用複製存檔碼。')}return}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);svMsg(`已送出下載：${n}。如果沒有跳出檔案，請改用複製存檔碼。`,1)}
  else if(v==='cp'){const t=await pack(),o=$('#svO');o.value=t;o.hidden=false;o.select();let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}svMsg(ok?'存檔碼已複製，貼到記事本或傳給自己就好。':'瀏覽器不讓網頁複製，請把上面整段文字手動複製起來。',ok)}
  else if(v==='fi')$('#svF').click();else if(v==='rd')svTry($('#svT').value);else if(v==='no'){svIn=null;svDraw()}else if(v==='ok')svPut(svIn);else if(v==='bk'){try{const d=JSON.parse(localStorage.getItem(SVK)),b=svBad(d);if(b)svMsg(b);else{svIn=d;svDraw()}}catch{svMsg('備份讀不出來。')}}});
$('#iB').addEventListener('change',async e=>{if(e.target.id!=='svF')return;const f=e.target.files[0];if(!f)return;if(f.size>6e6){svMsg('檔案太大，不像是這個遊戲的存檔。');return}svTry(await f.text())});
$('#menu').onclick=e=>{const m=e.target.closest('button')?.dataset.m;if(m==='wb'){AU.fx.ok();wbMenu()}else if(m==='pick'){AU.fx.ok();drawPick();show('pick')}else if(m==='cont'){AU.fx.ok();toCal()}else if(m==='gal'){AU.fx.ok();toGal()}else if(m)info(m)};
$('#strip').onclick=e=>{const b=e.target.closest('button');if(b){show('pick');choose(b.dataset.t)}};
document.addEventListener('click',e=>{if(e.target.closest('[data-go=home]'))goHome()});
let iTab=0;const HGRP=[['比賽',['一場比賽的流程','練習賽','排位','正賽','輪胎','衝刺賽','天氣']],['車隊',['難度','總監代管','車隊總部','引擎合約與自研','車隊難題','股權與花錢']],['人員',['車手與人員','賽道熟練度','前輩帶領','人氣、金主與老將','青訓學院']],['生涯',['領隊生涯','宿敵與領隊圈','圍場動態','Team Radio','信任']],['事件',['季前準備','規則週期','判罰','受傷、處罰與決裂','主場與夢想','場外事件與記者會']],['其他',['成就與圖片卡','音樂','電腦快捷鍵','製作與授權']]];
function helpTab(i){iTab=i;for(const b of $$('#iT button'))b.setAttribute('aria-pressed',+b.dataset.i===i);for(const s of $$('.cols section'))s.hidden=!HGRP[i][1].includes(s.firstChild.textContent)}
// 更新日誌
let lgI=0;function logPage(i=0){lgI=i;const[v,d,s,x]=LOG[i];$('#iH').textContent='更新日誌';save({lv:VER});
  $('#iB').innerHTML=`<div class="lg"><nav aria-label="版本">${LOG.map((l,k)=>`<button data-lv="${k}" aria-pressed="${k===i}"><b class="n">${l[0]}</b><small>${l[2]}</small></button>`).join('')}</nav><section class="pn"><p class="dim">${v}，${d}</p><h2>${s}</h2><ul>${x.map(o=>`<li><i aria-hidden="true">${o[0]}</i><div><b>${o[1]}</b><p>${o[2]}</p></div></li>`).join('')}</ul></section></div>`;show('info')}
$('#iB').addEventListener('click',e=>{const b=e.target.closest("[data-lv]");if(!b)return;AU.fx.sel(+b.dataset.lv);logPage(+b.dataset.lv);$('#iB [data-lv="'+lgI+'"]').focus({preventScroll:true})});
$('#hV').onclick=()=>{AU.fx.ok();logPage()};
function info(m){if(m==='rep'){repPage();return}if(m==='me'){mePage(0);return}const h=load().hist||[];$('#iH').textContent=m==='hist'?'比賽紀錄':m==='save'?'存檔':'怎麼玩';if(m==='save'){svIn=null;svDraw();show('info');return}
  $('#iB').innerHTML=m==='hist'?(h.length?`<div class="hs"><div><table><tr><th>日期</th><th>賽道</th><th>車隊</th><th>名次</th><th>積分</th></tr>${h.map(x=>`<tr><td class="n">${x.d}</td><td>${(TRACKS[x.k]||TRACKS.gb).n}${x.s?'衝刺':''}</td><td><i class="tg tg-${x.t}"></i>${TEAMS.find(t=>t.id===x.t).name}</td><td>${x.c.map(c=>`${c[0]} ${c[1]?'P'+c[1]:c[2]?'取消資格':'退賽'}`).join('、')}</td><td class="n">${x.p}</td></tr>`).join('')}</table><p class="dim" style="margin-top:12px">保留最近 20 場，只存在這個瀏覽器。</p></div>`+((load().past||[]).length?`<div><h2>歷年成績</h2><ul>${load().past.map(x=>`<li>${x.y}：${TEAMS.find(t=>t.id===x.t).name}車隊榜第 ${x.p}。車手冠軍是${x.d}，車隊冠軍是${TEAMS.find(t=>t.id===x.c).name}</li>`).join('')}</ul></div>`:'')+'</div>':'<p>還沒有紀錄。跑完一場正賽，成績就會出現在這裡。</p>')
  :`<div class="cols"><h2>一場比賽的流程</h2><p>選一支車隊，開季會公布整年賽曆，之後照順序一站一站跑。每一站先看天氣預報，安排練習賽，再跑排位、選起步輪胎，再跑正賽。衝刺週末會先多跑衝刺排位和衝刺賽。車手的信任會延續整季。</p>
  <h2>排位</h2><ul><li>分 Q1、Q2、Q3，前兩節各淘汰最慢的 6 台。</li><li>每台車只有 5 套新軟胎，三節要分著用。</li><li>越晚出場賽道越快，但可能塞車或遇到紅旗。</li></ul>
  <h2>正賽</h2><ul><li>推進比較快，但輪胎掉得也快；保胎相反。</li><li>電能用攻擊模式比較好超車，電量不夠就切充電。</li><li>每圈在最後一彎量一次，跟前車差 1 秒內，下一圈就能用超車模式，更容易超過去。起跑、安全車後和濕地不開放。電量旁出現「可超車」就是拿到了。</li><li>一定要用過兩種輪胎，否則取消資格。用過雨胎就不受限制。</li><li>平常進站約損失 20 秒，安全車期間只要一半左右。</li><li>小事故會用虛擬安全車：全場減速一到兩圈，差距不變，進站也比較省。</li><li>嚴重事故或雨太大會出紅旗。比賽中斷，可以免費換胎，再重新起跑。</li><li>安全車熄燈進站後，由領先者決定何時加速。過起終點線前不能超車。</li></ul>
  <h2>練習賽</h2><ul><li>每個週末選一個重點：長距離、單圈、熟悉賽道或測試新零件。</li><li>工程師會先選好建議的項目，不想管可以直接去排位。</li><li>衝刺週末練習時間短，效果比較小。</li></ul>
  <h2>輪胎</h2><ul><li>乾胎分 C1 到 C5，C1 最硬、最耐跑，C5 最軟、最快。每站從中選三種當硬胎、中性胎和軟胎，週末頁看得到。</li><li>剛換上的胎是冷的，頭一兩圈比較慢，越硬暖得越久。推進暖得快，安全車期間會變冷。</li><li>正賽的套數有限。排位用過的軟胎只剩舊的，早淘汰的車手反而留著新胎。</li><li>超過壽命還硬撐，每圈都可能爆胎，得慢慢開回維修站。</li></ul>
  <h2>衝刺賽</h2><ul><li>約 100 公里，不強制換胎，前八名得 8、7、6、5、4、3、2、1 分。</li><li>衝刺排位較短，乾地時 SQ1、SQ2 限用中性胎，SQ3 用軟胎。</li><li>衝刺賽名次不影響正賽起跑位置。</li></ul>
  <h2>天氣</h2><ul><li>每一場都有自己的降雨預報，越接近開賽越準，策略能力高的車隊誤差較小。</li><li>起步可以選乾胎或雨胎。雨快到時，用半雨胎起步能省一次進站，但雨沒來會慢很多。</li><li>賽道濕度超過 20% 左右，換半雨胎比較快；超過 75% 左右換全雨胎。</li><li>賽道變乾時，雨胎會快速過熱磨損，要抓準時機換回乾胎。</li><li>雨天沒有兩種輪胎的規定，但比較容易撞車。乾胎硬撐最危險。</li></ul>
  <h2>難度</h2><ul><li>開新賽季時可以選輕鬆、標準或硬派，之後不能改。</li><li>難度影響可動用預算（多或少 20%）、老闆的耐心、對手季中進步的速度，還有天氣預報和策略組的準度。</li><li>三種難度都能拿成就。用硬派跑完一季，圍場通行證會多一個標記。</li></ul>
  <h2>總監代管</h2><ul><li>技術、財務、人事、青訓、社媒和公關，六位總監可以分開交代，隨時收回。</li><li>總監求穩，不會賭大的。想要最好的結果，還是自己來。</li><li>大事、規則改制和車隊難題，仍然由你決定。</li></ul>
  <h2>車隊總部</h2><ul><li>從賽曆頁進入。每季先簽贊助，再安排研發。</li><li>前翼、底板、側箱和明年新車要用風洞時數，名次越後面時數越多，6 月底重算。懸吊、減重和可靠度只花錢。</li><li>FIA 每季評估三次引擎，落後的廠商可以多升級。</li><li>設施要一季以上才完工，但效果永久。</li><li>不想管的事，可以在「總監」頁交給六位總監。</li></ul><h2>引擎合約與自研</h2><ul><li>客戶車隊向原廠買引擎，合約 1 到 3 季，價格在簽約時鎖定。上一季戰績越好的引擎越貴，合作越久折扣越多。</li><li>2029 年底以前每家最多供應 4 隊，2030 年起剩 2 隊。第 12 站後，其他車隊會開始搶名額。</li><li>換新引擎的第一季要磨合，季初每圈多慢約 0.25 秒。</li><li>除了小牛，客戶車隊都能自己造引擎，要 2 到 3 季，期間照付客戶費。</li></ul>
  <h2>車手與人員</h2><ul><li>車手合約到期又沒續約，季末就會離隊。想留人可以自己談，或在他的頁面交給副領隊。人員預設由副領隊續約，也能改成離隊。</li><li>買斷費可以分期，或拿自己的車手去換。</li><li>一年可以申請一次特別預算，條件沒做到可能被撤換。</li><li>先打電話給經紀人，再私下見面，最後到辦公室談合約。每一步至少隔一站。</li><li>當二號或儲備的車手比較願意跳槽；隊上有他不合的人，多半會被拒絕。</li><li>第 10 站以後，其他車隊會開始搶人，也包括你的車手。</li><li>簽約後可以先保密，自己選時間公布。被取代的車手會大受打擊，信任低於 40 的車手也會開得比較慢。</li><li>每位車手都有自己的賽道工程師。工程師越好，那位車手的信任上升越快；也可以對調兩人的搭配。</li></ul>
  <h2>賽道熟練度</h2><ul><li>車手對每條賽道有 0 到 5 星。越熟，排位和正賽越快，也越不容易失誤。街道賽的差距更大。</li><li>每跑完一次就會累積，沒人帶大約 10 年滿星。連續三年沒跑會掉一星，最低留兩星。</li><li>拿手賽道每人最多兩條，會更快，信任也升得更多。新人可以靠好成績開發出來。</li></ul>
  <h2>前輩帶領</h2><ul><li>25 歲以下的年輕車手，隊友是 28 歲以上成長快 30%，35 歲以上快 45%，熟悉賽道也更快。</li><li>兩位都是年輕車手，成長會慢 15%，失誤也多一點。</li><li>好朋友效果更好，不合就沒有幫助。同隊兩季以上，關係可能變好。</li><li>隊上有 35 歲以上的車手，研發失敗率少 2%。</li></ul>
  <h2>人氣、金主與老將</h2><ul><li>帶資車手速度普通，但坐上正式席位，每季都會帶錢進來。金主有滿意度，太低會撤資，滿意會加碼。叫他讓車、拒絕要求都會扣分。</li><li>車手有自己的車迷熱度，越紅的車手帶來越多周邊和贊助收入。叫人氣高的車手讓車，車迷會不高興。</li><li>退休的老將可以請來當青訓教官、車手教練或研發顧問，也可能轉行當總監。</li></ul>
  <h2>判罰</h2><ul><li>賽會會先調查再裁決，大多罰 5 或 10 秒。下次進站先停著受罰，不再進站就加在完賽時間。</li><li>超車時把人擠出賽道或離開賽道，可以馬上把位置還回去，調查就結束。</li><li>超出賽道界線三次會收到黑白旗，第四次罰 5 秒。</li><li>已經退賽的人，改成下一場正賽罰退 3 或 5 位。</li></ul>
  <h2>受傷、處罰與決裂</h2><ul><li>撞車或意外可能讓車手缺席 1 到 5 站，要從儲備、自由身或姊妹隊找人代打。</li><li>裁判會記處罰分，12 個月內滿 12 點要禁賽一站。常超車又不穩定的車手風險最高。</li><li>信任低於 15 又再惡化，車手可能季中就離開。他拿過的積分仍算車隊的。</li></ul>
  <h2>主場與夢想</h2><ul><li>車手看國籍，車隊看國籍，兩者都有主場。主場的好成績和壞成績都會放大；不穩定的車手在家鄉更容易失誤。</li><li>車手比較想去同國籍的車隊，也可能有一支兒時夢想的車隊，打過電話才會知道。</li></ul>
  <h2>Team Radio</h2><ul><li>比賽中車手會用無線電找你，每場最多 5 次。賽前可以切換成只播報、不問你。</li><li>抱怨對手時可以申訴，成立的話對手加罰 5 秒。本季申訴失敗越多次，裁判越不理你。</li><li>車手說車子怪怪的，不一定是真的，工程師也可能看錯。不處理可能會退賽。</li><li>想進站的車手，越穩定、越有經驗就越準。</li><li>每位車手的脾氣不同，有人要聽理由，有人要你直接講，有人吃道歉那一套。</li></ul>
  <h2>信任</h2><p>進站時機抓得準、採納好建議，車手會更信任你。信任太低，他可能拒絕進站或讓車。</p>
  <h2>場外事件與記者會</h2><ul><li>兩站之間會發生一件事，選完才知道結果。有些事之後還有後續。</li><li>董事會太低會被撤換，車迷影響每站收入，士氣影響換胎速度。</li><li>記者會有話題才開。一直打太極，車迷會膩。</li><li>跟對手結怨太深，他們會找你麻煩。</li></ul>
  <h2>車隊難題</h2><ul><li>每支車隊都有自己的難題，會分四章，在接手後的三年內陸續發生，第四年有結局。</li><li>選擇和每年的作風會推動一個指標。結局有三種，沒有標準答案，都會永久改變車隊。</li><li>總部的「難題」頁看得到目前進度和走過的選擇。</li></ul>
  <h2>股權與花錢</h2><ul><li>缺錢時可以賣股份，最多 49%，一年一次。小牛屬於大牛，不能買賣。</li><li>投資基金給的錢多，但每年要分紅，也只看成績。車廠給的少一點，會帶來技術合作，也會管你的車手人選。</li><li>股東的耐心太低，基金會撤資，要你把股份買回來。</li><li>有閒錢可以蓋博物館、周邊店，或辦活動。</li></ul>
  <h2>青訓學院</h2><ul><li>每年可以派一次球探。潛力只是估計，學院等級越高越準。</li><li>學員會從初級、中級一路升到高級方程式。能力 73 以上，就能升上儲備車手。</li><li>畢業的車手前幾年進步特別快。別隊也可能出錢挖他們。</li></ul>
  <h2>領隊生涯</h2><ul><li>你自己也有名聲。成績比期望好就會上升，換車隊也會跟著你。</li><li>季末可能有別隊打來。可以跳槽、帶一位得力助手走，或拿邀約跟老闆談條件。</li><li>領隊有自己的薪水，和車隊的錢分開。可以用來買車隊股份，持有 51% 以上就不會被撤換。</li><li>紀錄簿會記下每一季和你最好的成績。</li></ul>
  <h2>宿敵與領隊圈</h2><ul><li>第 5 站以後，媒體會幫你挑一位宿敵。每一站都會比誰先衝線。</li><li>他會用各種方式找你麻煩，在圍場動態裡回應他。火藥味降得夠低，宿敵也會變朋友。</li><li>第二季起，開季可以打賭。輸的人要做一件丟臉的事。</li><li>其他領隊也會被撤換。交情好的領隊，買斷車手比較便宜。</li></ul>
  <h2>圍場動態</h2><ul><li>每站結束後，媒體、車迷、車手和領隊都會留言。</li><li>你每站可以發一則動態。一直發同一種，效果會變差。</li></ul>
  <h2>季前準備</h2><ul><li>每季開始前，會看到冬季頭條、新車發表、季前測試和戰力評估。不想看可以交給副領隊。</li><li>放話爭冠會提高老闆期望，做到了加分，沒做到季末多扣信任。</li><li>測試重點會影響開季幾站，也決定媒體預測準不準。</li></ul>
  <h2>規則週期</h2><ul><li>2030 年開始，每 5 季規則大改一次，大改後第 3 季會小改。前一年開季就會公布。</li><li>大改時所有賽車重新設計，引擎實力和潛力重抽，車手對新車的適應也不同。強隊可能跌下來。</li><li>大改前一年的第 10 站後，要替新車選一個方向：求穩、押寶，或專攻一項。</li><li>新規則的第一年，常有車隊找到漏洞。可以抗議、照著做，或不管它。FIA 會在第 9 站後裁定。</li></ul>
  <h2>成就與圖片卡</h2><ul><li>成就共 ${ACH.length} 個，每隊 3 個，再加 ${ACH.length-33} 個通用成就。換隊或開新賽季都不會消失，也不影響比賽。</li><li>同一隊完成 1、2、3 個，分別拿到銅、銀、金徽章和稱號。</li><li>在首頁的個人檔案，可以做圍場通行證和車手卡，存成圖片分享。</li><li>比賽結束後，按「戰報圖片」可以把這場的名次、策略和關鍵時刻做成一張圖。</li></ul>
  <h2>電腦快捷鍵</h2><p>空白鍵暫停或繼續；選車隊時用左右方向鍵切換；場外事件按數字鍵選擇。</p>
  <h2>音樂</h2><p>正賽會先播符合當地曲風的音樂，再輪流播其他曲子，最後幾圈會加快。按右上角的音符可以試聽、指定曲目或關掉。</p>
  <h2>製作與授權</h2><p class="dim"><small>賽道輪廓改作自 bacinger/f1-circuits，MIT License，© 2019–2025 Tomislav Bacinger。車手的賽道資歷整理自 F1DB（CC BY 4.0）。河內賽道座標來自 © OpenStreetMap 貢獻者（ODbL），經 huypham85/final-lap（MIT License，© 2026 huypham85）整理。伊戈拉、曼谷、紐澤西依公開配置圖描繪，僅供參考。隊名與隊徽為虛構，配樂為本遊戲原創，樂器取樣來自 MuseScore_General 音色庫（MIT License，© 2000–2002 Frank Wen、2014–2017 Michael Cowgill、2018–2020 S. Christian Collins）。非官方作品，與任何賽事或車隊無關。</small></p></div>`;if(m!=='hist'){const C=$('.cols'),out=[];let s;for(const x of[...C.children]){if(x.tagName==='H2'){s=document.createElement('section');out.push(s)}s.append(x)}C.replaceChildren(...out);C.insertAdjacentHTML('beforebegin',`<div id="iT">${HGRP.map((x,i)=>`<button data-i="${i}">${x[0]}</button>`).join('')}</div>`);$('#iT').onclick=e=>{const b=e.target.closest('button');if(b){AU.fx.sel(4);helpTab(+b.dataset.i)}};helpTab(iTab);$('#iT').insertAdjacentHTML('afterend','<button id="tutR">🎓 再看一次新手引導</button>');$('#tutR').onclick=e=>{e.stopPropagation();save({tut:{}});e.currentTarget.textContent='✓ 回到遊戲就會出現'}}show('info')}
// ---- 選隊 ----
const AB=[['空力','aero'],['底盤','chassis'],['進站','pit'],['策略','strat'],['財力','money'],['底蘊','base']],rk=(t,k)=>1+TEAMS.filter(x=>x[k]>t[k]).length;
const ix=id=>TEAMS.findIndex(t=>t.id===id),buzz=n=>{try{navigator.vibrate?.(n)}catch{}};
function choose(id,dir){const old=sel,same=id===old;sel=id;save({team:id});AU.fx.sel(ix(id));buzz(12);drawPick(same?null:old,dir??(ix(id)<ix(old)?-1:1))}
// 難度：每次開新生涯時選，之後不能改
let dfSel='n';
function dfAsk(){dialog(`帶${tById(sel).name}，選哪一種難度？`,'開始之後不能更改。難度只影響經營和策略組的準度，不會偷偷改變比賽中的車速。',[...['e','n','h'].map(k=>[`${DIFF[k].i} ${DIFF[k].n}`,DIFF[k].t,()=>{dfSel=k;dgAsk()}]),['回去選隊','再看看其他車隊',()=>{}]],1);$('#cd').hidden=true;$$('#dO button')[1].focus()}
let dgSel=0;
function dgAsk(){dialog('經營的事，你想管多少？','隨時可以在總部的「總監」頁更改。',[['🧠 全部自己管','研發、贊助、人員和場外的事都由你決定',()=>{dgSel=0;goPrep()}],['🏁 只玩策略','六位總監處理瑣事，你專心指揮比賽。大事會先問你，也可以再交出去',()=>{dgSel=1;goPrep()}]],0);$('#cd').hidden=true}
function goPrep(){const w=$('#wipe');theme();if(still||!w.hidden){if(still)prep();return}AU.fx.ok();buzz([18,40,30]);w.firstElementChild.src=LOGO[sel].l;w.className='';w.hidden=false;setTimeout(()=>{prep();w.className='out';setTimeout(()=>{w.hidden=true},340)},820)}
function drawPick(old,dir=1){theme();applyW(null);$('#stage').style.background=LOGO[old||sel].bg;$('#stage').className=dir<0?'rev':'';const t=TEAMS.find(t=>t.id===sel),L=LOGO[sel];
  if(!$('#rail').firstChild)$('#rail').innerHTML=TEAMS.map(t=>`<button data-t="${t.id}">${badge(t)}${t.name}</button>`).join('');
  for(const b of $$('#rail button')){const on=b.dataset.t===sel;b.setAttribute('aria-pressed',on);if(on){const r=$('#rail');r.scrollTo({left:b.offsetLeft-r.offsetLeft-r.clientWidth/2+b.clientWidth/2,behavior:still?'auto':'smooth'})}}
  $('#stage').innerHTML=`<div class="bgc"></div><img class="wm" src="${L.s}" alt=""><img class="lk" src="${L.l}" alt=""><div class="bt"><div><h2>${t.name}<small>${t.tier}，${HARD[t.id]}</small></h2><p>${DESC[t.id]}</p></div><div class="nav"><button data-d="-1" aria-label="上一隊">←</button><button data-d="1" aria-label="下一隊">→</button><button class="tcta" id="bGo">帶這隊開始賽季 🏁</button></div></div>`;
  const s=AB.map(a=>[a[0],t[a[1]],rk(t,a[1])]).sort((a,b)=>a[2]-b[2]||b[1]-a[1]),bar=dark(L.bg)||sel!=='dn'?t.color:'#4a6cf0';
  $('#sheet').style.setProperty('--bar',bar);
  $('#sheet').innerHTML=`<section><h3>車隊能力</h3>${hex(t).replace('<svg ','<svg class="hx" ')}<dl><dt>💪 最強</dt><dd>${s[0][0]}，全場第 ${s[0][2]}</dd><dt>⚠️ 最弱</dt><dd>${s[5][0]}，全場第 ${s[5][2]}</dd><dt>⚙️ 引擎</dt><dd>${t.engine}</dd><dt>👔 前任領隊</dt><dd>${BOSS[t.id]}</dd></dl></section>`+DRIVERS.filter(d=>d.team===sel).map(d=>`<section><h3>${d.nat}，${d.age} 歲${d.trait?'，🧠 場上軍師':''}</h3><div class="dn1"><b>${d.name}</b></div><p class="dq">${PER[d.name][0]}<span>${PER[d.name][1]}</span></p>${[['單圈',d.q],['正賽',d.r],['保胎',d.ty],['攻防',d.df],['雨戰',d.wet],['穩定',d.st]].map(x=>`<div class="st1"><span>${x[0]}</span><i><u style="width:${Math.max(4,(x[1]-60)/40*100)}%"></u></i><span class="n">${x[1]}</span></div>`).join('')}<div class="tr1"><span>${d.trust>=75?'🤝 很信任你':d.trust>=60?'👍 願意配合你':'👀 對你有戒心，可能抗命'}</span><span>信任 <b class="n">${d.trust}</b></span></div></section>`).join('');
}
$('#rail').onclick=e=>{const b=e.target.closest('button');if(b)choose(b.dataset.t)};
const turn=d=>choose(TEAMS[(ix(sel)+d+11)%11].id,d);
$('#stage').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='bGo'){const S=season();if(S&&(S.r||S.y>2026)){dialog('要開始新的生涯嗎？',`目前的進度是${tById(S.team).name}，${S.y} 賽季第 ${Math.min(S.r+1,calS(S).length)} 站。開新賽季會蓋掉它，成就和圍場通行證不受影響。`,[['先去備份','到存檔頁，匯出目前的進度',()=>info('save')],[`用${tById(sel).name}重新開始`,'舊的進度會消失',dfAsk],['取消','回去繼續選車隊',()=>{}]],2);$('#cd').hidden=true;return}dfAsk()}else turn(+b.dataset.d)};
addEventListener('keydown',e=>{if(screen==='pick'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}});
function prep(){theme();startSeason(2026)}
// ---- 賽季與賽曆 ----
const NS2=(y,t)=>({y,team:t,r:0,n:0,d:{},pit:{},log:[],we:null,tr:null,dev:newDev()}),season=()=>{const s=load().season;return s&&s.y?s:null};
const calS=S=>S.cal?parCal(S.cal):calOf(S.y);
function startSeason(y,tr,old,mv){const S=NS2(y,sel);S.tr=tr||null;if(old)S.ca=old.ca;{const d=old?old.df:dfSel;if(d&&d!=='n')S.df=d}let nw=[],wA=null;if(old&&mv){const rk=mv.rk;coEnsure(old);wA=winSnap(old);if(old.st)for(const n in old.st){const p=old.pp[n];if(p&&old.st[n].w)p.wn=wnOf(p)+old.st[n].w}{const c=old.pp[DRIVERS[rankD(old)[0].i].name];if(c)c.ch=(c.ch||0)+1}S.w=old.w;S.en=old.en;nw=worldNext(S,old,rk);enYear(S,old);S.dl=old.dl;nw.push(...supplyNext(S,old,rk,!!mv.team));S.pp=old.pp;const rgS=mv.team||S.team;S.team=rgS;nw.push(...regNext(S,old,rk,!!mv.team));nw.push(...dlYear(S,old,rk,!!mv.team));if(mv.team){sel=S.team=mv.team;evInit(S);S.ev.h=old.ev.h;S.exp=clamp(rk[S.team],1,11);const w2=mkNext(S,old,rk,true);applyGrid(S);coInit(S,rk[S.team]);S.co.news=[...nw,...w2]}else{evInit(S,old);S.exp=expNext(S.team,old.x0??old.exp,rk[S.team]);nw.push(...mkNext(S,old,rk,false));nw.push(...dealNext(S,old));coNext(S,old,rk,nw)}{const q=caYear(S,old,rk,mv);S.co.news.push(...q)}achYear(S,old,!!mv.team,mv.vol)}else evInit(S,old);coEnsure(S);if(!old&&dgSel){dgFix(S);for(const x of DGS)dgSet(S,x[0],1);dgSel=0;S.dgn=[]}if(y>2027){const c=nextCal(old&&old.cal||CAL[2027],y,old&&old.chg);S.cal=c.cal;S.chg=[c.inn,c.out,c.join]}
  if(wA){const q=S.co.news;S.co.news=[];S.co.log=[...q.slice().reverse(),...(S.co.log||[])].slice(0,12);winNew(S,wA,mv.rk,!!mv.team,q)}else winNew(S);save({season:S});toCal()}
const outline=id=>{const p=GEOD[id].pts;return'M'+p.map(a=>a.map(v=>Math.round(v)).join()).join('L')+'Z'},shape=(id,w)=>{const g=GEOD[id];return`<svg viewBox="40 0 880 610" aria-hidden="true"><path d="${outline(id)}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round"/><circle cx="${g.line[0]}" cy="${g.line[1]}" r="${w*1.15}" fill="#e10600" stroke="#fff" stroke-width="${w*.3}"/></svg>`};
const bars=t=>t.v.map(v=>`<div class="st1"><span>${v[0]}</span><i><u style="width:${v[1]}%"></u></i><span class="n">${v[1]}</span></div>`).join('');
let calSel=0,galK='hn',galT=0,inGal=false;
// ---- 賽道圖鑑與試跑 ----
const KN={classic:'經典賽道',now:'現有賽道',dream:'夢幻賽道',spare:'候補賽道'},KD={classic:'永遠留在賽曆上',now:'2028 年起可能被換掉，新加入的保護三季',dream:`沒辦成或還在爭取，換站時 ${Math.round(ODDS.dream*100)}% 從這裡抽`,spare:`辦過比賽，換站時 ${Math.round(ODDS.spare*100)}% 從這裡抽`};
const onCal=()=>{const S=season();return(S?calS(S):calOf(2026)).map(c=>c.k)},GAL=()=>{const on=onCal(),K=Object.keys(TRACKS);return['dream','spare','classic','now'].map((g,i)=>[g,i>1?1:0,K.filter(k=>kindOf(k,on)===g)])};
function toGal(){inGal=true;R=null;WE=null;ask=null;theme();AU.rain(0);AU.set('menu');setTrack(galK);drawGal();show('cal')}
function drawGal(){const k=TRACKS[galK],t=TEAMS.find(t=>t.id===sel);$('#cH').textContent='賽道圖鑑';
  $('#cS').innerHTML=`<i class="tg tg-${sel}"></i><div><b>帶${t.name}試跑</b><p>挑一條賽道跑排位和正賽，不計入賽季積分和車手信任</p></div><span class="n">${Object.keys(TRACKS).length}<small> 條</small></span>`;
  $('#cD').innerHTML=`<p class="dim">${KN[kindOf(galK,onCal())]}${k.tag?'，'+k.tag:''}</p><h2>${k.f} ${k.n}</h2><p class="dim">${k.gp}</p>${shape(galK,13)}${k.story?`<p class="sty">${k.story}</p>`:''}<p class="ct">${k.t}</p>${homeTxt(galK)}<div class="bs">${bars(k)}</div><p class="dim n cx">一圈 ${k.km} 公里，正賽 ${k.laps} 圈。進站約損失 ${k.pit} 秒。</p>`;
  $('#bRound').textContent=`試跑${k.n} →`;$('#bFast').hidden=$('#bHq').hidden=$('#bPad').hidden=true;
  $('#cL').innerHTML=`<div class="gt">${['夢幻與候補賽道',`${(season()||{y:2026}).y} 賽曆`].map((n,i)=>`<button data-g="${i}" aria-pressed="${i===galT}">${n}</button>`).join('')}</div>`+GAL().map(g=>`<div class="gg g${g[1]} ${g[1]===galT?'':'off'}" style="--r:${Math.ceil(g[2].length/4)}"><h3>${KN[g[0]]}<small>${g[2].length} 條，${KD[g[0]]}</small></h3>`+g[2].map(i=>{const k=TRACKS[i];return`<button data-k="${i}" aria-pressed="${i===galK}" class="g"><span class="n"></span>${shape(i,26)}<span><b>${k.f} ${k.n}</b><small>${g[1]?k.gp:k.tag||'曾經舉辦'}</small></span></button>`}).join('')+'</div>').join('');$('#cL').className='gal'}
function openTrial(){trk=galK;WE=newWeekend(trk);WE.ex=1;mkRace();drawWk();show('wk')}
function toCal(){inGal=false;const S=season();if(!S){goHome();return}if(!S.mt||!S.ev)evInit(S);if(coEnsure(S))save({season:S});if(S.r<calS(S).length)dgRun(S);if(S.r>=calS(S).length){toFin();return}if(S.pend){toSub();return}if(!S.mt||!S.ev){evInit(S);save({season:S})}if(coEnsure(S))save({season:S});if(S.co.auto&&!S.co.pj.length&&S.r<19){rdAuto(S);if(S.co.pj.length)save({season:S})}if(psOn(S)){toPs();return}{const k=regDue(S)||dlDue(S);if(k){toReg(k);return}}if(evDue(S)){toEv();return}sel=S.team;theme();R=null;WE=null;ask=null;AU.rain(0);AU.set('hq');calSel=Math.min(S.r,calS(S).length-1);setTrack(calS(S)[calSel].k);drawCal(1);show('cal');coNews(S)}
function drawCal(fresh){const S=season(),C=calS(S),end=S.r>=C.length,t=TEAMS.find(t=>t.id===sel),d=rankD(S),T=rankT(S,d),tp=T.findIndex(x=>x.id===sel),N=C[S.r];
  $('#cH').textContent=`${S.y} 賽季`;
  $('#cS').innerHTML=`<i class="tg tg-${sel}"></i><div><b>${t.name}</b><p>${S.n||S.any?`車隊榜第 ${tp+1}，${T[tp].p} 分。${rankA(S).map((x,i)=>[x,i]).filter(x=>x[0].t===sel&&(!x[0].off||S.aw&&S.aw[x[0].n])).map(([x,i])=>`${x.n}第 ${i+1}`).join('、')}`:`賽曆公布了，全季 ${C.length} 站、${C.filter(c=>c.s).length} 個衝刺週末${S.chg?`。新加入：${S.chg[0].map(k=>TRACKS[k].n).join('、')}；離開：${S.chg[1].map(k=>TRACKS[k].n).join('、')}`:''}`}</p></div><span class="n">${S.r}<small> / ${C.length} 站</small></span><i class="pr"><u style="width:${S.r/C.length*100}%"></u></i>`;
  $('#cS').insertAdjacentHTML('beforeend',`<div class="ms"><span>🏛️ 董事會 <b class="n">${Math.round(S.mt.B)}</b></span><span>📣 車迷 <b class="n">${Math.round(S.mt.F)}</b></span><span>🔧 士氣 <b class="n">${Math.round(S.mt.M)}</b></span><span>💰 資金 <b class="n">${mny(S.mt.$)}</b></span></div>`);
  const c=C[calSel],k=TRACKS[c.k];
  $('#cD').innerHTML=`<p class="dim">第 ${c.r} 站，${c.d}${c.s?'，🏃 衝刺週末':''}${CLASSIC.includes(c.k)?'，經典賽道':S.chg&&S.chg[0].includes(c.k)?'，🆕 今年新加入':''}</p><h2>${k.f} ${k.n}</h2><p class="dim">${S.log[calSel]?`🏆 ${S.log[calSel].wn||DRIVERS[S.log[calSel].w].name}奪冠`:k.gp}</p>${shape(c.k,13)}${k.story?`<p class="sty">${k.story}</p>`:''}<p class="ct">${k.t}</p>${homeTxt(c.k)}<div class="bs">${bars(k)}</div><p class="dim n cx">一圈 ${k.km} 公里，正賽 ${k.laps} 圈${c.s?`，衝刺賽 ${k.sprint} 圈`:''}。進站約損失 ${k.pit} 秒。</p>`;
  $('#bRound').textContent=end?`開始 ${S.y+1} 賽季 🏁`:S.we&&S.we.i?`回到${N.r}站週末：${TRACKS[N.k].n} →`:`前往第 ${N.r} 站：${TRACKS[N.k].n} →`;$('#bFast').hidden=end;{const h=$('#bHq'),d=hqTodo(S);h.hidden=false;h.innerHTML=`🏭 總部${d.sp?`<em title="贊助">${d.sp}</em>`:S.r>=8&&d.pp?`<em title="人員">${d.pp}</em>`:d.en?`<em title="引擎">${d.en}</em>`:d.ac?`<em title="青訓">${d.ac}</em>`:d.rd?`<em title="研發">${d.rd}</em>`:''}`;const pd=$('#bPad'),pn=pdTodo(S);pd.hidden=false;pd.innerHTML=`🗞️ 圍場${pn?`<em>${pn}</em>`:wNew(S)?'<em class="dot" aria-label="有新動態"></em>':''}`}
  $('#cL').innerHTML=C.map((c,i)=>{const k=TRACKS[c.k],l=S.log[i];return`<button data-r="${i}" class="${l?'ok':i===S.r?'nx':''}" aria-pressed="${i===calSel}" style="--i:${i}"><span class="n">${c.r}</span>${shape(c.k,26)}<span><b>${k.f} ${k.n}</b><small>${l?l.m.map((p,j)=>p?'P'+p:l.dq&&l.dq[j]?'失格':'退賽').join('、'):`${S.chg&&S.chg[0].includes(c.k)?'🆕 ':''}${c.d}${c.s?'，衝刺':''}${homeMine(sel,c.k)?' 🏠':''}`}</small></span>${l?(l.p?`<span class="n pt">+${l.p}</span>`:''):i===S.r?'<span class="tn">下一站</span>':''}</button>`}).join('');
  $('#cL').className=fresh&&!S.r&&!still?'in':''}
$('#cL').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.g){galT=+b.dataset.g;AU.fx.sel(4);drawGal();return}if(inGal){galK=b.dataset.k;AU.fx.sel(4);setTrack(galK);drawGal()}else{calSel=+b.dataset.r;AU.fx.sel(calSel%11);setTrack(calS(season())[calSel].k);drawCal()}setBg('cal');if(innerWidth<900)$('#cD').scrollIntoView({behavior:still?'auto':'smooth',block:'start'})};
$('#bHq').onclick=()=>{AU.fx.ok();toHq()};
$('#bRound').onclick=()=>{AU.fx.ok();if(inGal)openTrial();else{openRound();drawWk();show('wk')}};
$('#bNextY').onclick=()=>{AU.fx.ok();nextYear()};
$('#bFast').onclick=e=>{const b=e.currentTarget;b.disabled=true;b.textContent='模擬中…';setTimeout(()=>{openRound();for(let n=0;n<4;n++){R.q=newQuali(R);R.phase='q';qAuto(R,R.q);toGrid();R.phase='race';R.kept=true;startRace(R);skipRace();if(WE.i>=WE.S.length)break;mkRace()}b.disabled=false;b.textContent='跳過整站'},60)};
// ---- 年度頒獎典禮 ----
const EXP={sm:1,mg:2,dn:3,ym:4,xn:5,fl:6,wl:7,sh:8,jx:9,fy:10,rw:11};
let finRun=0;const stopFin=()=>{finRun++;$('#cf').hidden=true};
function toFin(){const S=season(),C=calS(S),d=rankD(S),T=rankT(S,d),P=rankP(S),st=i=>S.st&&S.st[DRIVERS[i].name]||{w:0,pd:0,po:0,fl:0,dnf:0,g:0},nm=i=>DRIVERS[i].name,tn=id=>TEAMS.find(t=>t.id===id).name;sel=S.team;theme();R=null;WE=null;ask=null;achSeason(S,d,T,P);
  const c=d[0],cs=st(c.i),ct=DRIVERS[c.i].team,L=LOGO[ct],my=T.findIndex(x=>x.id===sel),W=T[0].id===sel,F=$('#fin');F.style.setProperty('--b',L.bg);F.style.setProperty('--f',L.fg);
  // 主視覺
  $('#fHero').innerHTML=`<b class="yr n" aria-hidden="true">${S.y}</b><img src="${L.s}" alt=""><div><p>${S.y} 年度車手冠軍</p><h1>${nm(c.i)}</h1><p class="fs">${tn(ct)}，<span class="n">${c.p}</span> 分，贏第二名${nm(d[1].i)} <span class="n">${c.p-d[1].p}</span> 分</p><ul>${[['冠軍',cs.w],['頒獎台',cs.pd],['竿位',cs.po],['最快圈',cs.fl]].map(x=>`<li><b class="n" data-b="${x[1]}">${x[1]}</b>${x[0]}</li>`).join('')}</ul></div>`;
  // 車隊冠軍與三甲
  $('#fTop').innerHTML=`<section class="tc" style="--b:${LOGO[T[0].id].bg};--f:${LOGO[T[0].id].fg}"><p>年度車隊冠軍</p><img src="${LOGO[T[0].id].l}" alt="${tn(T[0].id)}"><p><b>${tn(T[0].id)}</b> <span class="n">${T[0].p}</span> 分${W?'，是你的車隊！🎉':''}</p></section><ol class="t3">${d.slice(0,8).map((x,i)=>`<li class="${DRIVERS[x.i].team===sel?'me':''}" style="--w:${Math.max(8,x.p/d[0].p*100)}%;--c:${LOGO[DRIVERS[x.i].team].bg};--i:${i}"><span class="n">${i+1}</span><i class="tg tg-${DRIVERS[x.i].team}"></i><b>${nm(x.i)}</b><u></u><span class="n">${x.p}</span></li>`).join('')}</ol>`;
  // 積分走勢
  const G=S.log.filter(x=>x&&x.tp);$('#fRace').hidden=G.length<3;if(G.length>=3){const nr=innerWidth<700,w=nr?470:dk?780:1000,h=nr?360:dk?500:400,l=8,rr=nr?122:150,tp=16,bt=30,mx=Math.max(...G.at(-1).tp,1),X=k=>l+(w-l-rr)*k/G.length,Y=v=>h-bt-(h-bt-tp)*v/mx,sh=new Set([...T.slice(0,3).map(x=>x.id),sel]),e=[];
    const ln=TEAMS.map((t,i)=>({t,i,on:sh.has(t.id),d:'M'+[0,...G.map(g=>g.tp[i])].map((v,k)=>X(k).toFixed(1)+' '+Y(v).toFixed(1)).join('L'),v:G.at(-1).tp[i]})).sort((a,b)=>(a.t.id===sel)-(b.t.id===sel)||a.on-b.on);
    const lb=ln.filter(x=>x.on).sort((a,b)=>b.v-a.v).map(x=>({...x,y:Y(x.v)}));for(let k=1;k<lb.length;k++)lb[k].y=Math.max(lb[k].y,lb[k-1].y+25);const ov=lb.length?Math.max(0,lb.at(-1).y-(h-bt)):0;if(ov)for(let k=lb.length-1,m=h-bt;k>=0;k--){lb[k].y=Math.min(lb[k].y,m);m=lb[k].y-25}
    // 找出最後一次換人領先
    let sw=0,ld=-1;G.forEach((g,k)=>{const i=g.tp.indexOf(Math.max(...g.tp));if(i!==ld){if(ld>=0)sw=k+1;ld=i}});
    $('#fRace p').textContent=sw?`${tn(TEAMS[ld].id)}在第 ${sw} 站${TRACKS[C[sw-1].k].n}登上榜首，之後沒有再讓出來。`:`${tn(TEAMS[ld].id)}從第一站領先到最後一站。`;
    const step=nr?8:G.length>16?4:2;let ax='';for(let k=1;k<=G.length;k++)if(k===1||k===G.length||k%step===0&&G.length-k>1)ax+=`<text x="${X(k)}" y="${h-8}" text-anchor="middle">${k}</text>`;
    $('#fSvg').innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="各車隊積分走勢">${[.25,.5,.75,1].map(q=>`<path class="gr" d="M${l} ${Y(mx*q)}H${w-rr}"/>`).join('')}${sw?`<path class="sw" d="M${X(sw)} ${tp}V${h-bt}"/>`:''}${ln.map(x=>`<path class="${x.on?'on':'of'} ${x.t.id===sel?'my':''}" pathLength="1" d="${x.d}" style="stroke:${x.on?x.t.color:'#55555f'}"/>`).join('')}${lb.map(x=>`<circle cx="${X(G.length)}" cy="${Y(x.v)}" r="5" fill="${x.t.color}"/><text class="lb ${x.t.id===sel?'my':''}" x="${w-rr+14}" y="${x.y+6}" style="fill:${x.t.color}">${x.t.name} ${x.v}</text>`).join('')}<g class="ax">${ax}</g></svg>`}
  // 你的賽季
  const M=DRIVERS.filter(x=>x.team===sel).map(x=>x.i),df=(S.exp||EXP[sel])-(my+1),V=W?['世界冠軍，是你們！','董事會終於不問預算花到哪去了。']:df>=3?['奇蹟賽季','老闆把這張積分榜裱起來，掛在大廳正中間。']:df>0?['超出預期','老闆難得主動請大家喝咖啡。']:df===0?['交出該有的成績','老闆點了點頭，沒有多說什麼。']:df>-3?['老闆皺眉了','年終檢討會的時間，比平常多排了一小時。']:['老闆想找你談談','只約了你一個人，沒說要談什麼。'];
  let h=[0,0],bs=null,wr=null,out=0,pdm=0,win=0;S.log.forEach((g,k)=>{if(!g)return;const q=g.x?M.map(i=>g.x[i]):g.m;if(g.x){const a=q[0]||99,b=q[1]||99;if(a<b)h[0]++;else if(b<a)h[1]++}out+=q.filter(p=>!p).length;pdm+=q.filter(p=>p&&p<4).length;win+=q.filter(p=>p===1).length;if(!bs||g.p>bs.p)bs={p:g.p,k};if(!wr||g.p<wr.p)wr={p:g.p,k}});
  const race=(x,t)=>`<div class="rc">${shape(C[x.k].k,20)}<p>${t}<b>${TRACKS[C[x.k].k].n}</b><span class="n">+${x.p} 分</span></p></div>`,H=Math.max(1,h[0]+h[1]);
  $('#fMe').innerHTML=`<div class="vd"><i class="tg tg-${sel}"></i><p>${tn(sel)}，車隊榜第 <b class="n">${my+1}</b>，<span class="n">${T[my].p}</span> 分</p><h2>${V[0]}</h2><p>${V[1]}</p>${winMy(S)?`<p class="prd">📰 媒體賽前看你第 <b class="n">${winMy(S)}</b>，你拿了第 <b class="n">${my+1}</b>${winMy(S)-my-1>=3?'，賽評們正在刪文。':winMy(S)-my-1>0?'，比預期好。':winMy(S)===my+1?'，被他們猜中了。':'，他們說早就看出來了。'}${S.ps.de===0?my+1<=S.exp?'開季放的話，你做到了。':'開季放的話，沒有做到。':''}</p>`:''}</div><div class="nm3">${[['冠軍',win],['頒獎台',pdm],['退賽',out]].map(x=>`<p><b class="n">${x[1]}</b>${x[0]}</p>`).join('')}</div>${h[0]+h[1]?`<div class="hh"><p>隊友對決，誰先衝線</p><div><b>${nm(M[0])}</b><span class="n">${h[0]}</span><i><u style="width:${h[0]/H*100}%"></u></i><span class="n">${h[1]}</span><b>${nm(M[1])}</b></div></div>`:''}${bs?`<div class="rr">${race(bs,'最棒的一站')}${race(wr,'最慘的一站')}</div>`:''}`;
  // 年度之最
  const top=(f,m)=>{const a=d.map(x=>[x.i,f(st(x.i))]).sort((a,b)=>b[1]-a[1])[0];return a&&a[1]>0?[a[0],m(a[1])]:null},A=[['竿位王',top(x=>x.po,v=>v+' 次')],['最快圈王',top(x=>x.fl,v=>v+' 次')],['最會搶位',top(x=>x.g,v=>`總共前進 ${v} 名`)],['年度最衰',top(x=>x.dnf,v=>`退賽 ${v} 次`)]].filter(x=>x[1]);
  $('#fAw').innerHTML='<h2>年度之最</h2><dl>'+A.map(x=>`<dt>${x[0]}</dt><dd><i class="tg tg-${DRIVERS[x[1][0]].team}"></i><b>${nm(x[1][0])}</b><span>${x[1][1]}</span></dd>`).join('')+`<dt>最速換胎獎</dt><dd><i class="tg tg-${P[0].id}"></i><b>${tn(P[0].id)}</b><span>${P[0].p} 分</span></dd></dl>`;
  // 贏家牆
  const wc={};S.log.forEach(g=>{if(g){const k=g.wn||nm(g.w);wc[k]=(wc[k]||0)+1}});$('#fWall p').textContent=`${Object.keys(wc).length} 位車手贏過比賽。顏色是贏家的車隊。`;
  $('#fW').innerHTML=S.log.map((g,k)=>{const t=DRIVERS[g.w].team;return`<li class="${t===sel?'me':''}" style="--c:${TEAMS.find(x=>x.id===t).color};--i:${k}">${shape(C[k].k,24)}<b>${g.wn||nm(g.w)}</b><small>${TRACKS[C[k].k].n}</small></li>`}).join('');
  $('#bNextY').textContent=`開始 ${S.y+1} 賽季 🏁`;finP(0);show('fin');AU.set('win');AU.fx.crowd(.6);if(W||DRIVERS[c.i].team===sel)AU.fx.fan();confetti([L.bg,LOGO[T[0].id].bg,'#fff','#ffd23f'])}
// 電腦版的典禮分四幕，手機維持往下捲
const FP=['車手冠軍','車隊與走勢','你的賽季','贏家牆'];let fp=0;
function finP(i){fp=Math.max(0,Math.min(3,i));$('#fin').dataset.p=fp;$('#fNav').innerHTML=`<button data-f="${fp-1}" ${fp?'':'disabled'} aria-label="上一幕">←</button>${FP.map((n,k)=>`<button data-f="${k}" aria-pressed="${k===fp}">${n}</button>`).join('')}<button data-f="${fp+1}" class="go" ${fp<3?'':'hidden'}>${FP[fp+1]||''} →</button>`}
$('#fNav').onclick=e=>{const b=e.target.closest('button');if(b){AU.fx.sel(+b.dataset.f*3);finP(+b.dataset.f)}};
addEventListener('keydown',e=>{if(screen==='fin'&&dk&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();finP(fp+(e.key==='ArrowLeft'?-1:1))}});
function confetti(col){const v=$('#cf');if(still){v.hidden=true;return}const id=++finRun,g=v.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1),W=v.width=innerWidth*dpr,H=v.height=innerHeight*dpr;v.hidden=false;
  const p=Array.from({length:innerWidth<700?70:150},()=>({x:Math.random()*W,y:-Math.random()*H*.9,s:(5+Math.random()*7)*dpr,v:(120+Math.random()*170)*dpr,a:Math.random()*6,r:(Math.random()-.5)*7,w:Math.random()*6,c:col[Math.floor(Math.random()*col.length)]}));let t0=performance.now();
  (function f(n){if(id!==finRun)return;const dt=Math.min(.05,(n-t0)/1000);t0=n;g.clearRect(0,0,W,H);let on=0;for(const q of p){q.y+=q.v*dt;q.a+=q.r*dt;q.w+=dt*2;q.x+=Math.sin(q.w)*26*dpr*dt;if(q.y<H+20)on++;g.save();g.translate(q.x,q.y);g.rotate(q.a);g.scale(1,Math.cos(q.w*2.300));g.fillStyle=q.c;g.fillRect(-q.s/2,-q.s*.3,q.s,q.s*.6);g.restore()}if(on)requestAnimationFrame(f);else v.hidden=true})(t0)}
$('#bFinC').onclick=async()=>{const S=season(),d=rankD(S),T=rankT(S,d),t=[`《圍場人生》${S.y} 賽季`,`車手冠軍：${DRIVERS[d[0].i].name} ${d[0].p} 分`,`車隊冠軍：${TEAMS.find(x=>x.id===T[0].id).name} ${T[0].p} 分`,`我帶${TEAMS.find(x=>x.id===S.team).name}拿下第 ${T.findIndex(x=>x.id===S.team)+1}`].join('\n');try{await navigator.clipboard.writeText(t);$('#bFinC').textContent='已複製'}catch{$('#bFinC').textContent='無法複製'}setTimeout(()=>$('#bFinC').textContent='複製戰報',1500)};
function openRound(){const S=season(),c=calS(S)[S.r];trk=c.k;WE=S.we&&S.we.trk===trk?S.we:newWeekend(trk,'',c.s);if(!WE.trust)WE.trust=S.tr;S.we=WE;save({season:S});mkRace()}
// 車手頁：拿手、最熟、還不熟的賽道，和帶他的前輩
const skRow=(S,p)=>{skP(p);const C=[...new Set(calS(S).map(c=>c.k))],nm=k=>TRACKS[k].n,s=C.map(k=>[k,starOf(p,k),p.k[k]||0]).sort((a,b)=>b[2]-a[2]),lo=s.filter(x=>x[1]<=1).map(x=>nm(x[0])),M=mentor(S,p.n),pc=v=>`${v>0?'快':'慢'} ${Math.round(Math.abs(v)*100)}%`;
  return`${p.fv.length?`<dt>拿手賽道</dt><dd>${p.fv.map(nm).join('、')}</dd>`:''}<dt>最熟悉</dt><dd>${s[0][1]?`${nm(s[0][0])} ${skSt({...p,fv:[]},s[0][0])}`:'還沒跑過任何一條'}</dd><dt>還不熟</dt><dd>${lo.length?lo.length>3?`${lo.length} 條賽道`:lo.join('、'):'沒有'}</dd>${M?`<dt>隊友帶領</dt><dd class="${M.g<0?'dn':M.g?'up':''}">${M.g<0?`${M.m}也年輕，成長${pc(M.g)}`:M.r===0?`和${M.m}不合，沒有幫助`:M.g?`${M.m}，成長${pc(M.g)}`:`${M.m}，沒有特別影響`}</dd>`:''}`};
const homeTxt=k=>{const h=homeWho(k),L=[...h.t,...h.d];return L.length?`<p class="hmx">🏠 主場：${L.length>4?`${h.t.length} 隊、${h.d.length} 位車手`:L.join('、')}</p>`:''};
function drawWk(){const S=season(),c=WE.ex?null:calS(S)[S.r],k=TRACKS[trk];$('#bWkBack').textContent=c?'看賽曆':'回賽道圖鑑';$('#wkL').src=LOGO[sel].l;setTrack(trk,R.sp);
  $('#wkH').textContent=c?`第 ${c.r} 站 ${k.gp}`:`試跑：${k.gp}`;$('#wkT').textContent=`${k.f} ${k.n}`;
  $('#trks').innerHTML=shape(trk,13);$('#trkI').innerHTML=`<p>${k.t}</p>${homeTxt(trk)}${WE.ex?'':skTx(trk)}${bars(k)}<p class="dim">一圈 ${k.km} 公里，正賽 ${k.laps} 圈。進站約損失 ${k.pit} 秒。</p><p class="cmp"><span>輪胎配方</span>${['H','M','S'].map((t,i)=>`<span>${TY(t)}C${k.c3[i]}</span>`).join('')}<small>${k.c3[0]<2?k.c3[1]>2?'硬胎和中性胎差很多':'傷胎，用偏硬的配方':k.c3[2]>4?'不傷胎，用偏軟的配方':'一般配方'}</small></p>`;
  $('#fmt').textContent=WE.S.length>2?'🏃 衝刺週末':'標準週末';
  {const F=S&&!WE.ex?S.ev.fx.filter(f=>f.k!=='g'||f.v):[];$('#wkF').innerHTML=F.length?'<b>📌 場外影響</b>'+F.map(f=>`<span>${fxTxt(f)}</span>`).join(''):'';$('#wkF').hidden=!F.length}
  $('#fcs').innerHTML=WE.S.map((s,j)=>fcCard(j)).join('');
  const q=WE.S[WE.i].k,sq=q==='sq',pr=S&&!WE.ex&&!WE.i;$('#wkN').textContent=pr?'練習賽要做什麼？':`下一場：${SES[q][0]}`;$('#wkO').className=pr?'pr':'';$('#wkP').hidden=!pr;
  if(pr)prDraw(S);else $('#wkO').innerHTML=[1,2,3].map(n=>`<li><b class="n">${QN()}${n}</b><span>${QS[n].t/60} 分鐘，${n===1?'22 台車，最慢 6 台淘汰':n===2?'16 台車，再淘汰 6 台':'前十名爭竿位'}${sq?n<3?'。乾地限用中性胎':'。乾地用軟胎':''}</span></li>`).join('');
  $('#bQ').textContent=`指揮${SES[q][0]} ⏱️`;$('#bSp').hidden=!sq}
const fcI=p=>p<.2?'☀️':p<.4?'🌤️':p<.6?'🌦️':p<.8?'🌧️':'⛈️',dfS=()=>WE&&WE.ex?1:dfOf(season()).s,fcOf=j=>forecast(WE,j,100-(100-TEAMS.find(t=>t.id===sel).strat)*dfS()+(1-dfS())*12);
// 預報說明文字
function fcT(j){const f=fcOf(j),k=WE.S[j].k,n=f.i>.7?'大雨':f.i>.45?'中雨':'小雨';if(f.p<.3)return f.p<.2?'預計是乾地':'大致乾地，留意變天';
  if(!f.near)return`可能有${n}，時段還抓不準`;
  if(f.q)return`${n}，${f.q.map((w,x)=>`${k==='sq'?'SQ':'Q'}${x+1} ${w?'濕':'乾'}`).join('、')}`;
  return`${n}，${f.a?`約第 ${f.a} 到 ${f.b} 圈`:`起跑就下，約到第 ${f.b} 圈`}${f.n>1?'，之後可能再下':''}`}
function fcCard(j){const s=WE.S[j],f=fcOf(j),on=j===WE.i;return`<div class="fc ${s.done?'ok':on?'on':''}"><span aria-hidden="true">${s.done?'🏁':fcI(f.p)}</span><div><small>${SES[s.k][1]}</small><b>${SES[s.k][0]}</b><p>${s.done||fcT(j)}</p></div>${s.done?'':`<span class="pc n">${Math.round(f.p*100)}%<small>降雨</small></span>`}</div>`}
// 衝刺排位＋衝刺賽共用一場 R，排位賽＋正賽再開一場；信任和車況手感整個週末延續
skCtx=()=>[WE,season(),S=>save({season:S}),hintOff];
// 練習賽：先幫玩家選好工程師的建議，想換再點
const skSt=(p,t)=>{const s=starOf(p,t);return`<span class="skS" role="img" aria-label="${s} 星"><b>${'★'.repeat(s)}</b>${'★'.repeat(5-s)}</span>${isFav(p,t)?'<i class="skF">拿手</i>':''}`};
const skTx=t=>{const S=season();return S&&S.pp?`<p class="skx"><span>熟悉度</span>${S.gd.filter((n,i)=>TEAM0[i>>1].id===S.team).map(n=>`<span>${n} ${skSt(S.pp[n],t)}</span>`).join('')}</p>`:''};
function prDraw(S){const b=praPick(S,WE),on=WE.pr||b,sp=WE.S.length>2;$('#wkP').textContent=`工程師建議${PRA[b][1]}。直接開始排位，就照選好的項目跑。`;
  $('#wkO').innerHTML=Object.entries(PRA).map(([k,x])=>{const no=praNo(S,k,WE);return`<li><button data-pr="${k}" aria-pressed="${k===on}" ${no?'disabled':''}><b>${x[0]} ${x[1]}${k===b?'<i>建議</i>':''}</b><span>${no||praTx(k,sp)}</span></button></li>`}).join('')}
$('#wkO').onclick=e=>{const b=e.target.closest('[data-pr]');if(!b)return;WE.pr=b.dataset.pr;const S=season();S.we=WE;save({season:S});prDraw(S);$(`#wkO [data-pr="${WE.pr}"]`).focus({preventScroll:true})};
function mkRace(){{const s=season();if(s){coEnsure(s)}else applyW(null)}const S=WE.S,i=WE.i,sp=S[i].k==='sq';setTrack(trk,sp);{const Z=WE.ex?null:season();if(Z&&(!Z.mt||!Z.ev||!Z.co)){evInit(Z);coEnsure(Z);save({season:Z})}if(Z&&!Z.dev){Z.dev=newDev();save({season:Z})}R=newRace(sel,{wx:S[i+1].w,qw:S[i].w,dev:Z?dfDev(Z,devAt(Z.dev,Z.r,calS(Z).length),Z.r/Math.max(1,calS(Z).length-1)):null,own:Z?evOwn(Z):null})}
  for(const c of R.cars){if(WE.trust)c.trust=c.trust0=Math.round(WE.trust[c.i]);if(WE.form)c.form=WE.form[c.i]}
  if(!WE.ex)homeRace(R);
  if(!WE.ex)for(const c of mine())if(c.trust<40)c.yr=(c.yr||0)+.035;
  evI=0;ask=null;adv={};want={};hintOff={};const s=TEAMS.find(t=>t.id===sel).strat;for(const c of mine())hintOff[c.i]=Math.round(gauss()*(104-s)/11*(TRACK.part||1)*dfS())}
function nextSes(res){WE.S[WE.i].done=res;WE.i++;WE.trust=R.cars.map(c=>c.trust);WE.form=R.cars.map(c=>c.form)}
function toWk(){theme();AU.set('hq');mkRace();drawWk();show('wk')}
// 罰退：場外事件或規則處分，只用在正賽
function gridPen(){const S=season();if(S&&!WE.ex&&S.gd)for(const c of R.cars){const p=ptOf(S,S.gd[c.i]);c.cl=p>=8?.45:p>=5?.8:1}const F=S&&!WE.ex&&!R.sp?S.ev.fx.filter(f=>f.k==='g'):[];if(!F.length)return;let o=[...R.order];for(const c of R.cars){const f=F.filter(f=>f.i===c.i||f.i<0&&c.mine).reduce((a,f)=>a+f.v,0);if(!f)continue;const k=o.indexOf(c.i);o.splice(k,1);o.splice(Math.min(o.length,k+f),0,c.i);c.penG=f}R.order=o;o.forEach((i,k)=>{R.cars[i].grid=R.cars[i].pos=k+1})}
function toGrid(){AU.rain(0);R.phase='pre';gridPen();{const p=R.cars[R.order[0]];nextSes(`🏆 竿位 ${D(p).name}。你的車：${mine().sort((a,b)=>a.grid-b.grid).map(c=>'P'+c.grid).join('、')}`)}
  for(const c of mine()){const t=startTy(R,c,hintOff[c.i]/4);c.sug=t;c.tyre=t==='D'?(R.sp?'S':startPick(c)):t}AU.set('hq');drawPre();show('pre')}
$('#bQskip').onclick=()=>{R.q=newQuali(R);R.phase='q';qAuto(R,R.q);toGrid()};
$('#bSp').onclick=()=>{R.q=newQuali(R);R.phase='q';qAuto(R,R.q);toGrid();$('#bRskip').onclick()};
$('#bWkBack').onclick=()=>WE.ex?toGal():toCal();
$('#bQ').onclick=()=>{R.q=newQuali(R);R.phase='q';evI=0;$('#radio').innerHTML='';buildSide();show('race');setSpeed(1);AU.set('quali');say(null,'綠燈，維修道開放，'+QN()+'1 開始！',1);paint()};
const lapT=t=>`${Math.floor(t/60)}:${(t%60).toFixed(3).padStart(6,'0')}`,clk=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`,inQ=()=>R&&R.phase==='q',QN=()=>R&&R.sp?'SQ':'Q',RN=()=>R&&R.sp?'衝刺賽':'正賽';
function drawPre(){
  const wt=R.wz>0,f=fcOf(WE.i),jn=WE.i;
  $('#preFc').innerHTML=fcCard(jn)+`<div class="fc on"><span aria-hidden="true">${wt?'💧':'🛣️'}</span><div><small>現在</small><b>${wt?`賽道濕度 ${Math.round(R.wet*100)}%`:'賽道是乾的'}</b><p>${wt?(R.wet>.76?'積水多，全雨胎比較快':'半雨胎比較快'):f.p>=.5&&f.a&&f.a<8?'但是雨可能很快就來':'乾胎比較快'}</p></div></div>`;
  $('#preCars').innerHTML=mine().sort((a,b)=>a.grid-b.grid).map(c=>{const w=wetTy(c.tyre),P=plan(c.tyre,wetTy(c.tyre)?0:c.sets[c.tyre][0]??8,[c.tyre],TRACK.laps,wearF(D(c)),TRACK.pit,lessSet(c.sets,c.tyre)).best,sg=c.sug;let t;
    if(wt)t=`策略組建議${sg==='D'?'乾胎起步，雨快停了，賽道很快會乾':TYRES[sg].n+'起步，等賽道變乾再換'}。`;
    else if(sg!=='D')t=`🎲 賽道還是乾的，但策略組判斷雨馬上到，建議直接用${TYRES[sg].n}起步，省一次進站。`;
    else if(w)t='⚠️ 賽道是乾的，雨胎每圈慢 4 秒以上，磨損也快。雨沒來就虧大了。';
    else if(R.sp)t=c.tyre==='H'?'可以一路跑完，但起步慢，17 圈用不到它的耐磨。':`${TRACK.laps} 圈可以一路跑完，不用進站。${c.tyre==='S'?'前段快，最後幾圈會掉速。':'前段稍慢，後段比較穩。'}`;
    else t=`策略組估計：約第 ${Math.max(5,P.k+hintOff[c.i])} 圈進站換${TYRES[P.next].n}，全場 ${P.stops} 停。`;
    if(!wt&&sg==='D'&&!w&&f.p>=.5)t='🌧️ 預報偏向會下雨。可以先用乾胎跑，等雨來再換雨胎。'+(R.sp?'':'乾地的進站計畫到時會改。');
    return`<section class="c"><p class="dim">第 <span class="n">${c.grid}</span> 位發車${c.penG?`，⚖️ ${c.penG>21?'受罰，最後發車':`罰退 ${c.penG} 位`}`:''}</p><h2>${D(c).name}</h2>${WE.ex||!season()?.pp?'':`<p class="skp">${skSt(season().pp[D(c).name],trk)}</p>`}<div class="tb t5">${['S','M','H','I','W'].map(t=>`<button data-c="${c.i}" data-ty="${t}" aria-pressed="${c.tyre===t}" ${wetTy(t)||c.sets[t].length?'':'disabled'}>${TY(t)}${TYRES[t].n}${wetTy(t)?'':`<small>${setTx(c,t)}</small>`}</button>`).join('')}</div><p class="dim">${t}</p></section>`}).join('');
  $('#grid').innerHTML=R.order.map(i=>R.cars[i]).map(c=>`<li class="${c.mine?'me':''}"><span class="n">${c.grid}</span><i class="tg tg-${DRIVERS[c.i].team}"></i>${D(c).name}<span class="n">${c.qt?lapT(c.qt):'無成績'}</span></li>`).join('');
  $('#preT').innerHTML=shape(TRACK.id,12);
  $('#preH').textContent=`${TRACK.f} ${TRACK.n}${RN()}`;$('#preN').textContent=`${TRACK.laps} 圈。選起步輪胎，乾胎雨胎都可以。`+(R.sp?'衝刺賽不強制換胎，前八名得 8 到 1 分。':'乾地至少要用兩種輪胎，否則取消資格。用過雨胎就不受限制。');$('#bRskip').textContent=`跳過，直接看${RN()}結果`;
  $('#bReal').setAttribute('aria-pressed',real);$('#bRad').textContent=radQ?'📻 無線電：會問我':'📻 無線電：只播報';$('#bRad').setAttribute('aria-pressed',radQ);$('#bTrp').textContent='💬 轉播無線電：'+(trOn?'開':'關');$('#bTrp').setAttribute('aria-pressed',trOn);$('#bTrz').textContent='🔤 中文字幕：'+(trZh?'開':'關');$('#bTrz').setAttribute('aria-pressed',trZh);
}
$('#preCars').onclick=e=>{const b=e.target.closest('button');if(!b)return;R.cars[b.dataset.c].tyre=b.dataset.ty;drawPre()};
$('#bRad').onclick=()=>{radQ=!radQ;save({rq:radQ?1:0});drawPre()};
$('#bTrp').onclick=()=>{trOn=!trOn;save({trp:trOn?1:0});drawPre()};$('#bTrz').onclick=()=>{trZh=!trZh;save({trz:trZh?1:0});trUI();drawPre()};
$('#bReal').onclick=()=>{real=!real;save({real});drawPre()};
$('#bAgain').onclick=()=>{if(WE&&WE.i<WE.S.length)toWk();else if(WE&&WE.ex)toGal();else toCal()};
$('#bRskip').onclick=()=>{R.phase='race';R.kept=true;startRace(R);skipRace()};
function skipRace(){redOn=false;R.auto=true;lamp=0;$('#lights').hidden=true;let n=0;while(!R.over&&n++<60000)step(R,.25);evI=R.events.length;finish()}
$('#bSkip').onclick=()=>{if(ask)return;const q=inQ();dialog(q?'跳到排位結果？':'跳到'+RN()+'結果？','剩下的部分由電腦指揮你的兩台車，跑完直接看結果。',[['跳過','馬上看結果',()=>{if(q){for(const c of R.q.cars)if(c.mine)c.go=[R.q.t-10,Math.min(R.q.t-20,(104*QK())+40)];qAuto(R,R.q);toGrid()}else skipRace()}],['繼續自己指揮','回到剛剛的畫面',()=>{}]],1)};
$('#bStart').onclick=()=>{redOn=false;R.phase='race';evI=0;startRace(R);for(const c of mine())want[c.i]=c.next;$('#radio').innerHTML='';buildSide();show('race');setSpeed(1);lamp=.01;lampN=0;lampHold=.7+Math.random()*1.4;$('#lights').hidden=false;for(const i of $$('#lights i'))i.className='';paint();AU.set('sc')};

// ---- 賽道圖（黑底白線、圓點）----
const cv=$('#map canvas'),cx=cv.getContext('2d');
let vis=[],lamp=0,lampN=0,lampHold=0,names=load().names||'mine',pin=-1;
const lapF=c=>c.p-Math.floor(c.p),dark=h=>{const n=parseInt(h.slice(1),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>125};
function place(c){ // 進站車沿維修道移動
  if(inQ()){const k=Math.min(1,c.tt/c.tn),b=boxU(TEAMS.indexOf(teamOf(c)));return[0,c.st==='fly'?at(k):c.st==='out'?(k<.12?PIT.pt(b+(1-b)*k/.12):at(PIT.pB+(.9999-PIT.pB)*(k-.12)/.88)):k<.88?at(PIT.pA*k/.88):PIT.pt(b*(k-.88)/.12)]}
  const f=lapF(c),b=boxU(TEAMS.indexOf(teamOf(c))),S=b-.2,E=b+.08; // 進站前後都跟實際進度同步，圖上順序才會等於名次
  if(c.pitT>0){const st=c.stopT||2.5,tr=Math.max(1,(c.pit0-st)/2),t=c.pit0-c.pitT;return[1,PIT.pt(t<tr?S+(b-S)*t/tr:t<tr+st?b:b+(E-b)*(t-tr-st)/tr)]}
  if(c.p>0&&c.stops&&c.age===0&&f<PIT.pB)return[1,PIT.pt(E+(1-E)*f/PIT.pB)];
  if(c.pitReq&&c.p>0&&f>PIT.pA)return[1,PIT.pt(S*(f-PIT.pA)/(1-PIT.pA))];
  return[0,at(c.p)]}
function buildMap(){vis=R.cars.map(()=>({k:0,x:0,y:0,ex:0,ey:0,o:0}));pin=-1;
  $('#cam').innerHTML=[['mine','只標我的車'],['top','標出前十名'],['all','標出全部']].map(x=>`<button data-n="${x[0]}">${x[1]}</button>`).join('');setNames(names)}
function setNames(n){names=n;for(const b of $$('#cam button'))b.setAttribute('aria-pressed',b.dataset.n===n)}
$('#bCin').onclick=()=>{const on=$('#race').classList.toggle('cin');$('#bCin').textContent=on?'顯示面板':'隱藏面板';$('#bCin').setAttribute('aria-pressed',on)};
$('#cam').onclick=e=>{const b=e.target.closest('button');if(b){setNames(b.dataset.n);save({names});drawCars()}};
$('#tower').onpointerup=e=>{const l=e.target.closest('li');if(l){const i=+l.dataset.i;pin=pin===i?-1:i;paint();drawCars()}};
// 彎名：找一個不壓到賽道、也不互相重疊的位置，找不到就不顯示
let LF={};function labFit(sm,z,F,dpr){const k=TRACK.id+z.toFixed(3);if(LF[k])return LF[k];const px=v=>v*dpr/z,out=[],bx=[],h=px(sm?11:14);cx.font=`600 ${(sm?10.5:13)*dpr}px ${F}`;
  for(const[t,i,s]of LAB){const w=cx.measureText(t).width/z;let best=null;
    for(const[e,m]of[[s,1],[-s,1],[s,1.7],[-s,1.7]]){const q=off(i,0),n=[Math.sin(q[2])*e,-Math.cos(q[2])*e],d=px(sm?12:20)*m+Math.min(1,Math.abs(n[0])*1.35)*w/2,x=q[0]+n[0]*d-w/2,y=q[1]+n[1]*d;
      if(x<px(3)||x+w>960-px(3)||y<h*.6||y>610-h*.6)continue;let c=1e9;for(let a=0;a<1200;a+=3){const p=G.P[a];c=Math.min(c,Math.hypot(Math.max(x-p[0],0,p[0]-x-w),Math.max(y-h/2-p[1],0,p[1]-y-h/2)))}
      if(c<px(sm?3:6)||bx.some(b=>x<b[0]+b[2]&&x+w>b[0]&&Math.abs(y-b[1])<h))continue;best=[t,x,y];bx.push([x,y,w]);break}
    if(best)out.push(best)}
  if(document.fonts?.status!=='loading')LF[k]=out;return out}
function drawCars(dt=0){
  const cw=cv.clientWidth;if(!cw)return;const dpr=Math.min(3,(devicePixelRatio||1)*(dk?+document.documentElement.style.getPropertyValue('--z')||1:1)),W=Math.round(cw*dpr),H=Math.round(W*610/960);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const z=W/960,sm=cw<600,QQ=inQ(),o=QQ?R.q.order.filter(c=>c.st!=='box'):R.order.map(i=>R.cars[i]),px=v=>v*dpr/z,F="'Titillium Web','Noto Sans TC',sans-serif";
  for(const c of o){const v=vis[c.i];if(c.out){v.o+=dt;if(v.x)continue}
    const[k,q]=place(c);if(k!==v.k&&dt&&v.x){v.ex=v.x-q[0];v.ey=v.y-q[1]}v.k=k;const e=Math.exp(-dt*4);v.ex*=e;v.ey*=e;v.x=q[0]+v.ex;v.y=q[1]+v.ey}
  // 賽道
  cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#000';cx.fillRect(0,0,W,H);cx.setTransform(z,0,0,z,0,0);cx.lineJoin=cx.lineCap='round';
  cx.strokeStyle='#73737d';cx.lineWidth=px(sm?1.5:2.5);cx.stroke(PITP);
  const wt=QQ?R.q.wet:R.wet;cx.strokeStyle=QQ&&R.q.red||!QQ&&redOn?'#ff3b30':!QQ&&(R.sc||R.vsc||R.goLine)?'#ffd23f':wt>.06?`rgb(${255-wt*165|0},${255-wt*75|0},255)`:'#fff';cx.lineWidth=px(sm?3.5:6);cx.stroke(TRK);
  // 分段線、起終點、行進方向
  cx.lineCap='butt';const tick=(p,h,w,col)=>{const q=at(p);cx.save();cx.translate(q[0],q[1]);cx.rotate(q[2]);cx.fillStyle=col;cx.fillRect(-w/2,-h/2,w,h);cx.restore()};
  for(const p of[.315,.66]){tick(p,px(sm?13:20),px(6),'#000');tick(p,px(sm?11:18),px(2),'#b0b0ba')}
  tick(0,px(sm?16:26),px(8),'#000');tick(0,px(sm?16:26),px(sm?3:4),'#e10600');
  {const q=at(.012,-px(sm?11:17));cx.save();cx.translate(q[0],q[1]);cx.rotate(q[2]);cx.fillStyle='#e10600';const a=px(sm?5:7);cx.beginPath();cx.moveTo(a,0);cx.lineTo(-a*.7,-a*.75);cx.lineTo(-a*.7,a*.75);cx.fill();cx.restore()}
  // 彎名
  cx.setTransform(1,0,0,1,0,0);cx.textBaseline='middle';cx.font=`600 ${(sm?10.5:13)*dpr}px ${F}`;cx.fillStyle='#8c8c97';
  for(const[t,x,y]of labFit(sm,z,F,dpr))cx.fillText(t,x*z,y*z);
  // 雨絲
  {const rn=QQ?(R.q.wet>.12?R.q.wet:0):R.rain;if(rn&&!still){const t=performance.now()/1000,n=Math.round((sm?26:60)*(.4+rn));cx.strokeStyle='#8fc4ff66';cx.lineWidth=1.2*dpr;cx.beginPath();for(let i=0;i<n;i++){const x=(i*137.5%100)/100*(W+80)-40,y=((i*61.8%100)/100+t*(1.1+i%5*.12))%1*H,l=(12+i%4*4)*dpr;cx.moveTo(x,y);cx.lineTo(x-l*.22,y+l)}cx.stroke()}}
  // 圓點
  const dot=(x,y,rad,col,ring)=>{cx.beginPath();cx.arc(x,y,rad+(ring?2.5:1.8)*dpr,0,7);cx.fillStyle=ring?'#fff':'#000';cx.fill();if(ring){cx.beginPath();cx.arc(x,y,rad+dpr*.9,0,7);cx.fillStyle='#000';cx.fill()}cx.beginPath();cx.arc(x,y,rad,0,7);cx.fillStyle=col;cx.fill()};
  const mid=(t,x,y,s,col)=>{cx.font=`700 ${s*dpr}px ${F}`;cx.fillStyle=col;cx.fillText(t,x-cx.measureText(t).width/2,y+.06*s*dpr)};
  const lab=[],rs=(sm?4.8:7.5)*dpr,rm=(sm?8.5:12)*dpr;
  for(const c of[...o].reverse().sort((a,b)=>(a.mine||a.i===pin)-(b.mine||b.i===pin))){const v=vis[c.i];if(c.done||c.out&&v.o>5)continue;const X=v.x*z,Y=v.y*z,col=teamOf(c).color;
    if(c.out){cx.globalAlpha=1-v.o/5;cx.strokeStyle='#ff5340';cx.lineWidth=3*dpr;cx.beginPath();for(const s of[1,-1]){cx.moveTo(X-rs,Y-rs*s);cx.lineTo(X+rs,Y+rs*s)}cx.stroke();cx.globalAlpha=1}
    else{const big=c.mine||c.i===pin;if(QQ&&c.st!=='fly'&&!big)cx.globalAlpha=.4;dot(X,Y,big?rm:rs,col,big);cx.globalAlpha=1;if(big)mid(QQ&&c.best>9e8?'–':c.pos,X,Y,sm?11:15,dark(col)?'#000':'#fff')}
    if(c.mine||c.i===pin||names==='all'||names==='top'&&c.pos<=10)lab.push([c,X,Y])}
  if(!QQ&&R.sc&&R.scx>0){const f=R.scx-Math.floor(R.scx),q=R.scp===2&&f>PIT.pA&&f<.95?PIT.pt((f-PIT.pA)/(1-PIT.pA)*PIT.line):at(R.scx),X=q[0]*z,Y=q[1]*z,w=(sm?12:16)*dpr,on=R.scp===1;cx.fillStyle='#000';cx.fillRect(X-w-2*dpr,Y-w*.62-2*dpr,w*2+4*dpr,w*1.24+4*dpr);cx.fillStyle=on?(still||(performance.now()/300|0)%2?'#ffb000':'#ff8000'):'#8c8c97';cx.fillRect(X-w,Y-w*.62,w*2,w*1.24);mid('SC',X,Y,sm?11:14,'#000')}
  // 名字：自動找不重疊的位置
  lab.sort((a,b)=>(b[0].mine||b[0].i===pin)-(a[0].mine||a[0].i===pin)||a[0].pos-b[0].pos);const used=[];
  for(const[c,X,Y]of lab){const big=c.mine||c.i===pin,s=big?(sm?12:15):(sm?10.5:13);cx.font=`700 ${s*dpr}px ${F}`;const t=D(c).name,w=cx.measureText(t).width+12*dpr,h=s*1.5*dpr,g=(big?rm:rs)+5*dpr;
    const P=[[X+g,Y-h/2],[X-g-w,Y-h/2],[X-w/2,Y-g-h],[X-w/2,Y+g],[X+g,Y-g-h],[X-g-w,Y-g-h],[X+g,Y+g],[X-g-w,Y+g]].filter(p=>p[0]>0&&p[1]>0&&p[0]+w<W&&p[1]+h<H);
    const p=P.find(p=>!used.some(q=>p[0]<q[0]+q[2]&&p[0]+w>q[0]&&p[1]<q[1]+q[3]&&p[1]+h>q[1]))||(big?P[0]:null);if(!p)continue;used.push([p[0],p[1],w,h]);
    cx.fillStyle=big?'#fff':'#1b1b1fee';cx.fillRect(p[0],p[1],w,h);cx.fillStyle=teamOf(c).color;cx.fillRect(p[0],p[1],4*dpr,h);cx.fillStyle=big?'#000':'#fff';cx.fillText(t,p[0]+8*dpr,p[1]+h*.54)}
}

// ---- 側欄 ----
function buildSide(){
  $('#race').classList.remove('cin');$('#bCin').textContent='隱藏面板';$('#bCin').setAttribute('aria-pressed',false);
  buildMap();buildTabs();
  if(inQ()){qw={};$('#side').innerHTML=R.q.cars.filter(c=>c.mine).map(c=>{qw[c.i]='S';return`<section class="car" style="--c:${teamOf(c).color}" id="c${c.i}" data-c="${c.i}"><header><b>${D(c).name}</b><span class="dim">信任 <b class="n tr" style="font-size:18px"></b></span><span class="p n"></span></header>
  <div class="m"><span class="st"></span><i><u class="w" style="background:#7cc8ff"></u></i><span class="wt n"></span></div><div class="sec"><i></i><i></i><i></i></div>
  <p class="hint"></p><div class="seg" data-k="risk">${Object.entries(RISK).map(([k,v])=>`<button data-v="${k}">${v.n}</button>`).join('')}</div>
  <div class="pit qp">${['S','U','M','I','W'].map(t=>`<button data-ty="${t}">${TY(QT[t].c)}<span></span></button>`).join('')}<button class="box">出場</button></div></section>`}).join('');return}
  $('#side').innerHTML=mine().sort((a,b)=>a.grid-b.grid).map(c=>`<section class="car" style="--c:${teamOf(c).color}" id="c${c.i}" data-c="${c.i}"><header><b>${D(c).name}</b><span class="dim">信任 <b class="n tr" style="font-size:18px"></b></span><span class="p n"></span></header>
  <div class="m"><span>輪胎</span><i><u class="w"></u></i><span class="wt n"></span></div><div class="m"><span>電量</span><i><u class="b" style="background:#7cc8ff"></u></i><span class="bt n"></span></div>
  <p class="hint"></p>
  <div class="seg" data-k="mode">${[['save','保胎'],['normal','正常'],['push','推進']].map(x=>`<button data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
  <div class="seg" data-k="ers">${[['chg','充電'],['bal','平衡'],['att','攻擊']].map(x=>`<button data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
  <div class="pit">${['S','M','H','I','W'].map(t=>`<button data-ty="${t}" aria-label="下一套${TYRES[t].n}">${TY(t)}<em class="n"></em></button>`).join('')}<button class="box">進站</button></div>
  <button class="yl">讓隊友先過</button></section>`).join('');
}
$('#side').onclick=e=>{const b=e.target.closest('button');if(!b||ask)return;if(inQ()){const c=R.q.cars[b.closest('.car').dataset.c];if(b.parentElement.dataset.k)c.risk=b.dataset.v;else if(b.dataset.ty)qw[c.i]=b.dataset.ty;else qSend(c);paint();return}
  const c=R.cars[b.closest('.car').dataset.c];if(c.out||c.done)return;
  const k=b.parentElement.dataset.k;
  if(k)c[k]=b.dataset.v;
  else if(b.dataset.ty){want[c.i]=b.dataset.ty;if(c.pitReq)c.pitReq=b.dataset.ty}
  else if(b.classList.contains('box')){if(c.pitReq){c.pitReq=null;say(c,'收到，留在場上。',0,'Copy. Staying out.')}else orderPit(c,want[c.i])}
  else if(b.classList.contains('yl'))orderYield(c);
  paint()};
function trust(c,n,why){if(!n)return;if(n>0&&c.fav)n++;c.trust=clamp(c.trust+n,0,100);c.hist2=(c.hist2||[]).concat([[n,why]])}
const me=c=>D(c).name==='林北'?'林北':'我';
function orderPit(c,ty,force){
  const g=regret(R,c,ty),r=g.r;
  if(!force&&(c.refAt===undefined||c.lap-c.refAt>5)&&rnd()<refuseP(c.trust)){c.refAt=c.lap;R.rf=(R.rf||0)+1;
    dialog(`😤 ${D(c).name}不想進站`,`「${me(c)}的輪胎還撐得住，讓${me(c)}留在場上！」目前信任 ${c.trust}。`,[
      ['尊重他，先不進站','他會照自己的判斷繼續跑',()=>{if(r<1.5){trust(c,2,'抗命後發現你是對的');say(c,'好像真的該進站……下次聽你的。',0,'Maybe I should have boxed... I\'ll listen next time.')}else{trust(c,1,'你尊重他的判斷，而且他是對的');say(c,'謝謝，節奏還不錯。',0,'Thanks. The pace is good.')}}],
      ['強制進站','信任 −4',()=>{trust(c,-4,'強制進站');orderPit(c,ty,1)}]],0);return}
  c.reg=r;c.pitReq=ty;say(c,`收到，這圈進站換${TYRES[ty].n}。`,0,'Copy. Box this lap.')}
function orderYield(c){const m=mate(c),gap=(c.p-m.p)*TRACK.base;
  if(m.out||c.pitT||m.pitT||gap<0||gap>4){say(null,`${D(m).name}不在${D(c).name}後方 4 秒內，現在不能換位。`);return}
  R.yo=(R.yo||0)+1;if(rnd()<refuseP(c.trust)+(c.pos<=3?.25:.05)){R.rf=(R.rf||0)+1;trust(c,-2,'拒絕讓車');say(c,'不要，他有本事就自己超過來！',1,'No. If he\'s faster, he can pass me!');return}
  c.yield=true;(R.yl||=[]).includes(D(c).name)||R.yl.push(D(c).name);trust(c,-6,'被要求讓車');trust(m,1,'車隊讓你先過');raYield(c)}
let page=0,lock=load().lock===undefined?-1:load().lock,pageT=0,qw={};
// 正賽比照轉播
let posL={};
const TABS=()=>inQ()?[['最快圈','最快圈速，與第一名相差','最快圈速'],['分段','三個分段：紫最快、綠個人最佳、黃較慢','分段表現'],['輪胎','輪胎與目前狀態','輪胎與狀態']]:[['間隔','與前一台車相差（秒）','與前車差距'],['領先','與第一名相差（秒）','與第一名差距'],['升降','跟起跑相比的名次','名次升降'],['進站','進站次數','進站次數'],['輪胎','用過的輪胎與胎齡','輪胎與胎齡'],['圈速','上一圈圈速，紫色是全場最快','上一圈圈速']],SEQ=()=>[0,1,0,2];
// 轉播的排法：平常是間隔，第 2 圈看升降，逢 5 看領先差距，逢 7 看輪胎，逢 10 看進站；起跑前看起步輪胎
const lapPg=()=>{const l=(R.lead||0)+1,k=l%10;return lamp||!R.time?4:R.sc||redOn?0:l===2?2:k===5?1:k===7?4:k===0?3:0};let seq=0;
function buildTabs(){if(lock>=TABS().length)lock=-1;seq=0;pageT=0;page=lock>=0?lock:0;$('#tabs').innerHTML='<button class="ar" data-d="-1" aria-label="上一種數據" title="上一種數據"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><b id="tt" aria-live="off"></b><button class="ar" data-d="1" aria-label="下一種數據" title="下一種數據"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><button class="ic" data-d="0" aria-label="自動輪播"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a8 8 0 0 1 14-4.500L20 9M20 4v5h-5M20 13a8 8 0 0 1-14 4.500L4 15M4 20v-5h5"/></svg></button>';tabUI()}
function tabUI(){const t=TABS()[page],e=$('#tt'),a=$('#tabs .ic');e.textContent=t[2];e.title=t[1];a.setAttribute('aria-pressed',lock<0);a.title=lock<0?'自動輪播中，點一下停在這一種':'自動輪播'}
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=+b.dataset.d,n=TABS().length;if(d)lock=page=(page+d+n)%n;else lock=lock<0?page:-1;pageT=0;save({lock});tabUI();paint()};
const row=(c,i,out,d,cls)=>`<li data-i="${c.i}"${/fa /.test(cls)?' title="目前全場最快圈"':''} class="${c.i===pin?'pin':''} ${c.mine?'me':''} ${out?'out':''} ${cls}"><span class="n">${out===true?'—':i+1}</span><i class="tg tg-${DRIVERS[c.i].team}"></i><span>${D(c).name}${c.pd||c.pen?`<em class="pz n" title="罰秒">+${c.pd||c.pen}</em>`:''}${/fa /.test(cls)?'<u></u>':''}</span><span class="d">${d}</span></li>`;
const ST={box:'車庫',out:'出場圈',fly:'飛馳圈',in:'回場'};
function paintQ(){const Q=R.q,K=QS[Q.seg].keep,o=Q.order;wxChip(Q.wet,Q.wet>.12,'');$('#lap').textContent=`${QN()}${Q.seg}　${clk(Math.ceil(Q.t))}`;
  const f=$('#flag');f.className=Q.red?'red':Q.t<=0?'end':'';f.classList.toggle('gr',!Q.red&&Q.t>0);f.textContent=Q.red?'紅旗，計時暫停':Q.t<=0?'方格旗':'綠旗';
  const P=o[0].best;
  $('#tower ol').innerHTML=o.map((c,i)=>{let d;const has=c.best<9e8;
    if(c.out)d=`<small>${QN()}${c.out} 淘汰</small>`;
    else if(page===1){const s=c.st==='fly'?c.sec:c.secs;d=`<span class="sx">${[0,1,2].map(k=>`<i class="s${s?s[k]:0}"></i>`).join('')}</span>`}
    else if(page===2)d=`<small>${c.wreck?'撞車':ST[c.st]}</small>${TY(QT[c.ty].c)}`;
    else d=`<span class="n">${c.st==='fly'&&!has?'計時中':!has?'—':i?'+'+(c.best-P).toFixed(3):lapT(c.best)}</span>`;
    return row(c,i,c.out,d,(K&&i===K?'cut ':'')+(K&&i>=K&&!c.out?'risk':''))}).join('');
  const live=o.filter(c=>!c.out),line=K&&live[K]?live[K].best:9e9,safe=K&&live[K-1]?live[K-1].best:9e9;
  for(const c of Q.cars.filter(c=>c.mine)){const e=$('#c'+c.i),q=s=>e.querySelector(s),has=c.best<9e8;
    q('.p').textContent=has||c.out?'P'+c.pos:'—';q('.tr').textContent=R.cars[c.i].trust;q('.st').textContent=ST[c.st].slice(0,2);q('.w').style.width=(c.st==='box'?0:Math.min(100,c.tt/c.tn*100))+'%';q('.wt').textContent=has?lapT(c.best):'無成績';
    const s=c.st==='fly'?c.sec:c.secs;e.querySelectorAll('.sec i').forEach((x,k)=>x.className='s'+(s?s[k]:0));
    for(const s of e.querySelectorAll('.seg button')){s.setAttribute('aria-pressed',c.risk===s.dataset.v);s.disabled=c.out||c.wreck||c.st==='fly'}
    const wq=Q.wet>.12;if(wq&&!wetTy(qw[c.i])&&!c.wq){qw[c.i]=Q.wet>.76?'W':'I'}if(!wq&&wetTy(qw[c.i]))qw[c.i]='S';c.wq=wq;if(R.sp&&!wq)qw[c.i]=Q.seg<3?'M':qw[c.i]==='M'?'S':qw[c.i];if(qw[c.i]==='S'&&!c.S)qw[c.i]=c.U?'U':'M';if(qw[c.i]==='U'&&!c.U)qw[c.i]=c.S?'S':'M';
    for(const s of e.querySelectorAll('.pit [data-ty]')){const t=s.dataset.ty;s.setAttribute('aria-pressed',qw[c.i]===t);s.lastChild.textContent=t==='S'?`新 ×${c.S}`:t==='U'?`舊 ×${c.U}`:t==='M'?'中性':t==='I'?'半雨':'全雨';s.hidden=wq?t==='U'||t==='M':wetTy(t)||R.sp&&(Q.seg<3?t!=='M':t==='M');s.disabled=c.out||c.wreck||t==='S'&&!c.S||t==='U'&&!c.U}
    const can=c.st==='box'&&!c.out&&!c.wreck&&!Q.red&&Q.t>(104*QK())+3&&Q.run,bx=q('.box');bx.disabled=!can;bx.textContent=c.out?'淘汰':c.st==='box'?'出場':ST[c.st];
    let h='',bad=0;if(c.out)h=`${QN()}${c.out} 淘汰，第 ${c.pos} 位發車`;else if(c.wreck)h='車損太重，這節排位不能再跑';else if(c.st==='out')h=`${clk(c.tn-c.tt)} 後開始計時`;else if(c.st==='fly')h='飛馳圈進行中';else if(c.st==='in')h='回車庫換胎';
    else if(Q.t<=(104*QK())+3)h='時間不夠再跑一圈了';else if(Q.t<(104*QK())+75){h='最後機會，再不出場就來不及了';bad=!K||c.pos>K-3}else if(!has)h='還沒有成績，先跑一圈保底';
    else if(!K)h=c.pos===1?'目前竿位':`離竿位 ${(c.best-P).toFixed(3)} 秒`;else if(c.pos>K){h=`淘汰區，離安全線 ${(c.best-safe).toFixed(3)} 秒`;bad=1}else h=line<9e8?`比淘汰線快 ${(line-c.best).toFixed(3)} 秒`:'暫時安全';
    q('.hint').textContent=h;q('.hint').className='hint'+(bad?' bad':'')}mbUI()}
function qSend(c){const t=qw[c.i];if(qGo(R,R.q,c,t,c.risk))say(R.cars[c.i],`出場，${QT[c.ty].n}，${RISK[c.risk].n}跑。`)}
function handleQ(e){const Q=R.q,c=e.c!==undefined?Q.cars[e.c]:null,m=c&&c.mine,rc=c&&R.cars[c.i];
  if(e.type==='flag')say(null,'🏁 方格旗！已經開始飛馳圈的車可以跑完。',1);
  else if(e.type==='crash'){say(null,`💥 ${D(c).name}撞車，這節排位結束了。`,1);AU.fx.crash()}
  else if(e.type==='red'){say(null,'🚩 紅旗！計時暫停，所有車回維修道。',1);AU.fx.sc()}
  else if(e.type==='green'){say(null,'🟢 維修道重新開放，計時繼續。',1);AU.fx.green()}
  else if(e.type==='late'&&m){say(rc,'來不及開始計時圈，時間到了……',1);trust(rc,-3,`${QN()}${Q.seg} 太晚出場`)}
  else if(e.type==='lap'){if(m){say(rc,e.del?`${e.note}。`:`${lapT(e.t)}，${e.pb?`目前 P${e.pos}`:'沒有更快'}${e.note?`，這圈${e.note}`:''}。`,e.pole);e.pole?AU.fx.best():e.pb&&!e.del?AU.fx.good():AU.fx.bad()}
    else if(e.pole)say(null,`${D(c).name}暫居第一，${lapT(e.t)}。`)}
  else if(e.type==='end'){const M=Q.cars.filter(c=>c.mine),alive=M.filter(c=>!c.out),s=e.seg;
    for(const c of M)if(c.out===s&&c.runs<(R.sp?1:2)&&!c.wreck)trust(R.cars[c.i],-3,`${QN()}${s} 只跑了 ${c.runs} 次就淘汰`);
    if(s===3)for(const c of M)if(c.pos===1&&!c.out)trust(R.cars[c.i],3,'拿下竿位');
    const tx=M.filter(c=>!c.out||c.out===s).map(c=>`${D(c).name} P${c.pos}${c.best<9e8?`（${lapT(c.best)}）`:'（無成績）'}${c.out?'，淘汰':s<3?'，晉級':''}`).join('；')||'你的兩台車都已經淘汰。';
    if(s===3)dialog(M.some(c=>c.pos===1)?'🏆 竿位！':'排位賽結束',tx,[['看發車順序',`選${RN()}起步輪胎`,toGrid]],0);
    else{const nx=[`前往 ${QN()}${s+1}`,alive.length?`前 ${QS[s+1].keep||1} 名${s+1===3?'是竿位':'晉級 '+QN()+'3'}`:'繼續看其他車跑',()=>{qNext(R,Q);say(null,`${QN()}${s+1} 開始！`,1);AU.fx.green();for(const c of M)c.risk='norm'}],sk=['跳過剩下的排位','電腦接手，直接看結果',()=>{qAuto(R,Q);toGrid()}];dialog(`${QN()}${s} 結束`,tx,alive.length?[nx,sk]:[sk,nx],0)}}
}
function qRemind(){const Q=R.q,K=QS[Q.seg].keep;if(Q.warn===Q.seg||Q.red||!Q.run||Q.t>(104*QK())+66||Q.t<(104*QK())+20)return;Q.warn=Q.seg;
  const a=Q.cars.filter(c=>c.mine&&c.st==='box'&&!c.out&&!c.wreck);if(!a.length)return;const go=l=>()=>{for(const c of l)qSend(c)},op=[];
  if(a.length>1)op.push(['兩台都出場','用目前選好的輪胎和跑法',go(a)]);for(const c of a)op.push([`${a.length>1?'只讓':'讓'}${D(c).name}出場`,`${QT[qw[c.i]].n}，${RISK[c.risk].n}`,go([c])]);op.push(['留在車庫','省下輪胎',()=>{}]);
  dialog(`⏱️ ${QN()}${Q.seg} 剩 ${clk(Q.t)}，最後一次出場機會`,a.map(c=>`${D(c).name} ${c.best<9e8?'P'+c.pos:'無成績'}${K&&c.pos>K?'，在淘汰區':''}`).join('；'),op,0)}
function wxChip(w,rain,fc){const e=$('#wx');e.innerHTML=`<span aria-hidden="true">${rain?'🌧️':w>.06?'💧':fc?'🌦️':'☀️'}</span><span>${w>.03||rain?`濕度 <b class="n">${Math.round(w*100)}%</b>`:fc||'乾地'}</span>`;AU.rain(rain?.4+.6*(rain===true?w:rain):0)}
function paint(){
  if(inQ())return paintQ();
  const lead=R.cars[R.order[0]];$('#lap').textContent=`第 ${Math.min(TRACK.laps,Math.max(1,R.lead+1))} / ${TRACK.laps} 圈`;
  {const l=R.time/TRACK.base,e=R.wx.ev.find(e=>e.f&&e.s>l);wxChip(R.wet,R.rain,e?`約 ${Math.max(1,Math.round(R.fcn-(l-R.fct)))} 圈後有雨`:'')}
  const f=$('#flag');f.className=R.flag?'end':redOn?'red':R.sc||R.vsc||R.goLine?'sc':'';f.classList.toggle('gr',!redOn&&!R.flag&&!R.sc&&!R.vsc&&!R.goLine);f.textContent=R.flag?'方格旗':redOn?'紅旗':R.vsc?mb?'VSC':'虛擬安全車':R.scp===2?mb?'SC 進站':'安全車本圈進站':R.sc?`安全車，剩 ${Math.max(1,R.scEnd-R.lead)} 圈`:R.goLine?'過線前禁止超車':'綠旗';
  const o=R.order.map(i=>R.cars[i]),FL=(R.lead||0)>1?o.filter(c=>c.best<900&&!c.dq).sort((x,y)=>x.best-y.best)[0]:null,nT=performance.now();if(posL.R!==R)posL={R};
  o.forEach((c,i)=>{const q=posL[c.i];if(!q)posL[c.i]={p:i,t:0,d:0};else if(q.p!==i){q.d=q.p-i;q.p=i;q.t=c.out?0:nT}});
  $('#tower ol').innerHTML=o.map((c,i)=>{const a=page===1?o[0]:o[i-1];let g=c.out?c.why:c.pitT>0?'進站':c.done&&(!a||a.done)?(i?'+'+Math.max(0,c.fin+c.pen-a.fin-a.pen).toFixed(1):'完賽'):i===0?'領先':a.done?'':(d=>d>TRACK.base-2?`+${Math.floor(d/TRACK.base)||1} 圈`:'+'+d.toFixed(page===1&&d>=100?0:1))(Math.max(0,a.p-c.p)*TRACK.base);
    const mv=c.grid-(i+1),nmO=lock<0&&(R.sc||redOn)&&!c.out&&!c.done&&!(c.pitT>0),d=nmO?TY(c.tyre):page===2&&!c.out?`<span class="n ${mv>0?'up':mv<0?'dn':''}">${mv>0?'▲ '+mv:mv<0?'▼ '+-mv:'—'}</span>`:page===3&&!c.out?`<span class="n">${c.pitT>0?'進站中':c.stops+' 停'}</span>${TY(c.tyre)}`:page===4&&!c.out?`${c.used.slice(-4).map(TY).join('')}<small class="n" style="flex:none;min-width:42px;white-space:nowrap">${c.age} 圈</small>`:page===5&&!c.out&&!c.done?`<span class="n ${FL&&c.last&&c.last===FL.best?'pu':''}">${c.pitT>0?'進站':c.last?lapT(c.last):'—'}</span>${TY(c.tyre)}`:`<span class="n ${c.pitT>0&&!c.out?'pi':''}" style="font-size:${c.out?13:15}px">${g}</span>${TY(c.tyre)}`;
    const q=posL[c.i];return row(c,i,c.out,d,(FL===c?'fa ':'')+(q.t&&nT-q.t<3000?q.d>0?'gu':'gd':''))}).join('');
  for(const c of mine()){const e=$('#c'+c.i),q=s=>e.querySelector(s);
    q('.p').textContent=c.out?'退賽':'P'+c.pos;q('.tr').textContent=c.trust;
    const w=clamp(1-c.wear/(lifeOf(c.tyre)*1.1),0,1);q('.w').style.width=w*100+'%';const cold=(c.hot??1)<.8&&!c.pitT;q('.w').style.background=c.punc?'#ff5340':cold?'#7cc8ff':w>.45?'#8fe3a8':w>.2?'#ffd23f':'#ff5340';q('.wt').textContent=c.punc?'爆胎':`${TYRES[c.tyre].n} ${cold?'偏冷':c.age+' 圈'}`;
    q('.b').style.width=c.bat+'%';q('.b').style.background=c.om?'#35e07a':'#7cc8ff';q('.bt').textContent=(c.om?'可超車 ':'')+Math.round(c.bat)+'%';q('.bt').style.color=c.om?'#6bffa3':'';
    for(const s of e.querySelectorAll('.seg button'))s.setAttribute('aria-pressed',c[s.parentElement.dataset.k]===s.dataset.v);
    want[c.i]=okTy(c,want[c.i]||'M');for(const s of e.querySelectorAll('.pit [data-ty]')){const t=s.dataset.ty;s.setAttribute('aria-pressed',want[c.i]===t);if(!wetTy(t)){const x=c.sets[t];s.disabled=!x.length;s.title=`${TYRES[t].n} C${cmpN(t)}，${setTx(c,t)}`;s.lastChild.textContent=x.length?x[0]?'舊':'×'+x.filter(v=>!v).length:'0'}}
    const b=q('.box');b.textContent=c.pitT>0?'進站中':c.pitReq?'取消進站':'進站';b.classList.toggle('on',!!c.pitReq);
    const off=c.out||c.done;for(const s of e.querySelectorAll('button'))s.disabled=off||(c.pitT>0&&s.closest('.pit'));
    const h=q('.hint');h.className='hint';h.textContent=off?(c.out?c.why:'已完賽'):c.hint||'';
    if(!off&&oneTy(c)&&TRACK.laps-c.lap<=14){h.className='hint bad';h.textContent='還沒換過輪胎種類，不進站會被取消資格'}}
  mbUI()
}
function say(c,t,big,en){if(c)AU.fx.radio();const p=document.createElement('p');if(big)p.className='big';const m=document.createElement('time');m.textContent=inQ()?`${QN()}${R.q.seg} ${clk(R.q.t)}`:'第 '+Math.min(TRACK.laps,(R.lead||0)+1)+' 圈';p.append(m);if(c){const b=document.createElement('b');b.textContent=D(c).name;b.style.cssText='border-left:5px solid '+teamOf(c).color+';padding-left:7px';p.append(b)}if(en){const a=document.createElement('span'),z=document.createElement('span');a.className='en';z.className='tz';a.textContent=`"${en}"`;z.textContent=t;p.append(a,z)}else p.append(t);$('#radio').prepend(p);while($('#radio').childElementCount>60)$('#radio').lastChild.remove()}

// ---- 決定視窗 ----
function dialog(t,p,opts,def){if(trT)trHide();ask={opts,def,left:10};$('#dlg').className='';$('#dT').textContent=t;$('#dP').textContent=p;$('#dO').innerHTML=opts.map((o,i)=>`<button data-o="${i}"><b>${o[0]}</b><small>${o[1]}</small></button>`).join('');$('#cd').hidden=!real;$('#dlg').hidden=false;$('#dO button').focus()}
function answer(i){const a=ask;if(!a)return;ask=null;$('#dlg').hidden=true;last=0;a.opts[i][2]();if(R&&!ask&&screen==='race')paint()}
$('#dO').onclick=e=>{const b=e.target.closest('button');if(b)answer(+b.dataset.o)};

// ---- 每圈與事件 ----
function lapCheck(){raJudge();trLap();
  for(const c of mine()){if(c.out||c.done||c.pitT>0||c.lap<1)continue;const L=TRACK.laps-c.lap;
    if(L<=7&&L>1&&!c.dqw&&!c.pitReq&&!ask&&oneTy(c)){c.dqw=1;const t=R.wz?R.wz>1?'W':'I':['S','M','H'].find(t=>!c.used.includes(t)&&c.sets[t].length);if(t){want[c.i]=t;AU.fx.bad();dialog(`⚠️ ${D(c).name}還沒換過輪胎種類`,`剩 ${L} 圈。乾地沒有用過兩種輪胎，完賽後會被取消資格，沒有積分。`,[[`這圈進站，換${TYRES[t].n}`,'保住成績',()=>orderPit(c,t)],['先留在場上','最後一圈之前都還能進站',()=>{}]],0);continue}}
    if(L<4&&!c.dq){c.hint=c.pd?`⚖️ 完賽加罰 ${c.pd} 秒，拉開距離`:'最後幾圈，全力衝線';continue}
    const g=regret(R,c),b=g.best,k=b.k<0?-1:c.lap+b.k+1;
    if(b.k<0)c.hint='策略組：可以一路跑到底';else{const s=Math.max(c.lap+1,k+(b.k>2?hintOff[c.i]:0));c.hint=`策略組：約第 ${s} 圈換${TYRES[b.next].n}`;}
    if(R.wz&&!wetTy(c.tyre)&&!R.sc&&c.lap-(c.slip||-9)>3){c.slip=c.lap;say(c,me(c)==='林北'?'林北在溜冰啊！快給我雨胎！':'完全沒有抓地力，我需要雨胎！',1,me(c)==='林北'?'I\'m ice skating here! Get me the wet tyres!':'Zero grip. I need the wet tyres!')}
    if(!c.warn&&c.wear>lifeOf(c.tyre)*.92){c.warn=1;vs(c,'old',{},1)}
    {const o=c.wear-lifeOf(c.tyre);if(o>0&&!c.punc){c.hint=`⚠️ 輪胎超過壽命，每圈爆胎機率約 ${Math.max(1,Math.round(puncP(o)*100))}%`;if(c.warn<2&&o>3){c.warn=2;say(c,'再不換胎就要爆了！',1,'These are about to blow!')}}}
    if(D(c).trait==='軍師'&&!ask&&!c.pitReq&&!R.sc&&c.lap>7&&L>7&&c.lap-(adv[c.i]??-9)>9){
      const ok=b.k>=0&&b.k<=1,bluff=!ok&&b.k>4&&b.k<9&&rnd()<.05;
      if(ok||bluff){adv[c.i]=c.lap;const ty=ok?b.next:g.now.next;want[c.i]=ty;
        dialog(`🧠 ${D(c).name}有策略建議`,`「${bluff?'我想賭早一點進站，搶在他們前面。':'現在出去前面有空間，'}換${TYRES[ty].n}，相信我。」`,[
          ['照他說的進站',`這圈換${TYRES[ty].n}`,()=>{c.reg=g.r;c.pitReq=ty;c.adv=ok;c.adp=1;if(ok)trust(c,3,'採納他的正確建議');say(c,'漂亮，這圈進站。',0,'Nice. Boxing this lap.')}],
          ['維持原計畫','如果他是對的，信任會下降',()=>{if(ok)trust(c,-2,'駁回他的正確建議');say(c,'好吧，你是老闆。',0,'Okay. You\'re the boss.')}]],1)}}
    if(c.pd)c.hint=`⚖️ 待罰 ${c.pd} 秒，下次進站執行`;
    raTick(c,g);
  }}
function askPit(title,txt,list){const a=list.filter(c=>!c.out&&!c.done&&!c.pitT&&!c.pitReq&&TRACK.laps-c.lap>3);if(!a.length||ask)return;const go=l=>()=>{for(const c of l)orderPit(c,want[c.i])},o=[];
  if(a.length===2)o.push(['兩台都進站',`換${[...new Set(a.map(c=>TYRES[want[c.i]].n))].join('、')}。第二台可能要排隊`,go(a)]);a.forEach(c=>o.push([a.length===2?`只讓${D(c).name}進站`:`讓${D(c).name}進站`,`換${TYRES[want[c.i]].n}`,go([c])]));o.push(['留在場上','守住賽道位置',()=>{}]);
  dialog(title,txt+a.map(c=>{const g=regret(R,c,want[c.i]),x=g.r+gauss()*(100-teamOf(c).strat)/25*dfS();return`${D(c).name} P${c.pos}，${TYRES[c.tyre].n}已跑 ${c.age} 圈，策略組建議${x<1.5?'現在進站':'先留在場上'}。`}).join(''),o,o.length-1)}
// 紅旗：每台車選一次胎，選完重新亮燈起跑
let redOn=false;
function redAsk(e){redOn=true;AU.fx.sc();AU.set('sc');say(null,e.why==='rain'?'🟥 雨勢太大，紅旗中斷比賽！':'🟥 事故嚴重，紅旗中斷比賽！',1);evI=R.events.length;const L=mine().filter(c=>!c.out&&!c.done),wt=R.wz>0,n=TRACK.laps-R.lead;
  const go=()=>{lamp=.01;lampN=0;lampHold=.5+Math.random();$('#lights').hidden=false;for(const i of $$('#lights i'))i.className='';paint()};
  const nx=k=>{const c=L[k];if(!c){go();return}const sg=c.tyre,T=(wt?['I','W',slickFor(n,c)]:R.wx.ev.some(x=>x.s<R.time/TRACK.base+6&&x.e>R.time/TRACK.base)?['S','M','H','I']:['S','M','H']).filter(t=>wetTy(t)||t===sg||c.sets[t].length).sort((a,b)=>(b===sg)-(a===sg));
    paint();dialog(`🟥 紅旗中斷，${D(c).name}要換什麼胎？`,`${e.why==='rain'?'雨太大，比賽暫停。':'賽道要清理，比賽暫停。'}重新起跑排第 ${c.pos} 位，還剩 ${n} 圈，這次換胎免費。${wt?`賽道濕度 ${Math.round(R.wet*100)}%。`:''}`,
      T.map(t=>[`${TYRES[t].n}${t===sg?'（策略組建議）':''}`,wetTy(t)?'適合濕的賽道':`C${cmpN(t)}，${t===sg?c.wear?'舊胎':'新胎':setTx(c,t)}，大約能跑 ${Math.max(1,Math.round((lifeOf(t)-(t===sg?c.wear:c.sets[t][0]||0))/wearF(D(c))))} 圈`,()=>{if(t!==sg)redTy(R,c,t);want[c.i]=c.next;c.hint='';c.warn=0;nx(k+1)}]),T.indexOf(sg)<0?0:T.indexOf(sg))};
  if(!L.length)go();else nx(0)}
function handle(e){R.trs=-1;trEv(e);handle2(e);R.trs=-1}
function handle2(e){
  const c=e.c!==undefined?R.cars[e.c]:null,m=c&&c.mine;
  if(e.type==='lead')lapCheck();
  else if(e.type==='sc'){AU.fx.sc();say(null,`🚨 安全車出動！現在進站只損失約 ${TRACK.pitSC} 秒。`,1);
    for(const c of mine())if(!c.out&&!c.done&&TRACK.laps-c.lap>3)want[c.i]=regret(R,c).now.next||want[c.i]||'M';askPit('🚨 安全車出動','',mine())}
  else if(e.type==='vsc'){AU.fx.sc();say(null,`⚠️ 虛擬安全車！全場減速、不能超車，現在進站只損失約 ${Math.round(lossSC(R))} 秒。`,1);
    for(const c of mine())if(!c.out&&!c.done&&TRACK.laps-c.lap>3)want[c.i]=regret(R,c).now.next||want[c.i]||'M';askPit('⚠️ 虛擬安全車','大約只有一到兩圈，下次經過維修道就要決定。',mine())}
  else if(e.type==='vscEnd'){AU.fx.green();say(null,'🟢 虛擬安全車結束，恢復比賽！',1)}
  else if(e.type==='red')redAsk(e)
  else if(e.type==='fc'){R.fcn=e.n;R.fct=R.time/TRACK.base;say(null,`📡 雷達顯示大約 ${e.n} 圈後會下雨。`,1)}
  else if(e.type==='rain'){say(null,e.i>.6?'🌧️ 開始下大雨了！':'🌦️ 開始飄雨。',1);const c=mine().find(c=>!c.out&&!c.done);if(c)vs(c,'rain')}
  else if(e.type==='rainEnd')say(null,'⛅ 雨停了，賽道會慢慢變乾。',1);
  else if(e.type==='zone'){const M=mine().filter(c=>e.z===0?wetTy(c.tyre):c.tyre!==(e.z===1?'I':'W')&&!(e.z===1&&e.from===2&&!wetTy(c.tyre)));for(const c of M)want[c.i]=e.z===1?'I':e.z===2?'W':slickFor(TRACK.laps-c.lap,c);
    askPit(e.z===0?'☀️ 賽道快乾了':e.z===2?'🌊 積水嚴重':e.from===2?'🌦️ 積水退了':'🌧️ 賽道濕了',e.z===0?'乾胎開始比雨胎快。':e.z===2?'半雨胎開始打滑，全雨胎比較安全。':e.from===2?'半雨胎現在比全雨胎快。':'乾胎抓不住了，半雨胎比較快。',M)}
  else if(e.type==='scIn'){const L=R.cars[e.c];say(null,`💡 安全車熄燈，這圈進站。${D(L).name}帶頭控制速度。`,1);
    if(L.mine&&!ask){const go=m=>()=>setGo(R,m);dialog(`🟢 ${D(L).name}帶頭，何時開跑？`,`安全車這圈會拉開並進站，由${D(L).name}決定什麼時候加速。過起終點線前不能超車。`,[
      ['提早衝','出其不意，成功能甩開 1 秒以上；失誤就會被貼上',go('early')],['正常時機','剩五分之一圈時加速，通常能拉開一點',go('mid')],['拖到最後一刻','接近起終點線才加速，優勢小但最穩',go('late')]],1)}}
  else if(e.type==='go'){const L=R.cars[e.c],w={early:'提早開跑',mid:'加速開跑',late:'拖到最後才開跑'}[e.m];say(null,`🏎️ ${D(L).name}${w}！${e.j<0?'但是鎖死打滑，後車貼上來了！':e.j>1?'後面完全沒反應過來！':''}`,1);if(L.mine)AU.fx[e.j<0?'bad':'good']()}
  else if(e.type==='scEnd'){AU.fx.green();say(null,'🟢 領先者通過起終點線，恢復比賽，可以超車！',1)}
  else if(e.type==='out'){say(null,`${e.why==='撞車'?'💥':'⚙️'} ${D(c).name}${e.why==='撞車'?'撞車退賽':'因機械故障退賽'}。`,m);if(e.why==='撞車'||m)AU.fx.crash();if(m&&!ask)dialog(`💥 ${D(c).name}退賽`,`${e.why==='撞車'?'車損太嚴重，開不回來了。':'車子在賽道邊停下來了。'}${mate(c).out?'兩台車都結束了。':`接下來全靠${D(mate(c)).name}。`}`,[['繼續比賽','',()=>{}]],0)}
  else if(e.type==='pass'&&(m||R.cars[e.v].mine)){if(m!==R.cars[e.v].mine)AU.fx[m?'good':'bad']();const v=R.cars[e.v];if(m&&v.mine)say(null,`${D(c).name}超過隊友${D(v).name}。`);else if(m){vs(c,'over',{v:D(v).name,p:e.pos});}else{vs(v,'lost',{v:D(c).name,p:v.pos});if(!e.nq)raPass(v,c)}}
  else if(e.type==='pit'){if(m){AU.fx.pit();c.warn=0;c.hint='';
      say(null,`🔧 ${D(c).name}進站 ${e.stop.toFixed(1)} 秒，換上${TYRES[e.to].n}。${e.wait?'排隊等了隊友。':''}${e.hold?`先停著受罰 ${e.hold} 秒。`:''}`,e.slow||e.hold);
      if(e.slow){trust(c,-1,'換胎失誤');vs(c,'slow')}
      const r=c.reg;if(r!==undefined&&!c.adv){if(r<1.5)R.sc||R.vsc?trust(c,4,'抓準安全車時機'):trust(c,2,'進站時機合理');else if(r<4)trust(c,-2,'進站時機有爭議');else{trust(c,-5,'進站時機錯誤');say(c,'這個時機真的對嗎？',0,'Was that really the right time?')}}c.reg=undefined;c.adv=0}
    else if(c.pos<=6)say(null,`${D(c).name}進站，換${TYRES[e.to].n}。`)}
  else if(e.type==='punc'){if(m||c.pos<=8)say(null,`🛞 ${D(c).name}爆胎了！只能慢慢開回維修站。`,1);if(m){AU.fx.crash();want[c.i]=okTy(c,pickPit(R,c));c.pitReq=want[c.i];c.hint='爆胎，正在開回維修站';trust(c,-3,'輪胎用到爆胎');say(c,D(c).name==='林北'?'爆了啦！林北早就講過了！':'爆胎了！我開回去！',0,D(c).name==='林北'?'It\'s gone! I told you so!':'Puncture! I\'m bringing it back!')}}
  else if(e.type==='pitout'&&m){rank(R);want[c.i]=c.next;say(c,`出站了，P${c.pos}。${wetTy(c.tyre)?'':'輪胎還是冷的。'}`,0,`I'm out. P${c.pos}.${wetTy(c.tyre)?'':' Tyres are cold.'}`)}
  else if(e.type==='yielded')say(null,`${D(c).name}讓${D(R.cars[e.by]).name}先過。`);
  else if(e.type==='inq'){const v=R.cars[e.v],q=R.inq.findLast(q=>q.c===e.c&&!q.z);if(!m&&!(v&&v.mine))return;say(null,`🔎 賽會注意到${D(c).name}：${incT(e.k,e.v)}。`,m);
    if(m&&q&&v&&(e.k==='off'||e.k==='adv')&&!v.mine&&!R.auto&&!ask&&radQ){AU.fx.radio();dialog(`🔎 賽會在看${D(c).name}`,`他剛才超過${D(v).name}時，可能${e.k==='off'?'把對方擠出賽道':'離開了賽道'}。`,[['↩️ 把位置還回去','少一個名次，這件事就此結束',()=>{q.gv=1;say(null,`↩️ 車隊要${D(c).name}把位置還給${D(v).name}。`)}],['✋ 不還','大約一半機率會罰 5 或 10 秒',()=>{}]],1)}}
  else if(e.type==='gave')say(null,`↩️ ${D(c).name}把位置還給${D(R.cars[e.v]).name}了。`)
  else if(e.type==='nfa'){if(m||R.cars[e.v]?.mine)say(null,e.gv?`✅ 位置已經歸還，賽會結束對${D(c).name}的調查。`:`✅ 賽會調查後決定不處罰${D(c).name}。`,m)}
  else if(e.type==='bw'){if(m)say(null,`🏳️ ${D(c).name}三次超出賽道界線，收到黑白旗警告。再一次就罰 5 秒。`,1)}
  else if(e.type==='ste'){say(null,`⚖️ ${D(c).name}${incT(e.k,e.v)}，${e.g?`這場沒有成績，下一場正賽退 ${e.g} 位`:e.post?`賽後加罰 ${e.s} 秒`:`罰 ${e.s} 秒`}${e.p?`，記 ${e.p} 點處罰分`:''}。`,m);if(m)AU.fx.bad()}
  else if(e.type==='dq'){say(null,`⛔ ${D(c).name}沒有使用兩種輪胎，取消資格。`,1);if(m){AU.fx.bad();if(!R.auto)trust(c,-6,'策略讓他被取消資格')}}
  else if(e.type==='flag'){AU.fx.crowd();say(null,c.dq?`🏁 ${D(c).name}率先衝線。`:`🏆 ${D(c).name}贏得比賽！`,1)}
}
const SONG={rock:['起跑線','搖滾'],dnb:['氣流','電子'],night:['夜賽','合成器搖滾'],orc:['終點線','管弦搖滾'],med:['烈日海岸','地中海'],eu:['森林彎道','歐陸'],des:['沙丘','中東'],jp:['東海道','日本'],cn:['江風','中國'],sea:['季風','東南亞'],us:['公路','北美'],lat:['嘉年華','拉丁美洲']};
function sndUI(){const I=(p,x='')=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${p}</svg>${x}`,N='<path d="M9 4.500 20 2.500v13.200a3.300 3.300 0 1 1-2-3V6.700L11 8v9.700a3.300 3.300 0 1 1-2-3z"/>',X='<path d="M3 3 21 21" stroke="#141417" stroke-width="5"/><path d="M3.500 3.500 20.500 20.500" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',V='<path d="M3 9.200v5.600h3.800L12 19.300V4.700L6.800 9.200z"/>',W='<path d="M15 8.600a4.800 4.800 0 0 1 0 6.800M17.700 5.800a8.800 8.800 0 0 1 0 12.400" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
  for(const b of $$('[data-snd=s]')){b.setAttribute('aria-pressed',AU.on.s);b.innerHTML=I(V+(AU.on.s?W:X));b.title=AU.on.s?'音效：開':'音效：關';b.setAttribute('aria-label',b.title)}
  for(const b of $$('[data-snd=m]')){const m=AU.on.m,k=SONG[m];b.setAttribute('aria-pressed',m!=='off');b.setAttribute('aria-haspopup','true');b.innerHTML=I(N+(m==='off'?X:''),k?'<em>●</em>':'');b.title=m==='off'?'音樂：關':'音樂：'+(k?k[0]:'自動輪播');b.setAttribute('aria-label',b.title)}
  for(const b of $$('#mu [data-mu]'))b.setAttribute('aria-pressed',b.dataset.mu===AU.on.m);AU.vol()}
// 選曲面板：選了比賽曲目會先試聽，關掉面板就回到目前畫面的音樂
let muB=null;
function muOpen(b){muB=b;const e=$('#mu'),r=b.getBoundingClientRect(),o=(k,c='')=>`<button data-mu="${k}"${c} aria-pressed="${AU.on.m===k}"><b>${SONG[k][0]}</b><small>${SONG[k][1]}</small></button>`,w=(k,t,s)=>`<button class="w" data-mu="${k}" aria-pressed="${AU.on.m===k}"><b>${t}</b><small>${s}</small></button>`;e.innerHTML='<h2>正賽音樂</h2>'+w('auto','自動輪播','先播當地曲風')+'<h3>通用</h3><div>'+AU.RACE.map(k=>o(k)).join('')+'</div><h3>當地曲風</h3><div>'+Object.keys(AU.LO).map(k=>o(k)).join('')+'</div>'+w('off','關閉音樂','只留音效');
  e.hidden=false;e.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-e.offsetHeight-8))+'px';e.style.left=Math.max(8,Math.min(r.right-e.offsetWidth,innerWidth-e.offsetWidth-8))+'px';b.setAttribute('aria-expanded','true');e.querySelector('[aria-pressed=true]').focus()}
function muShut(f){if(!muB)return;$('#mu').hidden=true;muB.setAttribute('aria-expanded','false');if(f)muB.focus();muB=null;AU.pre(null)}
addEventListener('keydown',e=>{if(muB&&e.key==='Escape'){e.stopPropagation();muShut(1)}},true);addEventListener('resize',()=>muShut());
{const s=load(),m=s.mu2||(s.mus==='off'?'off':'auto');if(m==='auto'||m==='off'||SONG[m])AU.on.m=m;if(s.s===false)AU.on.s=false;sndUI()}
document.addEventListener('click',e=>{AU.init();const b=e.target.closest('button'),q=b&&b.dataset.mu;if(muB&&!e.target.closest('#mu')){const same=b===muB;muShut();if(same)return}
  if(q){AU.on.m=q;save({mu2:q});sndUI();AU.pre(SONG[q]?q:null);return}if(!b)return;const k=b.dataset.snd;if(k==='m')muOpen(b);else if(k){AU.on.s=!AU.on.s;save({s:AU.on.s});sndUI()}},true);
// 按鈕回饋：按下時閃一下並縮小，放開後出聲。主要按鈕、返回和一般按鈕音色不同
document.addEventListener('touchstart',()=>{},{passive:true});
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||b.disabled||still)return;b.classList.remove('hit');b.offsetWidth;b.classList.add('hit');if(AU.on.s&&e.pointerType==='touch'&&navigator.vibrate)try{navigator.vibrate(b.classList.contains('go')?14:7)}catch{}});
document.addEventListener('animationend',e=>{if(e.animationName==='hit')e.target.classList.remove('hit')});
let clickAt=0;addEventListener('click',()=>clickAt=performance.now(),true);
addEventListener('click',e=>{const b=e.target.closest('button');if(!b||AU.last()>=clickAt)return;if(b.matches('.go,.tcta,.main,.box'))AU.fx.ok();else AU.fx.sel(b.matches('[data-go],#ngB,#hqX,#bWkBack')?0:b.hasAttribute('aria-pressed')?6:3)});
function setSpeed(s){speed=s;for(const b of $$('#spd button'))b.setAttribute('aria-pressed',+b.dataset.s===s)}
$('#spd').onclick=e=>{const b=e.target.closest('button');if(b)setSpeed(+b.dataset.s)};
addEventListener('keydown',e=>{if(!R||screen!=='race'||ask||lamp||e.target.closest('button')&&e.key!==' ')return;if(e.key===' '){e.preventDefault();setSpeed(speed?0:1)}});
function frame(now){
  requestAnimationFrame(frame);const dt=last?Math.min(.1,(now-last)/1000):0;last=now;
  if(screen==='home'){homeFrame(dt);return}
  if(screen!=='race'||!R)return;if(tutOn){drawCars(0);return}
  if(lamp){lamp+=dt;const n=Math.min(5,Math.floor(lamp/.9));if(n>lampN){lampN=n;$$('#lights i')[n-1].className='on';AU.fx.light()}drawCars(dt);if(lamp>4.5+lampHold){lamp=0;redOn=false;$('#lights').hidden=true;AU.fx.go();AU.set('race');say(null,R.rsLap?'🟢 燈滅，重新起跑！':'🏁 燈滅，比賽開始！',1)}return}
  if(ask){if(real){ask.left-=dt;$('#cd').style.transform=`scaleX(${Math.max(0,ask.left/10)})`;if(ask.left<=0)answer(ask.def)}return}
  if(lock<0&&!inQ()){const g=lapPg();if(g!==page){page=g;tabUI();tick=1}}else if(lock<0&&speed){pageT+=dt;if(pageT>(page?8:12)){pageT=0;seq=(seq+1)%SEQ().length;page=SEQ()[seq];tabUI();tick=1}}
  if(inQ()){const Q=R.q;let s=dt*12*speed;while(s>0&&Q.run){const d=Math.min(.4,s);qStep(R,Q,d);s-=d;while(evI<Q.ev.length){handleQ(Q.ev[evI++]);if(ask||!inQ())break}if(!ask&&inQ())qRemind();if(ask||!inQ()){if(inQ())paint();return}}
    drawCars(speed?dt:0);tick+=dt;if(tick>.25){tick=0;paint()}return}
  let s=dt*TRACK.spd*speed;while(s>0&&!R.over){const d=Math.min(.25,s);step(R,d);s-=d;while(evI<R.events.length){handle(R.events[evI++]);if(ask){s=0;break}}}
  drawCars(speed?dt:0);AU.set(R.sc||R.goLine?'sc':'race');if(!R.over&&!R.sc&&!R.goLine&&!AU.isFast()&&TRACK.laps-(R.lead||0)<=(R.sp?3:5)){AU.fin();say(null,`🔥 最後 ${Math.max(1,TRACK.laps-(R.lead||0))} 圈！`,1)}tick+=dt;if(tick>.3){tick=0;paint()}
  if(R.over&&evI>=R.events.length&&!ask)finish();
}
// ===== 場外事件與記者會 =====
// S.mt＝{B 董事會, F 車迷, M 士氣, $ 資金（萬美元）}；S.ev＝{h 歷史, q 後續, fx 進行中的影響, done 已處理到第幾站, cur 目前畫面, cat 上次類別, pr 上次記者會}
//@storm
const EVALL=[...EV,...EVT.map(e=>[e[0],"own",...e.slice(2)]),...EVD.map(e=>[e[0],'me',...e.slice(2)]),...EVR],EVX=Object.fromEntries(EVALL.map(e=>[e[0],e])),EVOWN=Object.fromEntries(EVT.map(e=>[e[0],e[1]])),EVDR=Object.fromEntries(EVD.map(e=>[e[0],e[1]]));
const pickR=a=>a[Math.floor(Math.random()*a.length)],tById=id=>TEAMS.find(t=>t.id===id),mny=v=>`${v<0?'−':''}${Math.abs(Math.round(v)).toLocaleString()} 萬`;
const baseMoney=id=>Math.round(tById(id).money*1.3)*10;
function evInit(S,old){if(!S.mt)S.mt=old&&old.mt?{...old.mt,$:old.mt.$}:{B:60,F:50,M:55,$:Math.round(baseMoney(S.team)*dfOf(S).m)};S.mt.$=Math.round(S.mt.$);
  if(!S.ev)S.ev=old&&old.ev?{...old.ev,done:0,cur:null,fx:[],pr:-9}:{h:{},q:[],fx:[],done:S.r||0,cur:null,cat:'',pr:-9,g:{},tj:0};if(!S.tr)S.tr=DRIVERS.map(d=>d.trust)}
const evOwn=S=>{const s=k=>S.ev.fx.filter(f=>f.k===k).reduce((a,f)=>a+f.v,0),rv={};for(const f of S.ev.fx)if(f.k==='R')rv[f.t]=(rv[f.t]||0)+f.v;const N=calS(S).length;return{car:s('c')-chase(S)*S.r/N*1000+(facOf(S)[2]-FAC0[S.team][2])*12,rel:Math.min(70,s('r')+S.co.rel),pit:s('p')+(S.mt.M-50)*.3,rv}};
// 當下狀況，給事件和記者會判斷用
function evCtx(S){const M=DRIVERS.filter(d=>d.team===S.team).map(d=>d.i),l=S.log[S.r-1],p=M.map(i=>l&&l.x?l.x[i]:0),C=calS(S),d=rankD(S),T=rankT(S,d),pos=T.findIndex(x=>x.id===S.team)+1;let dry=0;for(let k=S.r-1;k>=0&&S.log[k]&&!S.log[k].p;k--)dry++;
  let h=0;for(let k=S.r-1;k>=Math.max(0,S.r-3);k--){const x=S.log[k]?.x;if(x)h+=(x[M[0]]||99)<(x[M[1]]||99)?1:-1}
  const g=l&&l.g||{},mv=M.map(i=>l&&l.x[i]&&g[i]?g[i]-l.x[i]:0),k=C[S.r].k;
  const hd=M.find(i=>homeD(DRIVERS[i].nat,k));
  const f0=l&&l.f&&l.f.n===M.map(i=>DRIVERS[i].name).sort().join()?l.f:{};return{...S.mt,S,M,p,hd,f:f0,w1:!!f0.n&&p.includes(1)&&!S.log.slice(0,S.r-1).some(q=>q&&q.m&&q.m.includes(1)),N:C.length,sp:!!C[S.r].s,pay:S.r%5===2&&payP(S)?M.find(i=>DRIVERS[i].name===payP(S)):null,gap:T[pos-1].p?Math.min(...[T[pos-2],T[pos]].filter(Boolean).map(t=>Math.abs(t.p-T[pos-1].p))):99,ht:homeT(S.team,k)>0,pts:l?l.p:0,win:p.includes(1),pod:p.some(x=>x&&x<4),dnf:p.filter(x=>!x).length-(l&&l.dq?l.dq[0]+l.dq[1]:0),dry,pos,over:(S.exp||EXP[S.team])-pos,h2h:S.r>=3&&Math.abs(h)===3?h:0,mv,back:Math.max(...mv)>=6,fell:Math.min(...mv)<=-6,k:CLASSIC.includes(k)?'classic':'',newk:!!(S.chg&&S.chg[0].includes(k)),mid:S.r===Math.floor(C.length/2),G:Math.max(0,...Object.values(S.ev.g))}}
// 場上餘波：剛剛那場真的發生過的事
function raRoll(S,X,L,who){if(Math.random()>.6)return false;const E=S.ev,c=EVR.map(e=>[e,(!E.h[e[0]]||S.y-E.h[e[0]][0]>=2)&&e[6](X)]).filter(x=>x[1]);if(!c.length)return false;const[e,z]=pickR(c),a=z.a??pickR(X.M),w=who(a,z.o!=null?DRIVERS[z.o].team:'');if(z.o!=null)w.o=z.o;L.push({t:'e',id:e[0],...w});return true}
function evRoll(S){const X=evCtx(S),E=S.ev,M=X.M,L=[],others=TEAMS.filter(t=>t.id!==S.team).map(t=>t.id),foe=Object.entries(E.g).sort((a,b)=>b[1]-a[1])[0],who=(a,r)=>{r=r||pickR(others);return{a,b:M.find(i=>i!==a),r,o:pickR(DRIVERS.filter(d=>d.team!==S.team)).i}};
  // 記者會：有話題才開，至少隔一站，一季大約 8–10 次
  const ok=PRS.filter(q=>q[0]!=='p_any'&&q[1](X)&&(E.h[q[0]]==null||S.y*100+S.r-(E.h[q[0]][0]*100+E.h[q[0]][1])>(q[0]==='p_win'||q[0]==='p_pod'?3:7)));
  if(S.r-E.pr>=2&&Math.random()<.85){const q=ok.length?pickR(ok):Math.random()<.35?PRS.at(-1):null;if(q){let a=pickR(M);const best=X.p[0]&&(!X.p[1]||X.p[0]<X.p[1])?M[0]:M[1];if(['p_win','p_pod'].includes(q[0]))a=best;if(q[0]==='p_hd')a=X.hd;if(q[0]==='p_dnf1')a=M[X.p.findIndex(x=>x)];if(q[0]==='p_tm')a=X.h2h>0?M[0]:M[1];if(q[0]==='p_mass')a=M[X.mv.indexOf(Math.max(...X.mv))];if(q[0]==='p_grid')a=M[X.mv.indexOf(Math.min(...X.mv))];
    L.push({t:'p',id:q[0],v:Math.floor(Math.random()*3),n:X.dry,p:X.pos,bad:X.over<0||!X.pts,...who(a,(q[0]==='p_gr'||q[0]==='p_foe')&&foe?foe[0]:'')})}}
  // 風波和舊帳最優先，那一站就不再跳一般事件
  const wb=wbRoll(S,X);if(wb){L.push({o:0,...wb});E.cur={i:0,L};return}
  // 後續優先，其次車隊專屬、車手專屬、一般
  const due=E.q.findIndex(q=>q.at<=S.y*100+S.r&&EVX[q.id][1]!==E.cat);
  if(due>=0){const q=E.q.splice(due,1)[0];L.push({t:'e',id:q.id,...who(q.a!=null&&M.includes(q.a)?q.a:pickR(M),q.r)})}
  else if(raRoll(S,X,L,who));
  else{const now=S.y,seen=e=>E.h[e[0]]&&(e[1]==='own'||now-E.h[e[0]][0]<3),fit=e=>e[6]!=='seq'&&e[1]!=='ra'&&!(e[1]==='own'&&S.team==='fy'&&/紅日/.test(e[4])&&engOf(S,'fy')!=='紅日')&&!(['mg5','sm5'].includes(e[0])&&engOf(S,'mg')!=='三芒星')&&!seen(e)&&e[1]!==E.cat&&(e[1]!=='own'||EVOWN[e[0]]===S.team)&&(e[1]!=='me'||M.some(i=>DRIVERS[i].name===EVDR[e[0]]))&&(typeof e[6]!=='function'||e[6](X));
    let P=EVALL.filter(fit);const must=P.filter(e=>typeof e[6]==='function'),own=P.filter(e=>e[1]==='own'||e[1]==='me');let e;
    if(must.length)e=must.find(e=>/^hm/.test(e[0])&&Math.random()<.5)||must[0];else if(own.length&&Math.random()<.24)e=pickR(own);else{const cs=[...new Set(P.filter(e=>e[1]!=='own'&&e[1]!=='me').map(e=>e[1]))],c=pickR(cs);e=pickR(P.filter(x=>x[1]===c))}
    if(!e)e=EVALL.filter(e=>e[6]===undefined&&e[1]!=='own'&&e[1]!=='me'&&e[1]!==E.cat).sort((a,b)=>(E.h[a[0]]?.[0]*100+E.h[a[0]]?.[1]||0)-(E.h[b[0]]?.[0]*100+E.h[b[0]]?.[1]||0))[0];
    let a=pickR(M);if(/^hm[135]$/.test(e[0]))a=X.hd;if(/^pd\d$/.test(e[0]))a=X.pay;if(e[1]==='me')a=M.find(i=>DRIVERS[i].name===EVDR[e[0]]);L.push({t:'e',id:e[0],...who(a,typeof e[6]==='string'&&tById(e[6])?e[6]:e[1]==='rv'||e[1]==='ru'?foe&&foe[1]>1&&Math.random()<.6?foe[0]:'':'')})}
  E.cur={i:0,L}}
const evDue=S=>S.r>0&&S.r<calS(S).length&&S.ev.done<S.r;
// 顏色分明的影響標籤
function evApply(S,fx,w){const E=S.ev,out=[],nm=i=>DRIVERS[i].name,sg=v=>v>0?'+'+v:'−'+-v,clp=(v)=>Math.max(0,Math.min(100,v));
  for(const f of fx.split(' ')){let m;const z=wbFx(S,f,w);if(z!==null){if(z)out.push(z);continue}
    if(m=f.match(/^([ab])([+-]\d+)$/)){const i=w[m[1]],o=S.tr[i];S.tr[i]=clp(o+ +m[2]);out.push([`${nm(i)}信任 ${sg(+m[2])}`,+m[2]])}
    else if(m=f.match(/^([BFM])([+-]\d+)$/)){const o=S.mt[m[1]],d=+m[2],x=Math.sign(d)*Math.max(1,Math.round(Math.abs(d)*Math.min(1,(d>0?100-o:o)/45))*(m[1]==='B'&&d<0?dfOf(S).b:1));S.mt[m[1]]=clp(o+x);out.push([`${{B:'🏛️ 董事會',F:'📣 車迷',M:'🔧 士氣'}[m[1]]} ${sg(x)}`,+m[2]])}
    else if(m=f.match(/^\$([+-]\d+)$/)){S.mt.$+= +m[1];if(S.co)S.co.led.ev=(S.co.led.ev||0)+ +m[1];out.push([`💰 ${m[1]>0?'+':''}${mny(+m[1])}`,+m[1]])}
    else if(m=f.match(/^G([+-]\d+)$/)){E.g[w.r]=Math.max(0,(E.g[w.r]||0)+ +m[1]);out.push([m[1]>0?`和${tById(w.r).name}結怨`:`和${tById(w.r).name}關係變好`,-m[1]])}
    else if(m=f.match(/^([crpR])([+-]\d+):(\d)$/)){const v=+m[2],n=+m[3];E.fx.push({k:m[1],v,n,t:w.r});out.push([fxTxt({k:m[1],v,n,t:w.r}),m[1]==='R'?-v:v])}
    else if(m=f.match(/^g([ab])(\d+)$/)){E.fx.push({k:'g',i:w[m[1]],v:+m[2],n:1});out.push([`${nm(w[m[1]])}下一場正賽退 ${m[2]} 位`,-1])}
    else if(m=f.match(/^i(\d)$/)){const i=w.a,l=Math.min(+m[1]+Math.round(Math.random()),calS(S).length-S.r);if(!S.pend&&!seatBusy(S,i)){S.pend={t:'inj',i,n:nm(i),l,why:'帶傷硬撐，傷勢惡化'};out.push([`🏥 ${nm(i)}要休息 ${l} 站`,-1])}}
    else if(m=f.match(/^z([ab])(\d)$/)){const n=nm(w[m[1]]);ptAdd(S,n,+m[2],'場外事件處分');out.push([`⚖️ ${n}處罰分 +${m[2]}，累計 ${ptOf(S,n)} / 12`,-1])}
    else if(m=f.match(/^s([+-]\d+)$/)){const n=payP(S);if(n){satAdd(S,n,+m[1]);out.push([`🤑 金主滿意度 ${sg(+m[1])}`,+m[1]])}}
    else if(f==='bk'){crOf(S).bk=1;out.push(['🤝 找到長期靠山',1])}
    else if(f==='gg'){E.fx.push({k:'g',i:-1,v:99,n:1});out.push(['下一場正賽兩車最後發車',-1])}
    else if(m=f.match(/^n:(\w+):(\d)$/)){let at=S.r+ +m[2],y=S.y;const N=calS(S).length;if(at>=N){y++;at=at-N+1}E.q.push({id:m[1],at:y*100+at,a:w.a,r:w.r});out.push(['🔗 事情還沒結束',0])}}
  return out}
const evE=w=>w.t==='w'?[w.id,'wb','s',w.e.t,w.e.x,w.e.o]:EVX[w.id];
const fxTxt=f=>f.k==='g'?(f.i<0?'兩車最後發車':`${DRIVERS[f.i].name}退 ${f.v} 位`):`${{c:'賽車每圈',r:'可靠度',p:'換胎',R:`${f.t?tById(f.t).name:''}每圈`}[f.k]}${f.k==='r'?(f.v>0?'提升':'下降'):f.v>0?'快':'慢'} ${f.k==='r'?Math.abs(f.v)+'%':(Math.abs(f.v)/(f.k==='p'?100:1000)).toFixed(2)+' 秒'}，${f.n} 站`;
const evFill=(s,w)=>{const S=season(),C=calS(S),n=i=>DRIVERS[i].name;return s.replace('空力總監',S.sf?'空力總監'+S.sf[S.team].ae.n:'空力總監').replace(/\{(\w)\}/g,(m,k)=>k==='a'||k==='b'||k==='o'?n(w[k]):k==='r'?tById(w.r).name:k==='z'?bossOf(S,w.r)||BOSS[w.r]||'':k==='t'?tById(S.team).name:k==='k'?TRACKS[C[S.r].k].n:k==='l'?TRACKS[C[S.r-1].k].n:k==='n'?w.n:k==='p'?w.p:m)};
const evCost=o=>{const c=o[2].map(r=>+(r[2].match(/\$(-\d+)/)?.[1]||0));return c.length&&c.every(x=>x<=-20)?Math.max(...c):0};
const PA=[['🛡️ 挺車手',X=>X.bad?'a+4 b+2 B-3':'a+4 b+2 B-1'],['📋 講實話',X=>'B+4 '+(X.bad?'a-2 b-2':'b-1')],['☯️ 打太極',(X,S)=>S.ev.tj>=2?'F-3':''],['🔥 嗆對手',X=>'F+4 G+1'+(X.bad?' B-2':'')]];
function toEv(){R=null;WE=null;ask=null;AU.rain(0);AU.set('hq');const S=season();sel=S.team;theme();if(!S.ev.cur){evRoll(S);save({season:S})}setTrack(calS(S)[S.r].k);drawEv();show('ev')}
// 受傷代打、季中決裂：借用事件頁的版面
let subR=null;
function toSub(){R=null;WE=null;ask=null;AU.rain(0);AU.set('hq');const S=season();sel=S.team;theme();applyW(S);setTrack(calS(S)[S.r].k);if(!subR){AU.fx.bad();if(S.pend.t!=='brk'&&S.pend.t!=='ste'){subMenu(S,S.team,S.pend.t==='rep');save({season:S})}}drawSub();show('ev')}
const SUBT={own:'你的儲備車手，隨時能上',free:'目前沒有車隊',sis:'向姊妹隊借儲備車手',lend:'從小牛借來，他們的車由儲備頂上'};
function drawSub(){const S=season(),P=S.pend||subR.P,n=P.n,box=$('#evB'),m=S.gd[P.i^1],rep=P.t==='rep';$('#evH').textContent=`第 ${S.r} 站後，前往${TRACKS[calS(S)[S.r].k].n}之前`;$('#evM').innerHTML=evMt(S,subR&&subR.was);$('#ev').className='wrap big';
  const pts=ptOf(S,n);const T={ste:['⚖️','裁判室',`裁判要處分${n}`,`${n}被認定${P.why}，${P.s&&!P.g?`這場已經罰了 ${P.s} 秒，成績不會再改。`:''}另外記 ${P.p} 點處罰分${P.g?`，下一場正賽退 ${P.g} 位`:''}。目前累計 ${pts} 點，12 個月內滿 12 點就要禁賽一站。`],inj:P.ban?['⛔','禁賽',`${n}被禁賽一站`,`${n}在 12 個月內累積滿 12 點處罰分。禁賽一站之後，點數會清掉。下一站需要有人代打。`]:['🏥','車手受傷',`${n}要休息 ${P.l} 站`,`${n}${P.why}。${P.l>1?'接下來幾站':'下一站'}需要有人坐上他的車，拿到的車隊積分照算。`],brk:['🧨','季中決裂',`${n}不想跑了`,`${n}把安全帽放在你桌上：「我們沒辦法再這樣下去。」${m}在門外，假裝沒有聽到。`],rep:['🪑','席位空缺','誰來接這台車？',`${n}已經離隊。接手的人會跑到季末，薪水按站計算。`]}[P.t];
  $('#evT').innerHTML=`<div class="ei" aria-hidden="true">${T[0]}</div><div class="ct1"><span>${T[1]}</span><span class="tn2">大事</span></div><h2>${T[2]}</h2><p class="tx">${T[3]}</p>`;
  if(subR){box.innerHTML=`<div class="rs"><p class="rx">${subR.tx}</p><p class="fx">${(subR.out||[]).map((x,i)=>`<span class="${x[1]>0?'up':'dn'}" style="--i:${i}">${x[0]}</span>`).join('')}</p><button class="go" id="sbN">${S.pend?S.pend.ban?'被禁賽了，找人代打 →':'找人接手 →':'繼續 →'}</button></div>`;return}
  if(P.t==='ste'){box.innerHTML=[['✍️ 接受處分','快速結案，董事會喜歡乾脆',0],['📹 帶新證據去申訴','四成機率撤銷，但也可能加重',30],[`🗣️ 讓${n}自己說明`,'越穩重的車手越有說服力',0]].map((x,i)=>`<button data-b="${i}" ${x[2]&&S.mt.$<x[2]?'disabled':''}><b>${x[0]}</b><small>${x[1]}</small>${x[2]?`<span class="cs n">花費 ${mny(x[2])}</span>`:''}</button>`).join('');return}
  if(P.t==='brk'){const no=S.wx&&S.wx[n]||S.mt.$<150,f=brkFee(S,n);box.innerHTML=[['🤝 飛去找他，好好談一次',S.wx&&S.wx[n]?'今年已經談過一次，他不會再信了':`信任回到 35，但${m}會覺得你偏心`,150,no],['✍️ 協議分手，今天就結束','付解約金，馬上找人接手',f,0],['📄 照合約走，請他跑完','他可能會忍，也可能直接在網路上宣布離開',0,0]].map((x,i)=>`<button data-b="${i}" ${x[3]?'disabled':''}><b>${x[0]}</b><small>${x[1]}</small>${x[2]?`<span class="cs n">花費 ${mny(x[2])}</span>`:''}</button>`).join('');return}
  const L=subMenu(S,S.team,rep);box.innerHTML=L.map(([p,k,c],i)=>`<button data-b="${i}" ${!rep&&c&&S.mt.$<c*P.l?'disabled':''}><b>${p.n}<span class="n sv">${Math.round(avg(p))}</span></b><small>${p.nat}，${p.age} 歲。${k==='own'&&rep?'升任正式車手':SUBT[k]}</small><small>${TRACKS[calS(S)[S.r].k].n} ${skSt(p,calS(S)[S.r].k)}</small>${rep?`<span class="cs n">年薪 ${mny(mkSal({...p,ro:'d'}))}</span>`:c?`<span class="cs n">花費 ${mny(c*P.l)}</span>`:''}</button>`).join('')}
function subPick(b){const S=season();applyW(S);const P={...S.pend},was={...S.mt,tr:[...S.tr]};let tx,out=[];if(P.t==='brk')[tx,out]=brkDo(S,b);else if(P.t==='ste')[tx,out]=steDo(S,b);else{const x=subMenu(S,S.team,P.t==='rep')[b];tx=pickSub(S,x);if(P.t==='inj'&&x[2])out=[[`💰 −${x[2]*P.l} 萬`,-1]];was.tr=[...S.tr]}applyW(S);subR={P,tx,out,was};AU.fx.ok();save({season:S});drawSub();if(innerWidth<900)$('#evB').scrollIntoView({behavior:still?'auto':'smooth',block:'start'});$('#sbN').focus({preventScroll:true})}
function evMt(S,d){return[['B','🏛️','董事會'],['F','📣','車迷'],['M','🔧','士氣'],['$','💰','資金']].map(([k,e,n])=>{const v=S.mt[k],x=d?v-d[k]:0;return`<div class="mt1"><span>${e} ${n}</span><b class="n">${k==='$'?mny(v):Math.round(v)}${x?`<em class="${x>0?'up':'dn'}">${x>0?'▲':'▼'}${k==='$'?Math.abs(x):Math.abs(Math.round(x))}</em>`:''}</b>${k==='$'?'':`<i><u class="${v<30?'lo':''}" style="width:${v}%"></u></i>`}</div>`}).join('')+calcTr(S,d)}
const calcTr=(S,d)=>DRIVERS.filter(x=>x.team===S.team).map(x=>{const v=Math.round(S.tr[x.i]),y=d?Math.round(S.tr[x.i]-d.tr[x.i]):0;return`<div class="mt1"><span>🤝 ${x.name}</span><b class="n">${v}${y?`<em class="${y>0?'up':'dn'}">${y>0?'▲':'▼'}${Math.abs(y)}</em>`:''}</b><i><u class="${v<50?'lo':''}" style="width:${v}%"></u></i></div>`}).join('');
function drawEv(){const S=season(),E=S.ev,cur=E.cur,w=cur.L[cur.i],pr=w.t==='p',C=calS(S),e=pr?PRS.find(q=>q[0]===w.id):evE(w),f=s=>w.t==='w'?BEEP(evFill(s,w)):evFill(s,w),W=w.t==='w',cat=pr?CATS.pr:W?w.id==='o'?['翻舊帳','📜']:w.id==='v'?['全圍場投票','🗳️']:[WBS[w.id].n,WBS[w.id].e]:CATS[e[1]],box=$('#evB'),r=w.res;
  $('#evH').textContent=`第 ${S.r} 站後，前往${TRACKS[C[S.r].k].n}之前`;$('#evM').innerHTML=evMt(S,r&&r.was);$('#ev').className='wrap '+(pr?'pr':W?'big wb'+(w.id==='v'?' wvq':w.e.k==='time'&&!w.res?' wtq':''):e[2]==='s'?'big':'fun');
  const h=!pr&&!W&&E.h[w.id]&&!r?E.h[w.id]:w.old,again=h?`<p class="ag">上次遇到這件事是 ${h[0]} 年，你選了「${f(e[5][h[2]]?.[0]||'')}」。</p>`:'';if(h&&!r)w.old=h;
  const lg=w.end?`<ol class="wlg" aria-label="你走過的路">${w.lg.map(x=>`<li>${f(x)}</li>`).join('')}</ol>`:'',qt=s=>/^[「"]/.test(s)?s:`「${s}」`;
  $('#evT').innerHTML=`<div class="ei" aria-hidden="true">${cat[1]}</div><div class="ct1"><span>${pr?'記者會':cat[0]}</span>${pr?'':W?w.id==='o'?`<span class="tn2">${w.y} 年的事</span>`:w.id==='v'?'<span class="tn2">六票通過</span>':`<span class="wbd" role="img" aria-label="第 ${w.no} 段，共 ${WBS[w.id].N} 段">${Array.from({length:WBS[w.id].N},(_,i)=>`<i class="${i<w.no?'on':''}"></i>`).join('')}</span>`:`<span class="tn2">${e[2]==='s'?'大事':'日常'}</span>`}</div><h2>${pr?f(e[2][w.v]):f(e[3])}</h2>${pr?'':`<p class="tx">${f(e[4])}</p>`}${W?wbTop(S,w,f):''}${W&&w.id==='v'&&!r?wbVbar(w):''}${w.end?lg:''}${again}`;wbStop();
  if(!r&&W&&w.e.k==='al'){wbAl(w,box);return}
  if(!r){box.innerHTML=(W&&w.e.k==='time'?'<div class="wtm"><i><u></u></i><button id="wbT">我要慢慢想</button></div>':'')+(pr?PA.map((p,i)=>`<button data-o="${i}"><b>${p[0]}</b><small>${f(e[3][i])}</small></button>`):e[5].map((o,i)=>{if(W&&w.e.k==='time'&&i===e[5].length-1)return'';const c=evCost(o),no=c&&S.mt.$+c<0;return`<button data-o="${i}" ${no?'disabled':''}><b>${f(o[0])}</b><small>${f(o[1])}</small>${c?`<span class="cs n">${no?'資金不足，需要 ':'花費 '}${mny(-c)}</span>`:''}</button>`})).join('')+`<button class="as" data-o="-1">${W&&w.e.k==='end'?'':'交給副領隊決定'}</button>`;if(W&&w.e.k==='end')box.querySelector('.as').remove();if(W&&w.e.k==='time')wbTime(w)}
  else{box.innerHTML=`<div class="rs">${w.vp?`<p class="wend"><small>${w.e.t}，${w.vp[0]} 票贊成，${w.vp[1]} 票反對</small>${w.vp[2]?'通過':'否決'}</p>`:w.end?`<p class="wend"><small>${WBS[w.id].n}，結局</small>${w.end}</p>`:W&&w.e.k==='al'?`<p class="yo">${w.auto?'副領隊分配了':'你分配了'}：${w.e.g.map((g,i)=>g[0]+' '+w.n[i]).join('、')}</p>`:''}<p class="yo" ${W&&(w.end||w.e.k==='al')?'hidden':''}>${w.auto?'副領隊選了':'你選了'}${qt(pr?PA[r.o][0].slice(PA[r.o][0].indexOf(' ')+1):f(e[5][r.o][0]))}</p><p class="rx">${f(r.tx)}</p><p class="fx">${r.out.map((x,i)=>`<span class="${x[1]>0?'up':x[1]<0?'dn':''}" style="--i:${i}">${x[0]}</span>`).join('')||'<span>沒有明顯影響</span>'}</p>${w.vp?wbVbar(w):''}${w.end?lg:''}<button class="go" id="evN">${cur.i<cur.L.length-1?'下一件事 →':`準備第 ${S.r+1} 站 →`}</button></div>`}}
function evDo(S,w,o){const E=S.ev,pr=w.t==='p',W=w.t==='w',al=W&&w.e.k==='al',e=pr?PRS.find(q=>q[0]===w.id):evE(w);if(o<0){w.auto=1;if(al)w.n=[2,2,1];const L=pr?[0,1,2]:e[5].map((x,i)=>i).filter(i=>!(W&&w.e.k==='time'&&i===e[5].length-1)).filter(i=>!evCost(e[5][i])||S.mt.$+evCost(e[5][i])>=0);o=L.length?pickR(L):0}
  const was={...S.mt,tr:[...S.tr]};let tx,fx;
  if(pr){fx=PA[o][1](w,S);tx=['兩位車手在後台看完直播，對你比了個讚。','記者席安靜了一秒，然後全部低頭打字。',E.tj>=2?'記者互看一眼。有人已經把你的回答印成賓果卡。':'記者抄下來，看了一遍，又看了一遍。',`${tById(w.r).name}的公關在後排快步走了出去。`][o];if(o===2)E.tj++;else E.tj=0;E.pr=S.r;w.tx=e[3][o];if(S.ca&&!w.auto)S.ca.st[o]++;if(o===2&&!fx)fx=''}
  else if(W&&w.id==='v')[tx,fx]=wbVoteEnd(S,w,o);
  else if(W&&(al||w.e.k==='end')){[tx,fx]=wbNext(S,w,e[5][o],w.n)}
  else{const L=e[5][o][2],X=evCtx(S),c=L.filter(r=>typeof r[0]!=='string'||r[0]===(X.pts?'P':'N')),sum=c.reduce((a,r)=>a+(+r[0]||1),0);let z=Math.random()*sum,r=c[0];for(const x of c){z-=+x[0]||1;if(z<=0){r=x;break}}tx=r[1];fx=r[2];if(W)wbNext(S,w,e[5][o]);else E.cat=e[1]}
  const out=fx?evApply(S,fx,w):[];if(!W)E.h[w.id]=[S.y,S.r,o];w.res={o,tx,out,was};return out}
function evPick(o){const S=season(),w=S.ev.cur.L[S.ev.cur.i];if(w.res)return;wbStop();const out=evDo(S,w,o);save({season:S});const g=out.reduce((a,x)=>a+Math.sign(x[1]),0);AU.fx[g<0?'bad':'good']();drawEv();if(innerWidth<900)$('#evB').scrollIntoView({behavior:still?'auto':'smooth',block:'start'});$('#evN')?.focus({preventScroll:true})}
$('#evB').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='sbN'){subR=null;AU.fx.ok();scrollTo(0,0);toCal();return}if(b.dataset.b){subPick(+b.dataset.b);return}if(b.id==='evN'){const S=season(),c=S.ev.cur;AU.fx.ok();if(c.i<c.L.length-1){c.i++;save({season:S});drawEv();scrollTo(0,0)}else if(MEM&&wbDemo){wbDemoNext()}else{S.ev.done=S.r;S.ev.cur=null;save({season:S});toCal()}}else if(b.id==='wbT'){wbStop();b.parentNode.remove()}else if(b.dataset.al){wbAlSet(b)}else if('o'in b.dataset)evPick(+b.dataset.o)};
addEventListener('keydown',e=>{if(screen!=='ev'||e.ctrlKey||e.metaKey)return;const b=$$('#evB button[data-o]:not(.as):not(.go),#evB button[data-b]')[+e.key-1];if(b&&!b.disabled)b.click()});
// 比賽結束後更新：成績影響董事會、車迷、士氣和收入
function evRound(S,a,sum){const E=S.ev,M=S.mt,ex=Math.max(3,(S.exp||EXP[S.team])*2-1),bp=Math.min(...a.map(c=>c.out?23:c.pos)),cl=(v,l)=>Math.max(-l,Math.min(l,v)),mv=(k,d)=>M[k]=Math.max(0,Math.min(100,M[k]+d));
  mv('B',dfB(S,cl((ex-bp)/2.5,4)+(50-M.B)*.04));mv('F',(bp===1?4:bp<4?2:sum?.5:-1)+(fanB(S)-M.F)*.07);mv('M',(sum?1:-1)+(a.every(c=>c.out)?-2:0)+(morB(S)-M.M)*.05);coEnsure(S);coRound(S,sum,a,calS(S).length,{on:halfOn(S),rk:rankT(S,rankD(S)).findIndex(t=>t.id===S.team)+1});if(S.r>=4)S.rkN=Object.fromEntries(rankT(S,rankD(S)).map((t,i)=>[t.id,i+1]));mkRound(S);supRound(S);
  E.fx=E.fx.map(f=>({...f,n:f.n-1})).filter(f=>f.n>0)}
// ===== 車隊總部 =====
let hqT=0,hqK='fl',hqS=2,hqBd=0,hqE='p';
function coEnsure(S,old){let c=0;if(!S.exp){S.exp=EXP[S.team];c=1}if(!S.w){S.w=worldInit();c=1}if(!S.pp){mkInit(S);S.rkN={...LAST0};c=1}if(nameFix(S))c=1;if(sfFix(S))c=1;if(starFix(S))c=1;if(ecFix(S))c=1;if(payFix(S))c=1;if(regFix(S))c=1;if(dlFix(S))c=1;if(lgFix(S))c=1;if(skFix(S))c=1;if(caFix(S))c=1;if(S.co&&dgFix(S))c=1;if(S.mk&&!S.mk.let){S.mk.let={};c=1;/* 舊版會自動續約：把那些合約改成今年底到期 */const L=[...(S.co&&S.co.log||[]),...(S.co&&S.co.news||[]),...S.mk.nw].map(n=>(n.t||'').match(/^副領隊趕在最後一天，和(.+)續約到 (\d+)$/)).filter(Boolean);for(const[,n,y]of L){const p=S.pp[n];if(p&&p.t===S.team&&p.y===+y&&p.y>S.y&&!p.nt){p.y=S.y;S.co&&S.co.news.push({e:'📄',ok:1,t:`${n}的自動續約已取消，改成今年底到期`})}}}if(S.st&&'0' in S.st&&!S.st[S.gd[0]]){S.st=Object.fromEntries(Object.entries(S.st).map(([k,v])=>[S.gd[k]||k,v]));c=1}if(!S.co){coInit(S,LAST0[S.team]);c=1}
  if(!S.en){S.en=enInit();c=1}if(!S.co.sf0){S.co.sf0=sf0Of(S);S.co.sfp0=sfPay(S);c=1}if(S.co.h==null){const x=S.co;x.h=hrsOf(x.last);x.hf=0;x.rdc=0;x.pj=x.pj.map(p=>p.s!=null?p:{k:p.k,s:p.w===2?3:p.w?2:1,b:p.w===2?1:0,left:p.left,all:p.all});if(halfOn(S)){x.hf=1;x.h=hrsOf(rankT(S,rankD(S)).findIndex(t=>t.id===S.team)+1)}c=1}if(S.tr&&S.tr.some(v=>v%1)){S.tr=S.tr.map(Math.round);c=1}applyW(S);return c}
// 風洞時數在 6 月底重算：下一站在 7 月以後就算下半季
const halfOn=S=>{const c=calS(S)[S.r];return !c||+c.d.split('/')[0]>=7};
const secT=v=>v.toFixed(3)+' 秒',wan=v=>(v<0?'−':'')+Math.abs(Math.round(v)).toLocaleString()+' 萬';
const rankBy=(S,k)=>1+Object.values(S.w).filter(x=>x[k]>S.w[S.team][k]+.001).length;
function toHq(t){const S=season();if(!S)return;AU.set('hq');if(coEnsure(S))save({season:S});if(t!=null)hqT=t;$('#tst').hidden=true;setTrack(calS(S)[Math.min(S.r,calS(S).length-1)].k);drawHq();show('hq')}
const hqTodo=S=>{const c=S.co,a=slots(S)-c.pj.length;return{ac:S.ac&&!dgOn(S,'ac')?(S.ac.bid?1:0)+S.ac.k.filter(acRdy).length+(S.ac.sy!==S.y&&S.ac.k.length<acMax(S)?1:0):0,pp:(dgOn(S,'hr')?0:Object.values(S.pp).filter(p=>p.t===S.team&&p.ro==='d'&&p.y<=S.y&&!p.nt&&!csDone(S,p.n)).length)+S.mk.cs.filter(q=>q.y===S.y&&(q.st<4&&!q.own&&S.r>=q.at||q.st===4)).length,rd:!c.auto&&a>0&&S.mt.$>=350&&c.rdc<RDCAP-350?a:0,en:c.auto?0:(enMine(S)&&S.en[enMine(S)].g>0&&!c.eu?S.en[enMine(S)].g:0)+(S.ec&&S.r>=12&&!S.ec[S.team].own&&!S.ec[S.team].lock&&S.ec[S.team].y<=S.y&&!S.ec[S.team].nx?1:0)+(S.eb&&S.eb.pr<100&&S.eb.fy!==S.y&&S.mt.$>=1500?1:0),sp:(c.of||[]).filter(Boolean).length}};
function drawHq(){const S=season(),co=S.co,td=hqTodo(S),me=S.w[S.team];
  $('#hqM').innerHTML=[['💰 可動用資金',wan(S.mt.$),''],['🏛️ 董事會',Math.round(S.mt.B),S.mt.B],['🎯 老闆期望',`車隊前 ${S.exp}`,''],['🌬️ 風洞時數',`${co.h}<small> 小時</small>`,Math.min(100,co.h/2.76)],['🌪️ 空力',`${me.a.toFixed(1)}<small> 第 ${rankBy(S,'a')}</small>`,me.a],['🔩 底盤',`${me.c.toFixed(1)}<small> 第 ${rankBy(S,'c')}</small>`,me.c]].map(x=>`<div class="mt1"><span>${x[0]}</span><b class="n">${x[1]}</b>${x[2]===''?'':`<i><u class="${x[2]<30&&x[0].includes('董')?'lo':''}" style="width:${x[2]}%"></u></i>`}</div>`).join('');
  $('#hqT').innerHTML=[['🔬 研發',td.rd],['⚙️ 引擎',td.en],['🏗️ 設施',0],['🤝 贊助',td.sp],['📒 財務',0],['👥 人員',td.pp],['🧭 難題',0],['🌱 青訓',td.ac],['🏦 股權',0],['🧑‍💼 總監',0]].map((x,i)=>[x,i]).sort((a,b)=>({5:1.5,7:1.7}[a[1]]??a[1])-({5:1.5,7:1.7}[b[1]]??b[1])).map(([x,i])=>`<button data-t="${i}" aria-pressed="${i===hqT}">${x[0]}${x[1]?`<em>${x[1]}</em>`:''}</button>`).join('');
  $('#hqB').className='hq'+hqT;$('#hqB').innerHTML=[hqRd,hqEng,hqFac,hqSp,hqFin,hqPpl,hqDil,hqAc,hqEq,hqDg][hqT](S,co)}
const STY=[['一般設計','照數據走'],['大膽設計','進步多一半，失敗率多 20%']];
function hqRd(S,co){const sl=slots(S),g=estG(S,hqK,hqS,hqBd),P=PARTS[hqK],why=rdWhy(S,hqK,hqS,hqBd),half=co.hf?'下半季':'上半季',rk=co.hf?null:co.last;
  const gain=(k,x)=>k==='re'?`故障 −${Math.round(x.r)}%`:`快 ${ptS(x.a,x.c).toFixed(3)} 秒`;
  return`<section class="pn"><h2>進行中 <small class="dim">${co.pj.length} / ${sl} 項</small></h2><div class="pjs">${co.pj.map(p=>`<div class="pj"><span class="e">${PARTS[p.k][1]}</span><div><b>${PARTS[p.k][0]}</b><small>${INVN[p.s]}${p.b?'，大膽':''}，還要 ${p.left} 站</small><i><u style="width:${(p.all-p.left)/p.all*100}%"></u></i></div></div>`).join('')}${co.pj.length<sl?`<div class="pj no"><div><b>還能同時做 ${sl-co.pj.length} 項</b><small>做完一項就能再開下一項</small></div></div>`:''}</div>
  <h2>工廠消息</h2><ul class="nw">${(co.log||[]).slice(0,dk?(co.pj.length>2?1:co.pj.length>1?2:4):5).map(n=>`<li class="${n.ok?'':'bad'}"><span>${n.e}</span>${n.t}</li>`).join('')||'<li class="dim">還沒有消息</li>'}</ul>
  <button id="hqA" aria-pressed="${co.auto}">${co.auto?'✅ 技術總監代管中，按一下收回':'🧑‍🔧 交給技術總監代管'}</button></section>
  <section class="pn rd"><div class="lim"><p><b class="n">${co.h}</b> 小時<small>${half}剩餘風洞時數，用不完不能留</small></p><p><b class="n">${wan(RDCAP-co.rdc)}</b><small>本季研發預算上限還剩</small></p></div>
  <div class="pts">${Object.entries(PARTS).map(([k,p])=>{const x=estG(S,k,2,0),on=co.pj.some(q=>q.k===k);return`<button data-k="${k}" aria-pressed="${k===hqK}"><span class="e">${p[1]}</span><b>${p[0]}</b><small>${gain(k,x)}</small><small class="dim">${on?'開發中':AERO(k)?'🌬️ 用風洞':'🔩 不用風洞'}</small></button>`}).join('')}</div>
  <h2>${P[1]} ${P[0]}<small class="dim">${P[2]}</small></h2>
  <div class="inv">${INVN.map((n,i)=>{const x=estG(S,hqK,i,hqBd);return`<button data-w="${i}" aria-pressed="${i===hqS}"><b>${n}</b><small>${x.h?`${x.h} 小時`:wan(x.cost)}</small></button>`}).join('')}</div>
  <div class="sty">${STY.map((x,i)=>`<button data-b="${i}" aria-pressed="${i===hqBd}"><b>${x[0]}</b><small>${x[1]}</small></button>`).join('')}</div>
  <dl class="est"><div><dt>預估進步</dt><dd>${gain(hqK,g)}</dd></div><div><dt>失敗機率</dt><dd>${Math.round(g.risk*100)}%</dd></div><div><dt>風洞</dt><dd>${g.h?g.h+' 小時':'不需要'}</dd></div><div><dt>費用</dt><dd>${wan(g.cost)}</dd></div><div><dt>時間</dt><dd>${g.wk} 站</dd></div></dl>
  <div class="bar"><button class="go" id="hqGo" ${why?'disabled':''}>${why||`開始研發${P[0]}`}</button><p class="dim">時數照名次分配：第 1 名是基準的 70%，每低一名多 5%。6 月底依積分榜重算。${S.rx&&S.rx.big?`<br>📜 ${S.rx.y} 年規則大改：今年的升級只會留下不到一半，「明年新車」效果是 1.7 倍。`:''}</p></div></section>`}
let hqQ='',hqN=2,hqBk=0;
const EPN=v=>v<.02?'最快':`慢 ${v.toFixed(2)}`,egap=(S,n)=>ENGINES[n].t-Math.min(...Object.keys(S.en).map(k=>ENGINES[k].t));
function hqEng(S,co){applyW(S);const mine=enMine(S),c=S.ec[S.team],me=c.n,E=S.en,t=S.team,ns=Object.keys(E).sort((a,b)=>ENGINES[a].t-ENGINES[b].t),ev=evalAt(S.y),x=E[me],q=co.en2||[],cost=mine?enCost(S):0,no=!mine?'':co.eu?'正在升級':x.g<1?'目前沒有升級機會':S.mt.$<cost?'資金不足':'',no2=!mine?'':q.length>=1+x.gx?'明年已排滿':S.mt.$<600?'資金不足':'';if(!E[hqQ])hqQ=me;
  const canSw=!c.own&&!c.lock,tab=`<section class="pn"><h2>引擎比較<small class="dim">${canSw?'點一家看合約':'以每圈速度排列'}</small></h2><table class="fn1 et"><tr><th>引擎</th><th></th><th class="n">每圈</th><th class="n">可靠度</th><th class="n">潛力</th><th class="n">明年空位</th></tr>${ns.map(n=>{const e=E[n],g=egap(S,n),rm=roomNext(S,n,t);return`<tr class="${n===me?'me':''} ${canSw?'ck':''} ${canSw&&n===hqQ?'sl':''}" data-q="${n}"><td>${canSw?`<button class="lnk" data-q="${n}">${n}</button>`:`<b>${n}</b>`}<span class="us">${usersOf(S,n).map(k=>`<i class="tg tg-${k}" title="${tById(k).name}" role="img" aria-label="${tById(k).name}"></i>`).join('')||'<small>沒有車隊</small>'}</span></td><td class="hp"><i><u style="width:${clamp(100-g*78,8,100)}%"></u></i></td><td class="n">${EPN(g)}</td><td class="n">${Math.round(e.rel)}</td><td class="n">${potN(e.pot)}</td><td class="n">${Math.max(0,rm)} / ${capE(S.y+1)}</td></tr>`}).join('')}</table>
  <div class="evs">${ev.map((r,i)=>`<div class="${S.r>=r?'ok':''}"><b>第 ${i+1} 次評估</b><small>${S.r>=r?'已完成':`第 ${r} 站後公布`}</small></div>`).join('')}</div><p class="dim evn">FIA 每季評估三次馬力，落後 2% 以上的廠商可以多升級。${E[me].gv?`${me}今年多 ${E[me].gv} 次，剩 ${E[me].g} 次。`:''}</p></section>`;
  const up=`<div class="inv i3">${['p','e','r'].map(a=>`<button data-e="${a}" aria-pressed="${a===hqE}"><b>${AN[a]}</b><small>${mine?a==='p'?`${x.p.toFixed(0)}，直線速度`:a==='e'?`${x.e.toFixed(0)}，加速超車`:`${x.rel.toFixed(0)}，少故障`:''}</small></button>`).join('')}</div>
   <div class="ebx"><h2>季中升級<small class="dim">剩 ${x.g} 次，季末作廢</small></h2>${co.eu?`<div class="pj"><span class="e">⚙️</span><div><b>${AN[co.eu.a]}升級中</b><small>還要 ${co.eu.left} 站</small><i><u style="width:${(3-co.eu.left)/3*100}%"></u></i></div></div>`:`<button class="go" id="enG" ${no?'disabled':''}>${no||`升級${AN[hqE]}，花費 ${wan(cost)}`}</button>`}</div>
   <div class="ebx"><h2>明年的引擎<small class="dim">已排 ${q.length} / ${1+x.gx} 項${q.length?`：${q.map(a=>AN[a]).join('、')}`:''}</small></h2><button id="enN" ${no2?'disabled':''}>${no2||`加入${AN[hqE]}，花費 600 萬`}</button></div>`;
  // 合約
  const bf=breakFee(S,t),exp=c.y<=S.y,qt=canSw?quote(S,hqQ,t):0,sn=canSw?(!exp&&hqQ===me?'目前的合約還沒到期':sellNo(S,hqQ,t)):'',mx=S.y+1<2030?Math.max(1,2029-S.y):3,k=Math.min(hqN,mx,3),nx=c.nx,loyW=v=>v>=70?'很高':v>=45?'不錯':v>=25?'普通':'冷淡';
  const deal=nx?`<div class="ebx"><h2>明年已簽好</h2><p class="bigm">${nx.n}</p><p>到 ${nx.y} 年，每季 ${wan(nx.fee)}${nx.n!==me?'。換新引擎的第一季要重新磨合，季初每圈多慢約 0.25 秒，之後慢慢追回。':'。'}</p></div>`
   :!exp&&hqBk!==S.y?`<div class="ebx"><p>合約還沒到期。想提早換的話，要付剩餘費用的一半。</p><button data-x="brk">提前解約，談明年的引擎</button></div>`
   :`<div class="ebx"><h2>${hqQ===me?`和${me}續約`:`明年改用${hqQ}`}<small class="dim">${hqQ===me?`合作 ${c.yrs} 季，折扣 ${Math.min(15,c.yrs*3)}%`:'簽約後價格鎖定'}</small></h2><div class="inv i3">${[1,2,3].map(z=>`<button data-y="${z}" aria-pressed="${z===k}" ${z>mx?'disabled':''}><b>${z} 季</b><small>到 ${S.y+z}</small></button>`).join('')}</div><p class="qt"><span>每季 <b class="n">${wan(qt)}</b></span>${bf&&hqQ!==me?`<span>解約金 <b class="n">${wan(bf)}</b></span>`:''}</p><button class="go" id="ecG" ${sn||S.mt.$<bf?'disabled':''}>${sn||(S.mt.$<bf?'資金不足':hqQ===me?'簽下續約':`簽下${hqQ}引擎`)}</button></div>`;
  const con=`<h2>${me}引擎<small class="dim">合約到 ${c.y} 年，每季 ${wan(c.fee)}</small></h2><div class="mt1 lo2"><span>忠誠值</span><b class="n">${Math.round(c.loy)}<small>${loyW(c.loy)}</small></b><i><u class="${c.loy<25?'lo':''}" style="width:${c.loy}%"></u></i></div>${deal}`;
  // 自研
  const b=S.eb,en=ebNo(S),es=ebEst(S),L4=q=>q>=88?'接近頂級':q>=84?'中上':q>=80?'四環開局水準':'落後';
  const own=mine&&!canSw?`<h2>你的客戶<small class="dim">利潤 ${wan(sellOf(S))} / 季</small></h2>${usersOf(S,me).filter(k=>k!==t).map(k=>`<div class="cu"><i class="tg tg-${k}"></i><b>${tById(k).name}</b><small>每季 ${wan(S.ec[k].fee)}</small></div>`).join('')||'<p class="dim">目前沒有客戶。引擎夠快、夠耐用，別隊就會來談。</p>'}<ul class="rl"><li>賣引擎的三成會變成你的利潤。</li><li>客戶拿到同一規格，但整合度比原廠差。</li><li>${S.y<2030?'2030 年起，每家最多供應 2 隊。':'每家最多供應 2 隊，含自己。'}</li></ul>`
   :c.lock?`<h2>大牛體系</h2><p>小牛和大牛綁定，用同一具引擎，不能換供應商，也不能自研。</p><p class="dim">好處是整合度比一般客戶好，費用也比較低。</p>`
   :!b?`<h2>自己造引擎</h2><p>先花 2 到 3 季投資，期間照樣付客戶引擎費。</p><ul class="rl"><li>第一代大約是四環開局的水準，投資越多越好。</li><li>有可能延遲一季。</li><li>${me}會不高興，忠誠值 −${t==='mg'?40:15}。</li>${t==='fl'?'<li>你們有造引擎的底子，費用打 75 折。</li>':t==='wl'?'<li>電能研發有小加成。</li>':t==='jx'?'<li>橢圓車廠會出三成啟動費。</li>':t==='rw'?'<li>母廠已經在做，2030 年自動推出。</li>':''}</ul><button class="go" id="ebS" ${en?'disabled':''}>${en||`啟動計畫，花費 ${wan(ebCost(S))}`}</button>`
   :`<h2>自研進度<small class="dim">${b.y0} 年啟動</small></h2><p class="lv n">${b.pr}<small>%</small></p><div class="mt1 lo2"><i><u style="width:${b.pr}%"></u></i></div><p>預估第一代：馬力 ${Math.round(es[0])}、電能 ${Math.round(es[1])}、可靠度 ${Math.round(es[2])}，${L4(es[0])}。</p>${b.pr>=100?ebReady(S)||S.y>b.y0?`<button class="${b.go?'':'go'}" id="ebGo">${b.go?'✓ 明年換上自製引擎，再按一次取消':'明年換上自製引擎'}</button><p class="dim">客戶合約會自動結束${c.y>S.y?`，要付解約金 ${wan(bf)}`:''}。也可以再等，繼續用現在的引擎。</p>`:'<p class="dim">至少要跑滿一季測試，明年才能決定上場。</p>':b.fy===S.y?'<p class="dim">今年的經費已經投入，明年再加碼。</p>':`<div class="inv i3 fnd">${EBF.map((f,i)=>{const z=Math.round(f[1]*ebK(S)/10)*10;return`<button data-v="${i}" ${S.mt.$<z?'disabled':''}><b>${f[0]}</b><small>${wan(z)}</small></button>`}).join('')}</div><p class="dim">每季投入一次。基本約 +28%，積極 +42%，全力 +58%，品質也越高。</p>`}`;
  return tab+`<section class="pn">${canSw&&!mine?con:mine&&canSw?`${hqBk===S.y?con:`<h2>${me}引擎<small class="dim">獨家夥伴，合約到 ${c.y} 年</small></h2>`+up+(nx?`<p>明年已簽好：${nx.n}</p>`:`<button data-x="brk">談明年的引擎合約</button>`)}`:c.lock?`<h2>${me}引擎<small class="dim">和大牛共用，每季 ${wan(c.fee)}</small></h2><p class="bigm">${EPN(egap(S,me))}${egap(S,me)<.02?'':' 秒'}</p><p>升級由大牛決定，做好後你們會拿到同一規格。</p>`:`<h2>${me}引擎<small class="dim">自家製造，每季營運 ${wan(c.fee)}</small></h2>`+up}</section><section class="pn">${own}</section>`}
function hqFac(S,co){const f=facOf(S);return FAC.map((x,i)=>{const l=f[i],on=co.bd&&co.bd.i===i,c=facCost(l),y=facYr(l),no=co.bd?'一次只能擴建一項':S.mt.$<c?'資金不足':'';return`<section class="pn fc1"><span class="e">${x[1]}</span><h2>${x[0]}</h2><p class="lv n">${l}<small> / 5 級</small></p><div class="pip">${[1,2,3,4,5].map(k=>`<i class="${k<=l?'on':on&&k===l+1?'bd':''}"></i>`).join('')}</div><p>${x[2]}</p>${l>=5?'<p class="dim">已經是頂級設施</p>':on?`<p class="wk">🚧 擴建中，${co.bd.y} 年開季完工</p>`:`<button class="go" data-f="${i}" ${no?'disabled':''}>${no||`擴建到 ${l+1} 級`}</button><p class="dim">${wan(c)}，${S.y+y} 年開季完工</p>`}</section>`}).join('')+'<p class="dim ft">設施完工前沒有回報，但會永久提高車隊底蘊，讓每年的賽車起點更高。每升一級，每季維護費多 60 萬。</p>'}
function hqSp(S,co){return SLOT.map((s,i)=>{const c=co.sp[i],o=co.of&&co.of[i];return`<section class="pn"><h2>${s[0]}<small class="dim">${s[2]}</small></h2>${c?`<div class="ofr on"><b>${c.b}</b><p class="am n">${wan(c.amt)}<small> / 季</small></p>${c.bn?`<p>${c.t} +${wan(c.bn)}</p>`:`<p>${c.t}</p>`}<p class="dim">${c.yr>1?`還有 ${c.yr} 季`:'本季結束到期'}</p></div>`:o?o.map((x,k)=>`<div class="ofr"><b>${x.b}</b><p class="am n">${wan(x.amt)}<small> / 季，簽 ${x.yr} 季</small></p>${x.bn?`<p>${x.t} +${wan(x.bn)}</p>`:`<p>${x.t}</p>`}<button data-s="${i}" data-o="${k}">簽約</button></div>`).join(''):'<p class="dim">這個位置今年沒有談成</p>'}</section>`}).join('')+(hqTodo(S).sp?'<div class="bar ft"><button id="hqS">全部選固定金額</button><p class="dim">贊助從簽約後的下一站開始入帳，早點簽拿得比較多。</p></div>':'')}
function hqFin(S,co){const b=budget(S),N=calS(S).length,left=N-S.r,L=co.led,sal=b.sal.reduce((a,x)=>a+x[1],0),net=netOf(b),ln=(n,v,k,x='')=>`<tr><td>${n}${x?`<small>${x}</small>`:''}</td><td class="n">${v===''?'':wan(v)}</td><td class="n">${L[k]?wan(L[k]):'—'}</td></tr>`;
  const T=rankT(S,rankD(S)),p=T.findIndex(x=>x.id===S.team)+1,ran=S.n||S.any;
  return`<section class="pn"><h2>收入與支出</h2><table class="fn1"><tr><th></th><th class="n">整季</th><th class="n">目前累計</th></tr>${ln('母公司與老闆',b.owner,'owner')}${ln('獎金',b.prize,'prize',`去年第 ${co.last}`)}${ln('贊助',b.sp,'sp')}${b.pay?ln('車手帶來的資金',b.pay,'pay',payP(S)?`金主${satT(satOf(S,payP(S)))}`:''):''}${ln('贊助獎金','','bn')}${ln('車迷周邊','','fan')}${ln('引擎',-b.eng,'eng',tById(S.team).engine)}${b.sell?ln('賣引擎的利潤',b.sell,'sell'):''}${ln('車手薪水',-sal,'sal',b.sal.map(x=>`${x[0]} ${x[1].toLocaleString()}`).slice(0,3).join('、'))}${ln('工廠營運與人事',-b.ops,'ops')}${ln('研發','','rd')}${ln('引擎開發','','engd')}${ln('設施擴建','','fac')}${L.buy?ln('買斷與解約金','','buy'):''}${b.debt?ln('買斷分期',-b.debt,'debt'):''}${acFee(S)||L.ac?ln('青訓學院',-acFee(S),'ac'):''}${L.eq?ln('股權買賣','','eq'):''}${L.fun?ln('建築與活動','','fun'):''}${ln('場外事件','','ev')}</table></section>
  <section class="pn"><h2>還能花多少</h2><p class="bigm n">${wan(S.mt.$)}</p><p class="dim">可動用資金</p><dl class="pr1"><dt>剩下 ${left} 站的固定收支</dt><dd class="n">${net*left/N>=0?'+':''}${wan(net*left/N)}</dd><dt>照這樣到季末</dt><dd class="n">${wan(S.mt.$+net*left/N)}</dd><dt>季末老闆收回</dt><dd class="n">${wan(-sweep(S.mt.$+net*left/N))}</dd></dl><p class="dim">季末 1,500 萬以內全部留給你，超過的部分老闆收回六成。</p>${bbBox(S)}</section>
  <section class="pn"><h2>老闆的期望<small class="dim"> ${dfOf(S).i} ${dfOf(S).n}難度</small></h2><p class="bigm">車隊前 ${S.exp}</p><p>${ran?`目前第 ${p}，${p<=S.exp?'達標中 👍':`還差 ${p-S.exp} 名`}`:'賽季還沒開始'}</p><div class="mt1"><span>🏛️ 董事會信任</span><b class="n">${Math.round(S.mt.B)}</b><i><u class="${S.mt.B<30?'lo':''}" style="width:${S.mt.B}%"></u></i></div><p class="dim">季末會依名次加減信任。低於 20 就會被撤換，要去別隊重新開始。信任越高，老闆給的錢越多。</p>${S.bb&&S.bb.g?`<div class="ebx"><h2>💼 特別預算的條件</h2><p>${bbTx(S.bb.g)}${S.bb.g.t==='win'?`（目前 ${S.bb.g.c} 場）`:''}</p><p class="dn">沒做到：董事會信任 −${S.bb.g.lose}</p></div>`:''}</section>`}
const bbBox=S=>{const n=bbNo(S);return`<div class="ebx"><h2>簽車手的特別預算</h2>${bbLeft(S)?`<p>還有 <b class="n">${wan(bbLeft(S))}</b>，只能用在買斷和解約。</p>`:`<p class="dim">${n||'一年可以向董事會申請一次，拿到錢要答應條件。'}</p><button data-bb="1" ${n?'disabled':''}>進董事會簡報</button>`}</div>`};
$('#hqT').onclick=e=>{const b=e.target.closest('button');if(b){hqT=+b.dataset.t;AU.fx.sel(hqT*3);drawHq()}};
$('#hqB').onclick=e=>{const b=e.target.closest('button')||e.target.closest('tr.ck');if(!b)return;const S=season(),co=S.co,ok=()=>{AU.fx.good();save({season:S});drawHq()};if(hqT===5&&pplClick(b,S))return;if(hqT>=7){eqClick(b,S,ok);return}if(b.dataset.bb){toBd(null);return}
  if(b.dataset.k){hqK=b.dataset.k;AU.fx.sel(4);drawHq()}else if(b.dataset.w){hqS=+b.dataset.w;AU.fx.sel(6);drawHq()}else if(b.dataset.b){hqBd=+b.dataset.b;AU.fx.sel(7);drawHq()}else if(b.dataset.e){hqE=b.dataset.e;AU.fx.sel(5);drawHq()}
  else if(b.id==='enG'){if(enGo(S,hqE))ok()}else if(b.id==='enN'){if(enNext(S,hqE))ok()}
  else if(b.dataset.q){hqQ=b.dataset.q;hqBk=season().y;AU.fx.sel(5);drawHq()}else if(b.dataset.y){hqN=+b.dataset.y;AU.fx.sel(6);drawHq()}else if(b.dataset.x){hqBk=season().y;AU.fx.sel(4);drawHq()}else if(b.dataset.v){if(ebFund(S,+b.dataset.v))ok()}else if(b.id==='ebS'){if(ebStart(S))ok()}else if(b.id==='ecG'){if(enSign(S,hqQ,Math.min(hqN,3))){hqBk=0;ok()}}
  else if(b.id==='ebGo'){const e=S.ec[S.team],f=breakFee(S,S.team);if(S.eb.go){S.eb.go=0;ok()}else if(S.mt.$>=f||!f){S.eb.go=1;ok()}}
  else if(b.id==='hqGo'){if(rdStart(S,hqK,hqS,hqBd))ok()}
  else if(b.id==='hqA'){co.auto=!co.auto;if(co.auto)rdAuto(S);ok()}
  else if(b.dataset.f){const i=+b.dataset.f,l=facOf(S)[i],c=facCost(l);if(S.mt.$>=c&&!co.bd){S.mt.$-=c;co.led.fac=(co.led.fac||0)-c;co.bd={i,y:S.y+facYr(l)};ok()}}
  else if(b.id==='hqS'){coAutoSp(S);ok()}
  else if(b.dataset.o){const i=+b.dataset.s;co.sp[i]=co.of[i][+b.dataset.o];co.of[i]=null;ok()}};
$('#hqX').onclick=()=>{AU.fx.ok();toCal()};
// 工廠消息：右下角跳出，不擋操作
function coNews(S){const co=S.co;if(!co.news.length)return;const N=co.news;co.log=[...N.slice().reverse(),...(co.log||[])].slice(0,12);co.news=[];save({season:S});const t=$('#tst');t.innerHTML=N.slice(-3).map(n=>`<button class="${n.ok?'':'bad'}"><span>${n.e}</span>${n.t}</button>`).join('');t.hidden=false;clearTimeout(coNews.t);coNews.t=setTimeout(()=>t.hidden=true,7000)}
$('#tst').onclick=()=>{$('#tst').hidden=true;if(screen==='cal'&&!inGal)toHq(0)};
// 換季與撤換
function nextYear(){const S=season(),d=rankD(S),T=rankT(S,d),rk=Object.fromEntries(T.map((x,i)=>[x.id,i+1])),r=rk[S.team];coEnsure(S);
  // 季末結算只做一次；中途關掉頁面，回來接著看同一份邀約
  if(!S.ny){S.mt.B=clamp(S.mt.B+dfB(S,clamp((S.exp-r)*4,-16,12)),0,100);const f=bbEnd(S,r);winEnd(S,r);const M=S.log.flatMap(g=>g&&g.x?Object.values(g.x):[]),e=caEnd(S,r,T,DRIVERS[d[0].i].team===S.team,M.filter(p=>p&&p<4).length,M.filter(p=>p===1).length);S.ny={...e,rk,of:caOffers(S,rk),bb:f?bbTx(f):''};if(S.mt.B<20&&eqMe(S)>=51){S.mt.B=30;S.ny.O.push({e:'🏦',ok:1,t:'董事會想換掉你，但你才是大股東。會議很快就結束了。'})}save({season:S});achGive([S.ca.sw&&'a17',S.ca.bw>=3&&'a18',S.ca.rep>=65&&'a15',S.ca.rep>=85&&'a16'].filter(Boolean),S)}
  const bbF=S.ny.bb,go=(team,x)=>{stopFin();save({past:[{y:S.y,t:S.team,p:r,d:DRIVERS[d[0].i].name,c:T[0].id},...(load().past||[])].slice(0,20)});startSeason(S.y+1,S.tr,season(),{rk,team,...x})};
  if(S.mt.B>=20){toOff(go);return}
  const L=TEAMS.filter(t=>t.id!==S.team&&rk[t.id]>=Math.min(r-2,7)).sort((a,b)=>Math.abs(rk[a.id]-r-2)-Math.abs(rk[b.id]-r-2)).slice(0,3).sort((a,b)=>rk[a.id]-rk[b.id]);
  dialog(`${tById(S.team).name}決定換領隊`,`${bbF?`特別預算的條件沒有做到：${bbF}。`:`今年第 ${r}，老闆期望前 ${S.exp}。`}董事會投票後，請你離開。好消息是，圍場裡還有人想找你談。`,L.map(t=>[`接手${t.name}`,`今年第 ${rk[t.id]}。${DESC[t.id]}`,()=>go(t.id)]),0);$('#cd').hidden=true}
// ===== 人員頁與談判 =====
let ngPr=0,mT='d',mF='all',mP=0,ngC=null,ngN='',ngK='d',ngX=null,ngF=null;
const pTeam=p=>p.t?tById(p.t).name:'自由身',csSt=['','意向詢問','私下接觸','正式談判','待公布'],jobs=Object.keys(JOB);
const stat=(S,p)=>p.nt?`${tById(p.nt).name}（${S.y+1} 起）`:'';
const letT=(S,n,k)=>keepOf(S,n,k)?'副領隊續約':'季末離隊',letB=(S,p,k)=>`<button data-a="let"><b>到期後：${keepOf(S,p.n,k)?'交給副領隊續約':'讓他離隊'}</b><small>${keepOf(S,p.n,k)?k==='d'?'信任 45 以上才留得住。按一下改成離隊':'按一下改成離隊，由副手接任':'按一下改成交給副領隊續約'}</small></button>`;
function hqPpl(S,co){const me=S.team,D2=Object.values(S.pp).filter(p=>p.t===me),dr=D2.filter(p=>p.ro==='d'),rs=D2.filter(p=>p.ro==='r'),ins=Object.values(S.pp).filter(p=>p.nt===me&&p.t!==me),cs=S.mk.cs.filter(c=>c.y===S.y&&c.st<=4),sf=S.sf[me];
  const tr=n=>Math.round(trOf(S,n)??60),end=p=>S.aw&&S.aw[p.n]?`<small class="dn">🏥 還要 ${S.aw[p.n].l} 站，${S.aw[p.n].s}代打</small>`:p.nt?`<small class="${p.nt===me?'up':'dn'}">${p.nt===me?`已續約到 ${p.ny}`:`明年去${tById(p.nt).name}`}</small>`:`<small class="${p.y<=S.y?'dn':''}">${p.y<=S.y?`今年到期，${letT(S,p.n,'d')}`:`合約到 ${p.y}`}</small>`;
  const row=mT==='d'?Object.values(S.pp).filter(p=>p.t!==me&&(mF==='all'||mF==='end'&&(p.y<=S.y&&p.ro==='d')&&!p.nt||mF==='free'&&p.ro!=='d'||mF==='pay'&&p.pk)).sort((a,b)=>avg(b)-avg(a)):[...Object.entries(S.sf).filter(x=>x[0]!==me).flatMap(x=>Object.values(x[1])),...S.sff].filter(x=>mF==='all'||x.k===mF).sort((a,b)=>b.v-a.v);
  const n=dk?12:10,pg=Math.max(1,Math.ceil(row.length/n));mP=Math.min(mP,pg-1);
  const cell=p=>{const c=csOf(S,p.n),dn=csDone(S,p.n);return mT==='d'?`<button data-n="${p.n}"><i class="tg ${p.t?'tg-'+p.t:'no'}"></i><span><b>${p.n}</b><small>${p.age} 歲，${p.ro==='r'?pTeam(p)+'儲備':pTeam(p)}</small></span><span class="n v">${Math.round(avg(p))}</span><small class="ed ${p.nt?'dn':p.y<=S.y?'up':''}">${c?'📌 '+csSt[c.st]:dn?'今年談過了':p.nt?'明年已定案':p.pay&&!p.ro?`<span style="white-space:nowrap">帶 ${wan(p.pay)}</span>`:!p.ro?'隨時可簽':p.y<=S.y?'今年到期':`到 ${p.y}`}</small></button>`
    :`<button data-n="${p.n}"><i class="tg ${p.t?'tg-'+p.t:'no'}"></i><span><b>${p.n}</b><small>${JOB[p.k][0]}，${pTeam(p)}</small></span><span class="n v">${p.v}</span><small class="ed ${p.y<=S.y||!p.t?'up':''}">${c?'📌 '+csSt[c.st]:S.mk.sg.some(g=>g.n===p.n)?'即將報到':dn?'今年談過了':!p.t?'隨時可簽':p.y<=S.y?'今年到期':`到 ${p.y}`}</small></button>`};
  return`<section class="pn"><h2>我的車手<small class="dim">明年席位 ${seatsNext(S,me)} / 2</small></h2><div class="swr"><button data-ps="1">🥇 車手地位</button><button data-sw="1">🎧 對調工程師</button></div><div class="myd">${dr.sort((a,b)=>seatI(S,a.n)-seatI(S,b.n)).map(p=>`<button data-n="${p.n}" data-kk="d"><b>${p.n}${p.pos===1?'<i class="ps1">一號</i>':p.pos===2?'<i class="ps1 p2">二號</i>':''}</b><span class="n v">${Math.round(avg(p))}</span><small>信任 ${tr(p.n)}${ptOf(S,p.n)?`，處罰分 ${ptOf(S,p.n)}`:`，薪 ${wan(p.sal)}`}</small>${end(p)}</button>`).join('')}</div>
   <div class="eng">${dr.map(p=>{const z=seatI(S,p.n)%2?'r2':'re',x=sf[z],g=S.mk.sg.find(q=>q.k===z);return`<button data-n="${x.n}" data-kk="s"><span>🎧</span><span><b>${x.n}</b><small>${g?dk?`${g.n}即將接任`:`換${g.n}`:x.y<=S.y?'今年到期':dk?'賽道工程師':'工程師'}</small></span><span class="n v">${x.v}</span></button>`}).join('')}</div>
   <p class="rsv">${rs.length?`儲備：${rs.map(p=>`<button data-n="${p.n}" data-kk="d">${p.n} ${Math.round(avg(p))}<small class="${p.y<=S.y?'dn':'dim'}">${p.y<=S.y?'今年到期':`到 ${p.y}`}</small></button>`).join('')}`:'沒有儲備車手，可以從「儲備與自由身」直接簽'}${ins.length?`<br>明年加入：${ins.map(p=>`<b class="up">${p.n}</b>${p.nro==='r'?'（儲備）':''}${csOf(S,p.n)?.st===4?'（保密中）':''}`).join('、')}`:''}</p>
   <h2>總監</h2><div class="sfl">${SFK.slice(0,4).map(k=>{const x=sf[k],g=S.mk.sg.find(q=>q.k===k);return`<button data-n="${x.n}" data-kk="s"><span class="e">${JOB[x.k][1]}</span><span><b>${jobOf(S,k)}</b><small>${x.n}${g?`，${g.n}即將接任`:x.y<=S.y?'，今年到期':''}</small></span><span class="n v">${x.v}</span></button>`}).join('')}<button data-lg="1"><span class="e">${S.adv?LGJ[S.adv.job][1]:'🎖️'}</span><span><b>${S.adv?LGJ[S.adv.job][0]:'老將顧問'}</b><small>${S.adv?`${S.adv.n}，${S.adv.age} 歲`:`還沒有人，${S.lg.length} 位可以請`}</small></span><span class="n v">${S.adv?S.adv.k:'＋'}</span></button></div></section>
  <section class="pn mkt">${cs.length?`<div class="csl">${cs.map(c=>`<button data-n="${c.n}" data-kk="${c.k}"><b>${c.n}</b><small>${csSt[c.st]}${S.r<c.at?'，下一站後':'，現在可以進行'}</small></button>`).join('')}</div>`:''}
   <div class="fl"><button data-m="d" aria-pressed="${mT==='d'}">車手市場</button><button data-m="s" aria-pressed="${mT==='s'}">人員市場</button><span></span>${(mT==='d'?[['all','全部'],['end','今年到期'],['free','儲備與自由身'],['pay','帶資']]:[['all','全部'],...jobs.map(k=>[k,JOB[k][0].replace('總監','').replace('賽道','')])]).map(x=>`<button data-l="${x[0]}" aria-pressed="${mF===x[0]}">${x[1]}</button>`).join('')}</div>
   <div class="mk">${row.slice(mP*n,mP*n+n).map(cell).join('')||'<p class="dim">沒有符合的人</p>'}</div>
   <div class="pgn"><button data-p="-1" ${mP?'':'disabled'}>←</button><span class="n">${mP+1} / ${pg}</span><button data-p="1" ${mP<pg-1?'':'disabled'}>→</button><p class="dim">${S.mk.nw[0]?`📰 ${S.mk.nw[0].t}`:'第 10 站以後，其他車隊會開始決定明年的車手。'}</p></div></section>`}
function lgDlg(){const S=season(),x=S.adv,hide=()=>$('#cd').hidden=true;if(x){dialog(`${LGJ[x.job][0]}：${x.n}`,`${x.age} 歲，${x.nat}。${LGJ[x.job][2]}。年薪 ${wan(x.sal)}。`,[['繼續合作','維持現在的安排',()=>{}],['換一個職務','改做別的事',()=>lgJob(-1)],['結束合作','他會回到可以請的名單',()=>{const S=season();lgFire(S);save({season:S});drawHq()}]],0);hide();return}
  if(!S.lg.length){dialog('老將顧問','現在沒有退休的老將可以請。有車手退休後，再回來看看。',[['知道了','',()=>{}]],0);hide();return}
  dialog('請一位退休老將','簽約金 60 萬，之後每年付年薪。帶過你們車隊的老將，價格比較便宜。',[...S.lg.slice(0,4).map((q,i)=>[`${q.n}，${q.age} 歲`,`${q.nat}，實力 ${q.k}，年薪 ${wan(lgSal(S,q))}${q.me?'，曾是你的車手':''}`,()=>lgJob(i)]),['先不要','',()=>{}]],0);hide()}
function lgJob(i){const S=season();if(i>=0&&S.mt.$<60){dialog('資金不足','簽約金要 60 萬。',[['知道了','',()=>{}]],0);$('#cd').hidden=true;return}dialog('要請他做什麼',i>=0?`${S.lg[i].n}在等你的安排。`:`${S.adv.n}想聽聽新的工作。`,Object.entries(LGJ).map(([k,j])=>[`${j[1]} ${j[0]}`,j[2],()=>{const S=season();if(i>=0)lgHire(S,i,k);else S.adv.job=k;AU.fx.good();save({season:S});drawHq()}]),0);$('#cd').hidden=true}
function posDlg(S){const M=S.gd.filter(n=>S.pp[n].t===S.team),z=n=>S.pp[n].pos||0,now=M.find(n=>z(n)===1);if(S.mk.py===S.y){dialog('車手地位','今年已經調整過一次，明年才能再改。',[['知道了','',()=>{}]],0);$('#cd').hidden=true;return}
  const go=n=>()=>{const S=season(),o=setPos(S,n);save({season:S});AU.fx.ok();S.co.news.push({e:'🥇',ok:1,t:n?`${n}成為一號車手`:'兩位車手平等對待'});if(o.length)S.co.news.push({e:'🤝',ok:o.every(x=>x[1]>0),t:o.map(x=>`${x[0]}信任 ${x[1]>0?'+':'−'}${Math.abs(x[1])}`).join('、')});save({season:S});drawHq();coNews(S)};
  dialog('誰是一號車手？','一號車手信任上升，下一季起排在第一順位；二號車手的信任會下降。一年只能調整一次。',[...M.filter(n=>n!==now).map(n=>[`${n}是一號`,`${M.find(q=>q!==n)}變成二號車手`,go(n)]),...(M.some(n=>z(n))?[['兩人平等','沒有一號，也沒有二號',go('')]]:[]),['先不要','維持現在的安排',()=>{}]],0);$('#cd').hidden=true}
function pplClick(b,S){if(b.dataset.ps){posDlg(S);return 1}if(b.dataset.lg){lgDlg();return 1}if(b.dataset.sw){const i=S.gd.indexOf(seatOf(S,'re')),T=S.sf[S.team];dialog('對調兩位賽道工程師',`${T.r2.n}改跟${S.gd[i]}，${T.re.n}改跟${S.gd[i+1]}。默契要重新培養，兩位車手信任各 −3。`,[['對調','馬上生效',()=>{const S=season(),T=S.sf[S.team];[T.re,T.r2]=[T.r2,T.re];[S.mk.re,S.mk.r2]=[0,0];for(const j of[i,i+1])S.tr[j]=clamp(S.tr[j]-3,0,100);save({season:S});drawHq()}],['先不要','維持現在的搭配',()=>{}]],1);$('#cd').hidden=true;return 1}if(b.dataset.n){toNg(b.dataset.n,b.dataset.kk||mT);return 1}if(b.dataset.m){mT=b.dataset.m;mF='all';mP=0}else if(b.dataset.l){mF=b.dataset.l;mP=0}else if(b.dataset.p)mP+=+b.dataset.p;else return 0;AU.fx.sel(4);drawHq();return 1}
// ===== 談判場景：1600×900，深色電影感光影。人物只畫輪廓和衣著，不畫五官 =====
const FIGB='M-215 420C-214 90-190 12-64-36L-31-58V-86C-58-104-66-128-66-156C-66-206-38-232 0-232S66-206 66-156C66-128 58-104 31-86V-58L64-36C190 12 214 90 215 420Z';
// k：lead 領隊、drv 車手、agt 經紀人、bun 女經紀人、sf 工程人員
function fig(x,y,s,col,k,o={}){const f=o.flip?-1:1,u='g'+Math.round(x)+k,hat=k==='drv',suit=k==='lead'||k==='agt'||k==='bun',dk2='#101014';
 return`<g transform="translate(${x} ${y}) scale(${s*f} ${s})"><g class="fg ${o.c||''}"><defs><linearGradient id="${u}" x1="0" x2="1"><stop offset="0" stop-color="#17171c"/><stop offset=".62" stop-color="#5a5a66"/><stop offset="1" stop-color="#8b8b98"/></linearGradient><linearGradient id="${u}b" x1="0" x2="1" y1="0" y2=".6"><stop offset="0" stop-color="#0c0c0f"/><stop offset="1" stop-color="#2a2a32"/></linearGradient></defs>
 ${k==='bun'?`<circle cx="-8" cy="-250" r="30" fill="${col}" transform="translate(5 -2)"/><path d="M-78-150C-84-250 84-250 78-150C82-100 70-70 74-40H-74C-70-70-82-100-78-150Z" fill="${col}" transform="translate(6 -2)"/>`:''}
 <path d="${FIGB}" fill="${col}" transform="translate(7 -3)"/><path d="${FIGB}" fill="url(#${u}b)"/>
 ${k==='bun'?`<circle cx="-8" cy="-250" r="30" fill="#131317"/><path d="M-78-150C-84-250 84-250 78-150C82-100 70-70 74-40H-74C-70-70-82-100-78-150Z" fill="#131317"/>`:''}
 <path d="M-31-62V-92C-58-108-62-130-60-158C-58-204-34-222 2-222S62-200 62-156C62-128 54-106 31-92V-62C14-44-14-44-31-62Z" fill="url(#${u})"/>
 <path d="M-31-84C-12-70 14-70 33-88V-62C14-44-14-44-31-62Z" fill="#000" opacity=".35"/>
 ${hat?`<path d="M-68-168C-74-250 74-250 68-168C30-184-34-184-68-168Z" fill="${col}"/><path d="M-68-168C-74-250-20-240-6-238C-34-226-46-200-44-176Z" fill="#000" opacity=".35"/><path d="M8-178C60-182 112-172 122-156C96-150 50-156 12-164Z" fill="${col}"/><path d="M8-172C60-176 112-168 122-156C96-150 50-156 12-164Z" fill="#000" opacity=".4"/>`
 :k==='bun'?'<path d="M-64-150C-70-226 20-236 66-160C52-196 10-204-30-186C-52-176-58-160-64-150Z" fill="#131317"/>'
 :k==='sf'?'<path d="M-64-160C-76-250 76-250 66-160C58-196 30-206 0-206S-54-196-64-160Z" fill="#1a1a1f"/><path d="M-52-156H-10M12-156H54M-10-156H12" stroke="#0a0a0c" stroke-width="6" fill="none"/><rect x="-54" y="-164" width="44" height="26" rx="8" fill="#0a0a0c" opacity=".55"/><rect x="12" y="-164" width="44" height="26" rx="8" fill="#0a0a0c" opacity=".55"/>'
 :k==='agt'?'<path d="M-64-152C-80-252 82-256 68-150C66-190 40-204 4-200C-30-198-56-190-64-152Z" fill="#26262d"/>':'<path d="M-64-150C-76-250 78-250 67-152C62-186 44-200 6-202C-32-202-58-188-64-150Z" fill="#101014"/>'}
 ${suit?`<path d="M-31-60L2 74L35-60C16-40-12-40-31-60Z" fill="#cfcfd8"/><path d="M-9-34H13L19 40L3 72L-14 40Z" fill="${k==='lead'?col:'#3b3b46'}"/><path d="M-64-36L-31-60L2 74L-20 104L-84 26Z" fill="#1b1b21"/><path d="M68-36L35-60L2 74L24 104L90 26Z" fill="#26262e"/>${k==='lead'?`<circle cx="70" cy="70" r="9" fill="${col}"/>`:''}`
 :`<path d="M-54-42L-34-66C-14-44 14-44 36-66L58-42C30-14-28-14-54-42Z" fill="${hat?col:'#3b3b46'}"/><path d="M3-20V400" stroke="#000" stroke-width="5" opacity=".6"/>${hat?`<path d="M-186 60C-150 20-110 0-70-16L-62 8C-100 24-136 48-166 92Z" fill="${col}" opacity=".85"/><path d="M190 60C154 20 114 0 74-16L66 8C104 24 140 48 170 92Z" fill="${col}"/>`:''}${o.lg?`<image href="${o.lg}" x="${f>0?52:-108}" y="62" width="56" height="56" transform="scale(${f} 1)"/>`:''}`}
 </g></g>`}
const rg=(id,c,a=.9)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`,lg=(id,...s)=>`<linearGradient id="${id}" x2="0" y2="1">${s.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}" ${a!=null?`stop-opacity="${a}"`:''}/>`).join('')}</linearGradient>`;
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
// 蓋著車罩的賽車
const CARC='M0 118C10 96 60 92 118 86C170 80 196 58 240 40C262 30 280 8 306 6C330 4 338 24 352 40C400 58 470 60 520 58L540 6H604L598 118Z';
function sceneBg(k,me,A){const R=(a,b)=>a+Math.abs(Math.sin(a*12.9+b*78.2)*43758.5)%1*(b-a);switch(k){
 case'call':return`<defs>${lg('c1',[0,'#1a1f2c'],[1,'#07080b'])}${lg('c2',[0,'#3a2417'],[1,'#0b0706'])}${rg('c3','#ffb867',.55)}${rg('c4','#7fa8ff',.35)}<clipPath id="cl"><path d="M0 0H900L660 900H0Z"/></clipPath><clipPath id="cr"><path d="M914 0H1600V900H674Z"/></clipPath></defs>
  <g clip-path="url(#cl)"><rect width="1000" height="900" fill="url(#c1)"/>${rep(5,i=>`<rect x="${40+i*170}" y="60" width="150" height="430" fill="#0c1220" stroke="#2b3550" stroke-width="4"/>`)}${rep(46,i=>`<rect x="${50+i*71%820}" y="${300+i*53%170}" width="9" height="13" fill="${i%3?'#ffd98a':'#8fb4ff'}" opacity="${.35+i%4*.15}"/>`)}<circle cx="330" cy="330" r="420" fill="url(#c4)"/></g>
  <g clip-path="url(#cr)"><rect x="600" width="1000" height="900" fill="url(#c2)"/><circle cx="1180" cy="230" r="430" fill="url(#c3)"/>${rep(9,i=>`<rect x="${1010+i*66}" y="${120+i%2*8}" width="44" height="${190-i%3*16}" fill="${['#6b3a22','#4a2b1c','#80502d'][i%3]}"/>`)}<rect x="980" y="306" width="640" height="14" fill="#241208"/><path d="M1130 0V60M1080 110L1130 60L1180 110Z" stroke="#ffcf8f" stroke-width="5" fill="#ffcf8f"/></g>
  <path d="M900 0L660 900" stroke="${me}" stroke-width="12"/>`;
 case'din':return`<defs>${lg('d1',[0,'#2a1410'],[.6,'#160b09'],[1,'#080505'])}${rg('d2','#ffb765',.75)}${rg('d3','#ffd9a0',.9)}${lg('d4',[0,'#5b1f1b'],[1,'#1d0a09'])}</defs><rect width="1600" height="900" fill="url(#d1)"/>${rep(8,i=>`<rect x="${440+i*92}" y="96" width="10" height="210" fill="#0d0605"/>`)}${rep(3,j=>`<rect x="430" y="${156+j*74}" width="740" height="8" fill="#0d0605"/>`)}${rep(27,i=>`<path d="M${462+i*46%700} ${156+(i%3)*74}v-34q0-9 5-9v-12h7v12q5 0 5 9v34z" fill="${['#33201a','#4d2b20','#26402f'][i%3]}"/>`)}<circle cx="800" cy="150" r="560" fill="url(#d2)" class="flk"/><path d="M800 0V74" stroke="#120806" stroke-width="6"/><path d="M700 128C710 84 890 84 900 128Z" fill="#1c0e0a"/><ellipse cx="800" cy="130" rx="98" ry="15" fill="url(#d3)"/>${rep(7,i=>`<path d="M${i*48-20} 0C${i*48+20} 300 ${i*48-30} 600 ${i*48+6} 900H${i*48+44}C${i*48+14} 600 ${i*48+60} 300 ${i*48+24} 0Z" fill="url(#d4)" opacity="${.9-i*.07}"/>`)}`;
 case'yac':return`<defs>${lg('y1',[0,'#050a18'],[.55,'#13284a'],[1,'#1f3d66'])}${rg('y2','#cfe0ff',.5)}${lg('y3',[0,'#142c4c'],[1,'#040811'])}</defs><rect width="1600" height="900" fill="url(#y1)"/>${rep(60,i=>`<circle cx="${i*137%1600}" cy="${i*71%330}" r="${1+i%3*.7}" fill="#fff" opacity="${.3+i%5*.12}"/>`)}<circle cx="820" cy="170" r="300" fill="url(#y2)"/><circle cx="820" cy="170" r="62" fill="#f1f5ff"/><g>${rep(34,i=>`<rect x="${i*50}" y="${392-(i*37%74)}" width="42" height="${(i*37%74)+20}" fill="#081226"/>`)}${rep(80,i=>`<rect x="${i*61%1600}" y="${352+i*17%50}" width="5" height="5" fill="#ffd98a" opacity="${.4+i%4*.15}"/>`)}</g><rect y="410" width="1600" height="490" fill="url(#y3)"/><g class="wav">${rep(22,i=>`<rect x="${760-i*5+(i*53%50)}" y="${424+i*15}" width="${110+i*9-(i*31%70)}" height="4" rx="2" fill="#dbe7ff" opacity="${.65-i*.024}"/>`)}</g><path d="M0 540H1600" stroke="#e9eef8" stroke-width="7"/><path d="M0 596H1600M0 648H1600" stroke="#9fb0cc" stroke-width="3" opacity=".7"/>${rep(12,i=>`<path d="M${i*144+20} 536V760" stroke="#dfe6f2" stroke-width="6"/>`)}<path d="M0 60Q400 170 800 70T1600 60" stroke="#26344d" stroke-width="4" fill="none"/>${rep(17,i=>`<circle cx="${i*100}" cy="${[60,92,112,120,113,97,76,71,70,72,78,83,84,82,76,68,60][i]}" r="8" fill="#ffe1a6" class="flk"/>`)}`;
 case'jet':return`<defs>${lg('j1',[0,'#2b2a30'],[1,'#0b0b0e'])}${lg('j2',[0,'#28406e'],[.55,'#d98a5b'],[1,'#f6cf94'])}${rg('j3','#ffc98f',.5)}</defs><rect width="1600" height="900" fill="url(#j1)"/><path d="M0 40C500-10 1100-10 1600 40V90C1100 40 500 40 0 90Z" fill="#3b3a42"/><path d="M0 96C500 46 1100 46 1600 96" stroke="#ffe7c4" stroke-width="7" fill="none" opacity=".85"/><path d="M0 470H1600V520H0Z" fill="#201f25"/>${rep(5,i=>{const x=40+i*330;return`<clipPath id="w${i}"><rect x="${x}" y="150" width="190" height="260" rx="88"/></clipPath><rect x="${x-16}" y="134" width="222" height="292" rx="104" fill="#1a191e"/><g clip-path="url(#w${i})"><rect x="${x}" y="150" width="190" height="260" fill="url(#j2)"/><g class="cld"><ellipse cx="${x+40}" cy="372" rx="120" ry="26" fill="#fff" opacity=".55"/><ellipse cx="${x+210}" cy="346" rx="90" ry="18" fill="#fff" opacity=".4"/></g></g><circle cx="${x+95}" cy="380" r="260" fill="url(#j3)"/>`})}<path d="M120 900V500C120 420 210 400 290 410C340 418 350 470 350 520V900ZM1480 900V500C1480 420 1390 400 1310 410C1260 418 1250 470 1250 520V900Z" fill="#4a3426"/><path d="M120 900V500C120 420 210 400 290 410" stroke="#7a5a42" stroke-width="6" fill="none"/>`;
 case'glf':return`<defs>${lg('f1',[0,'#2b2547'],[.42,'#c0604f'],[.62,'#f3b06b'],[1,'#f9d9a0'])}${rg('f2','#ffe9b8',.95)}${lg('f3',[0,'#37513a'],[1,'#0c1610'])}</defs><rect width="1600" height="900" fill="url(#f1)"/><circle cx="640" cy="350" r="330" fill="url(#f2)"/><circle cx="640" cy="350" r="52" fill="#fff6dc"/><path d="M0 430C200 360 420 410 640 384S1200 330 1600 420V900H0Z" fill="#6e4a52" opacity=".8"/><path d="M0 480C260 420 520 470 820 440S1300 410 1600 470V900H0Z" fill="#3f3b45"/>${rep(26,i=>`<path d="M${i*66-10} ${470-(i%2)*8}l${20+i%3*5}-${70+i*29%60}l${20+i%3*5} ${70+i*29%60}z" fill="#1d2a24"/>`)}<path d="M0 520C360 460 700 560 1100 500S1500 500 1600 520V900H0Z" fill="url(#f3)"/><g class="cld"><ellipse cx="400" cy="486" rx="420" ry="20" fill="#ffe3c0" opacity=".3"/><ellipse cx="1200" cy="470" rx="380" ry="16" fill="#ffe3c0" opacity=".26"/></g><path d="M800 520V270" stroke="#f4f4f4" stroke-width="6"/><path d="M803 272L890 300L803 330Z" fill="${me}"/><ellipse cx="800" cy="524" rx="34" ry="7" fill="#08100b"/>`;
 case'noo':return`<defs>${lg('n1',[0,'#10131d'],[1,'#050507'])}${rg('n2','#ff8a3c',.7)}${lg('n3',[0,'#b2231b'],[1,'#6b110d'])}${lg('n4',[0,'#6d4527'],[1,'#2a180d'])}</defs><rect width="1600" height="900" fill="url(#n1)"/><rect x="140" y="110" width="1320" height="640" fill="#1b100a"/><circle cx="800" cy="300" r="620" fill="url(#n2)"/>${rep(11,i=>`<rect x="${470+i*62}" y="${300+i%2*6}" width="34" height="${120-i%3*18}" fill="#f1e2c2" opacity=".85"/><path d="M${487+i*62} ${312+i%2*6}v${90-i%3*18}" stroke="#7a2a1c" stroke-width="5" stroke-dasharray="12 9"/>`)}<rect x="110" y="86" width="1380" height="26" fill="#2c1a0f"/>${rep(7,i=>`<path d="M${152+i*188} 112H${330+i*188}V266C${290+i*188} 276 ${200+i*188} 258 ${152+i*188} 268Z" fill="url(#n3)"/>`)}<g fill="#fbe9d2">${rep(7,i=>`<circle cx="${241+i*188}" cy="186" r="38" fill="none" stroke="#fbe9d2" stroke-width="7"/><path d="M${223+i*188} 186h36M${241+i*188} 168v36" stroke="#fbe9d2" stroke-width="7"/>`)}</g>${[90,1510].map(x=>`<circle cx="${x}" cy="250" r="190" fill="url(#n2)" class="flk"/><ellipse cx="${x}" cy="250" rx="50" ry="70" fill="#ff6a34"/><path d="M${x-48} 230h96M${x-50} 252h100M${x-48} 274h96" stroke="#a8301a" stroke-width="4"/>`).join('')}<rect y="600" width="1600" height="300" fill="url(#n4)"/><rect y="596" width="1600" height="10" fill="#a06a3f"/>${rep(40,i=>`<path d="M${i*83%1600} ${i*47%560}l-8 46" stroke="#9db4d8" stroke-width="2" opacity=".28" class="rain"/>`)}`;
 case'gal':return`<defs>${lg('a1',[0,'#1c1c22'],[1,'#0a0a0d'])}${rg('a2','#fff2d6',.4)}${lg('a3',[0,'#fff2d6',.34],[1,'#fff2d6',0])}</defs><rect width="1600" height="900" fill="url(#a1)"/><rect y="560" width="1600" height="340" fill="#141318"/><path d="M0 560H1600" stroke="#32313a" stroke-width="5"/><circle cx="800" cy="270" r="620" fill="url(#a2)"/><path d="M700 0L470 470H1130L900 0Z" fill="url(#a3)"/><rect x="520" y="60" width="560" height="380" fill="#7d6236"/><rect x="536" y="76" width="528" height="348" fill="#0b0b0e"/><g transform="translate(560 88) scale(.5)"><path d="${outline(TRACK.id)}" fill="none" stroke="${me}" stroke-width="24" stroke-linejoin="round"/><path d="${outline(TRACK.id)}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></g>${[130,1290].map(x=>`<rect x="${x}" y="150" width="200" height="250" fill="#54442a"/><rect x="${x+12}" y="162" width="176" height="226" fill="#23222a"/><circle cx="${x+100}" cy="270" r="52" fill="none" stroke="#6b6a78" stroke-width="10"/>`).join('')}${[420,1180].map(x=>`<path d="M${x} 470V640" stroke="#b7964f" stroke-width="10"/><circle cx="${x}" cy="464" r="13" fill="#d8b466"/>`).join('')}<path d="M420 484Q800 610 1180 484" stroke="#8e1b17" stroke-width="13" fill="none"/>`;
 case'pre':{const L=LOGO[sel];return`<defs>${rg('p2','#ffffff',.34)}${lg('p3',[0,'#1c1c22'],[1,'#0a0a0c'])}</defs><rect width="1600" height="900" fill="${L.bg}"/>${rep(40,i=>`<image href="${L.i}" x="${(i%10)*165-20+(Math.floor(i/10)%2)*70}" y="${Math.floor(i/10)*150-20}" width="118" height="118" opacity=".95"/>`)}<rect width="1600" height="900" fill="#000" opacity=".3"/><circle cx="800" cy="230" r="760" fill="url(#p2)"/>`}
 default:{const L=LOGO[sel];return`<defs>${lg('o1',[0,'#17171c'],[1,'#0a0a0d'])}${lg('o2',[0,'#0a1222'],[1,'#18233a'])}${rg('o3','#fff',.34)}${lg('o4',[0,'#fff',.3],[1,'#fff',0])}</defs><rect width="1600" height="900" fill="url(#o1)"/><rect x="0" y="70" width="1600" height="420" fill="url(#o2)"/><g transform="translate(470 300)"><ellipse cx="330" cy="124" rx="420" ry="26" fill="#000" opacity=".5"/><path d="M260-230L-20 150H690L420-230Z" fill="url(#o4)"/><path d="${CARC}" fill="#c9cbd4"/><path d="M118 86C170 80 196 58 240 40C262 30 280 8 306 6L290 118H0C10 96 60 92 118 86Z" fill="#fff" opacity=".4"/><path d="M180 70l14 48M330 20l-8 98M420 58l6 60M540 6l-10 112" stroke="#8f93a3" stroke-width="4"/><rect x="0" y="108" width="600" height="10" fill="${L.bg}"/></g>${rep(26,i=>`<rect x="${i*63}" y="${118+i%4*30}" width="26" height="8" fill="#ffe2ad" opacity="${.16+i%3*.12}"/>`)}${rep(5,i=>`<rect x="${i*400-8}" y="70" width="16" height="420" fill="#0a0a0d"/>`)}<rect y="486" width="1600" height="12" fill="${L.bg}"/><rect y="60" width="1600" height="12" fill="#0a0a0d"/><path d="M0 0H1600V60H0Z" fill="#101014"/><path d="M200 34H620M980 34H1400" stroke="#fff" stroke-width="8" opacity=".85"/><circle cx="410" cy="60" r="330" fill="url(#o3)"/><circle cx="1190" cy="60" r="330" fill="url(#o3)"/>`}}}
// 前景：桌面、餐具、鏡頭
function sceneFg(k,me){switch(k){
 case'din':return`<ellipse cx="800" cy="800" rx="900" ry="200" fill="#e9dcc6"/><ellipse cx="800" cy="806" rx="900" ry="200" fill="#000" opacity=".28"/><g>${[660,900].map(x=>`<path d="M${x} 640v70M${x-34} 712h68" stroke="#f5efe2" stroke-width="5"/><path d="M${x-30} 560c0 60 10 82 30 82s30-22 30-82z" fill="#7d1420"/><path d="M${x-30} 540v20c0 60 10 82 30 82s30-22 30-82v-20z" fill="#fff" opacity=".22"/>`).join('')}<rect x="770" y="610" width="24" height="90" fill="#f7eedb"/><path d="M782 566c-14 20-10 40 0 42c10-2 14-22 0-42z" fill="#ffd37a" class="flk"/></g>`;
 case'jet':return`<path d="M430 660H1170L1230 900H370Z" fill="#5a3f2c"/><path d="M430 660H1170L1176 684H424Z" fill="#a37a58"/><rect x="730" y="600" width="70" height="62" rx="6" fill="#e8e8ee"/><path d="M800 614q26 0 26 20t-26 20" stroke="#e8e8ee" stroke-width="8" fill="none"/>`;
 case'noo':return`<rect y="640" width="1600" height="260" fill="#3a2212"/><rect y="634" width="1600" height="14" fill="#c08250"/>${[640,960].map(x=>`<path d="M${x-80} 590H${x+80}C${x+76} 640 ${x+40} 664 ${x} 664S${x-76} 640 ${x-80} 590Z" fill="#e9e3da"/><ellipse cx="${x}" cy="590" rx="80" ry="15" fill="#a8562a"/><path d="M${x+20} 590l90-84M${x+34} 594l90-84" stroke="#2a180d" stroke-width="7"/><g class="stm"><path d="M${x-26} 560c-22-34 22-50 0-92M${x+14} 556c-22-34 22-50 0-92" stroke="#fff" stroke-width="9" fill="none" opacity=".35" stroke-linecap="round"/></g>`).join('')}`;
 case'off':return`<path d="M160 690H1440L1600 900H0Z" fill="#1d1c22"/><path d="M160 690H1440L1452 706H148Z" fill="${me}"/><path d="M0 900L160 700H1440L1600 900Z" fill="#fff" opacity=".04"/>`;
 case'pre':return`<path d="M220 640H1380V900H220Z" fill="#101014"/><rect x="220" y="634" width="1160" height="12" fill="${me}"/><g>${[600,660,930,990].map((x,i)=>`<path d="M${x} 640L${x+(i%2?14:-14)} 560" stroke="#2c2c34" stroke-width="9"/><ellipse cx="${x+(i%2?16:-16)}" cy="546" rx="17" ry="26" fill="${['#e10600','#33333c','#4a6cf0','#33333c'][i]}"/>`).join('')}</g><g class="fls2">${[[130,520],[420,470],[1240,500],[1500,460],[800,430]].map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="120" fill="url(#p2)" style="--i:${i}"/><path d="M${p[0]} ${p[1]-70}L${p[0]+9} ${p[1]-9}L${p[0]+70} ${p[1]}L${p[0]+9} ${p[1]+9}L${p[0]} ${p[1]+70}L${p[0]-9} ${p[1]+9}L${p[0]-70} ${p[1]}L${p[0]-9} ${p[1]-9}Z" fill="#fff" style="--i:${i}"/>`).join('')}</g>`;
 default:return''}}
// P＝對方 {k 造型, col 顏色, lg 隊徽}；mood 1 好 -1 壞
function scene(k,P,mood){const me=LOGO[sel].bg,m=mood>0?'gd':mood<0?'bd':'',solo=P.solo,X=k==='call'?[330,1190]:k==='pre'?[560,1040]:[430,1090],y=k==='call'?600:k==='glf'||k==='yac'?590:570;
 return`<svg viewBox="0 0 1600 900" class="scn" aria-hidden="true" preserveAspectRatio="xMidYMin slice">${sceneBg(k,me)}${k==='call'?`<g clip-path="url(#cl)">${fig(X[0],y,1.35,me,'lead',{})}<rect x="${X[0]+72}" y="${y-262}" width="30" height="112" rx="8" fill="#050507" stroke="#8b8b98" stroke-width="3" transform="rotate(9 ${X[0]+86} ${y-206})"/></g>${solo?'':`<g clip-path="url(#cr)">${fig(X[1],y,1.35,P.col,P.k,{flip:1,c:m})}<rect x="${X[1]-104}" y="${y-262}" width="30" height="112" rx="8" fill="#050507" stroke="#8b8b98" stroke-width="3" transform="rotate(-9 ${X[1]-88} ${y-206})"/></g>`}<g class="eq" transform="translate(782 450)">${rep(9,i=>`<rect x="${i*17-76}" y="-30" width="9" height="60" rx="4" fill="#fff" style="--i:${i}"/>`)}</g>`
 :`${P.paper?'':fig(X[0],y,1.35,me,'lead',{})}${solo?'':fig(P.paper?(document.documentElement.classList.contains('dk')?1130:800):X[1],y,1.35,P.col,P.k,{flip:1,c:m,lg:P.lg})}`}${sceneFg(k,me)}<rect width="1600" height="900" fill="url(#vg)"/><defs><radialGradient id="vg" cx=".5" cy=".36" r=".78"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".72"/></radialGradient></defs></svg>`}
// ---- 談判頁 ----
function toNg(n,k){const S=season();AU.set('ng');ngN=n;ngK=k||'d';ngC=csOf(S,n)||null;ngX=null;ngF=null;ngPr=0;drawNg();show('ng')}

function drawNg(){const S=season(),k=ngK,p=k==='s'?sfFind(S,ngN):S.pp[ngN];if(!p){toHq(5);return}const c=ngC=csOf(S,ngN)||null,own=p.t===S.team&&(k==='s'||p.ro==='d'),dn=csDone(S,ngN),st=c?c.st:0,wait=c&&S.r<c.at&&c.st<4,A=k==='d'?AGENTS[p.ag]:null;
  $('#ngH').textContent=own?`和${p.n}談續約`:`${p.n}${k==='s'?'，'+JOB[p.k][0]:''}`;
  $('#ngS').innerHTML=(own?[[3,'正式談判'],[4,k==='s'?'完成':'發布會']]:[[1,'意向詢問'],[2,'私下接觸'],[3,'正式談判'],[4,k==='s'?'完成':'發布會']]).map(x=>`<span class="${st>x[0]||ngX&&ngX.fin?'ok':st===x[0]||!c&&x[0]===(own?3:1)?'on':''}">${x[1]}</span>`).join('');
  // 右側：人物資料
  const kn=c?c.kn||0:own?9:dn?Math.max(1,dn.kn||0):0,[v,F]=c?cInt(S,c):k==='s'?sfInterest(S,p):interest(S,p,null),R=k==='d'&&REL[p.n]||[[],[],[],[]];
  $('#ngP').innerHTML=`<div class="wh"><i class="tg ${p.t?'tg-'+p.t:'no'}"></i><div><b>${p.n}</b><small>${k==='s'?JOB[p.k][0]:p.nat}，${p.age} 歲，${pTeam(p)}${p.ro==='r'?'儲備車手':''}</small></div><span class="n">${k==='s'?p.v:Math.round(avg(p))}</span></div>
   ${k==='d'?`<div class="ab">${[['單圈',p.q],['正賽',p.r],['保胎',p.ty],['攻防',p.df],['雨戰',p.wet],['穩定',p.st]].map(x=>`<div class="st1"><span>${x[0]}</span><i><u style="width:${Math.max(4,(x[1]-55)/43*100)}%"></u></i><span class="n">${x[1]}</span></div>`).join('')}</div>`:`${PINFO[p.n]?`<p class="bio">${PINFO[p.n][1]}</p>`:''}<p class="dim">${JOB[p.k][2]}。${own?'':p.k==='re'?`你們現在是${['re','r2'].map(z=>`${S.sf[S.team][z].n} ${S.sf[S.team][z].v}（${seatOf(S,z)}）`).join('、')}。`:`你們現在的${JOB[p.k][0]}是 ${S.sf[S.team][p.k].v}。`}</p>`}
   <dl class="pr1"><dt>合約</dt><dd>${p.nt?`明年去${tById(p.nt).name}`:!p.t?'沒有合約':p.y<=S.y?'今年到期':`到 ${p.y} 年底`}</dd>${p.t?`<dt>目前年薪</dt><dd class="n">${wan(p.sal)}</dd>`:''}${p.pk?`<dt>帶來資金</dt><dd class="${p.pay?'up':'dn'}">${p.pay?`每季 ${wan(p.pay)}`:'金主已撤資'}</dd><dt>資金來源</dt><dd>${p.pk}${p.pay&&p.t===S.team&&p.ro==='d'?`，${satT(satOf(S,p.n))} <span class="n">${Math.round(satOf(S,p.n))}</span>`:''}</dd>`:''}${A?`<dt>經紀人</dt><dd>${A[0]}，交情 ${S.mk.ag[p.ag]>=65?'很好':S.mk.ag[p.ag]>=40?'普通':'不好'}</dd>`:''}<dt>最在意</dt><dd>${kn||own?CARN[p.care]:'還不清楚'}</dd>${k==='d'?`<dt>車迷熱度</dt><dd><span class="n">${Math.round(fanOf(p))}</span>，${fanT(fanOf(p))}</dd>`:''}${k==='d'&&(wishKn(S,p)||own)?`<dt>兒時夢想</dt><dd>${wishKn(S,p)?wishOf(p)?tById(wishOf(p)).name:'沒有特別提過':'他還不想說'}</dd>`:''}${k==='d'&&ptOf(S,p.n)?`<dt>處罰分</dt><dd class="${ptOf(S,p.n)>=8?'dn':''}">${ptOf(S,p.n)} / 12</dd>`:''}${k==='d'?skRow(S,p):''}${R[0].length?`<dt>好友</dt><dd>${R[0].join('、')}</dd>`:''}${R[1].length?`<dt>不合</dt><dd>${R[1].join('、')}</dd>`:''}</dl>
   <div class="itr"><span>對你們的意願</span><b class="n">${kn||own?v>=62?'很高':v>=46?'可以談':v>=34?'普通':'很低':'未知'}</b><i><u class="${v<34?'lo':''}" style="width:${kn||own?v:0}%"></u></i>${kn||own?`<ul>${F.slice(0,own?3:kn+1).map(x=>`<li class="${x[1]>0?'up':'dn'}">${x[1]>0?'＋':'－'} ${x[0]}</li>`).join('')}</ul>`:'<small class="dim">打過電話才會知道</small>'}</div>`;
  let sc='call',tx='',op='',who='';const cl=p.t?LOGO[p.t].bg:'#a9a9b6',PF={k:k==='s'?her(p.n)?'bun':'sf':'drv',col:cl,lg:p.t?LOGO[p.t].i:''},AF=A?{k:['bun','agt','bun','agt','agt','agt'][p.ag],col:'#ffb765'}:{...PF,col:cl};const T=c&&c.st===3?terms(S,c):null,hello=(a,b)=>{tx=a;op=b};
  if(ngX){sc=ngX.sc;tx=ngX.tx;op=ngX.op||`<button class="go" data-a="ok">${ngX.go||'繼續'}</button>`}
  else if(p.nt&&!(c&&c.st===4))hello(`<p>${p.n}明年的去處已經定案：${tById(p.nt).name}。</p>`,'');
  else if(dn&&!c)hello(`<p>今年已經和${p.n}談過了。明年再說。</p>`,own&&p.y<=S.y?letB(S,p,k):'');
  else if(!c&&own){sc='off';hello(`<p>${p.y>S.y?`${p.n}的合約到 ${p.y} 年底，還不急，但早點談通常比較好談。`:`${p.n}的合約今年到期。第 10 站之後，其他車隊就能找他。`}</p>`,k==='d'&&seatsNext(S,S.team)>=2&&p.y<=S.y?'<p class="dim">明年的兩個席位都排滿了，沒有位子續約。</p>':`<button class="go" data-a="own">請他到辦公室</button>`+(p.y<=S.y?letB(S,p,k):''))}
  else if(!c&&k==='s'&&(p.k==='re'?['re','r2']:[p.k]).every(z=>S.mk.sg.some(g=>g.k===z)))hello(`<p>已經有人要來接${JOB[p.k][0]}了，等他報到之後再說。</p>`,'');
  else if(!c)hello(`<p>${k==='s'?`直接打給${p.n}本人。`:`${A[0]}是${p.n}的經紀人。先打一通電話，探探有沒有機會。`}</p><p class="dim">從電話到簽約至少要三站。${p.y>S.y&&p.t?'他還有合約，成功的話要付買斷費。':''}</p>`,`<button class="go" data-a="new">☎️ ${k==='d'&&p.ro!=='d'?'撥電話，談正式席位':'撥電話'}</button>`+(k==='d'&&p.ro!=='d'?(z=>`<button data-a="rsv" ${z?'disabled':''}><b>🪑 ${p.t===S.team?'續約一年，繼續當儲備':'直接簽為儲備車手'}</b><small>${z||`年薪 ${wan(rsvSal(p))}，不用另外談判，${p.t===S.team?`延長到 ${Math.max(p.y,S.y)+1} 年`:p.t?'明年加入':'馬上報到'}`}</small></button>`)(rsvNo(S,p)):''));
  else if(wait){sc=c.st===2?'call':'off';hello(`<p>${c.st===2?'對方答應見面，約在下一站之後。':'雙方同意坐下來談，時間約在下一站之後。'}</p>`,'')}
  else if(c.st===1){sc='call';c.hl??=pick(k==='s'?['「喂？……喔，是你。等我一下，我走到外面。」']:HELLO[A[1]]);hello(`<p class="q">${c.hl}</p>`,CALL.map((x,i)=>`<button data-a="call" data-o="${i}"><b>${x[0]}</b><small>${k==='s'?x[1].replace('他明年的計畫','你明年的計畫').replace('我們想要他','我們想要你'):x[1]}</small><small class="dim">${k==='s'?x[2].replace('對經紀人關係好','先拉近距離'):x[2]}</small></button>`).join(''))}
  else if(c.st===2&&!c.ve){c.vs??=venues();sc='call';hello('<p>在哪裡見面？地方選得好，話就好談。</p>',c.vs.map(q=>{const V=VENUE[q],no=S.mt.$<V[2];return`<button data-a="ven" data-o="${q}" ${no?'disabled':''}><b>${V[0]}</b><small>${V[1]}</small><small class="dim">花費 ${wan(V[2])}，走漏風險${V[4]>=.18?'高':V[4]>=.1?'中':'低'}</small></button>`}).join(''))}
  else if(c.st===2){sc=c.ve;const t=talkOf(c.tk[c.ti]),m=mates(S,c.rep)[0]||'隊友';hello(`<p class="dim">第 ${c.ti+1} 個問題，共 3 個</p><p class="q">${t.q.replace('{m}',m)}</p>`,t.o.map((x,i)=>`<button data-a="talk" data-o="${i}"><b>${x[0]}</b>${x[2]?'<small class="dim">這是承諾，他會記得</small>':''}</button>`).join(''))}
  else if(c.st===3){sc='off';if(!c.pa){c.pa=3+(p.ag!=null&&S.mk.ag[p.ag]>=65?1:0)}const hold=k==='d'?Object.values(S.pp).filter(q=>q!==p&&q.n!==c.sw&&(q.nt?q.nt===S.team&&q.nro==='d':q.t===S.team&&q.ro==='d'&&!q.out&&q.y>S.y)):[],full=hold.length>=2;ngF??={sal:k==='d'&&p.ro!=='d'&&(hold.length>=2||p.t===S.team)?Math.round(T.ask*.45/10)*10:T.ask,yr:T.want,ro:k==='d'&&p.ro!=='d'&&(hold.length>=2||p.t===S.team)?3:0,ex:0,bn:0,now:0,sl:+(S.mk.sg.some(g=>g.k==='re')||S.sf[S.team].r2.v<S.sf[S.team].re.v&&!S.mk.sg.some(g=>g.k==='r2'))};const f=ngF,mk=Math.round(T.ask/(1)),lo=Math.round(T.ask*.5/10)*10,hi=Math.round(T.ask*1.8/10)*10,seat=full&&f.ro!==3,L=seat?hold:[];if(c.rep&&!L.some(q=>q.n===c.rep))c.rep=null;
   if(seat&&c.rep==null&&L.length){c.rep=L.sort((a,b)=>avg(a)-avg(b))[0].n}if(!seat)c.rep=null;
   const pay=c.rep?repPay(S,S.pp[c.rep]):0,DB=k==='d'?dealBuy(S,c,f):{now:T.buy,ok:true,base:0,need:T.buy},cash=Math.max(0,DB.now)+pay+(f.now&&p.t?200:0),have=k==='d'?cashOf(S):S.mt.$,pg=DB.base>0&&f.tab===1;
   hello(`<p class="q">${c.say||(c.own?'「我在這裡很習慣。看看我們能不能再走一段。」':'「環境不錯。那我們來談正事吧。」')}</p><p class="dim">對方開價 ${wan(T.ask)}。耐心：${'●'.repeat(c.pa)}${'○'.repeat(Math.max(0,3-c.pa))}</p>`,
   `<div class="frm"><div class="ph"><img src="${LOGO[S.team].i}" alt=""><div><b>${k==='d'?'車手合約':'聘任合約'}</b><small>${tById(S.team).name}　與　${p.n}</small></div><span class="n">${k==='s'?S.y:S.y+1}</span></div>${DB.base>0?`<div class="ptb"><button data-f="tab" data-v="0" aria-pressed="${!pg}">合約條件</button><button data-f="tab" data-v="1" aria-pressed="${pg}">買斷與交換</button></div>`:''}${pg?buyPg(S,c,f,DB,p):`<label>年薪 <b class="n" id="fSv">${wan(f.sal)}</b><input type="range" id="fS" min="${lo}" max="${hi}" step="10" value="${f.sal}"></label>
    <div class="fr"><span>年數</span>${[1,2,3].map(x=>`<button data-f="yr" data-v="${x}" aria-pressed="${f.yr===x}">${x} 年</button>`).join('')}</div>
    ${k==='d'?`<div class="fr"><span>地位</span>${[[1,'一號車手'],[0,'平等對待'],[2,'二號車手'],...(!c.own&&p.ro!=='d'?[[3,'儲備車手']]:[])].map(x=>`<button data-f="ro" data-v="${x[0]}" aria-pressed="${f.ro===x[0]}" ${x[0]===3&&p.t!==S.team&&rsvs(S).length>=2?'disabled':''}>${x[1]}</button>`).join('')}</div>${c.pm.includes('n1')&&f.ro!==1?'<p class="dn">你答應過他當一號車手，不寫進去他會不高興。</p>':''}
    <div class="fr"><span>條款</span><button data-f="ex" aria-pressed="${!!f.ex}">成績不好可離隊</button><button data-f="bn" aria-pressed="${!!f.bn}">頒獎台獎金 40 萬</button></div>${seat&&L.length?`<div class="fr"><span>取代</span>${L.map(q=>`<button data-f="rep" data-v="${q.n}" aria-pressed="${c.rep===q.n}">${q.n}</button>`).join('')}</div>`:''}`:c.own?'':`${p.k==='re'?`<div class="fr"><span>負責</span>${['re','r2'].map((z,i)=>`<button data-f="sl" data-v="${i}" aria-pressed="${f.sl===i}" ${S.mk.sg.some(g=>g.k===z)?'disabled':''}>${seatOf(S,z)}，接替${S.sf[S.team][z].n}</button>`).join('')}</div>`:''}<div class="fr"><span>到職</span><button data-f="now" data-v="0" aria-pressed="${!f.now}">休完花園假期</button><button data-f="now" data-v="1" aria-pressed="${!!f.now}">下一站就來${p.t?'，付 200 萬':''}</button></div>`}
    <p class="dim">${cash?`簽約當下要付 ${wan(cash)}${DB.now>0?DB.n>1?`，買斷費分 ${DB.n} 季付`:'，包含買斷合約':''}${pay?`，包含給${c.rep}的解約金`:''}。`:'簽約不用另外付錢。'}年薪從${k==='s'?'到職後':'明年'}開始計算。${bbLeft(S)&&k==='d'?`特別預算還有 ${wan(bbLeft(S))}，會先用掉。`:''}${k==='d'&&f.ro!==3?(()=>{const B=budget(S).sal.reduce((a,x)=>a+x[1],0),N=Object.values(S.pp).filter(q=>q.n!==p.n&&q.n!==c.rep&&!q.out&&(q.nt?q.nt===S.team:q.t===S.team&&q.y>S.y)).reduce((a,q)=>a+(q.nsal||q.sal),0)+f.sal;return`明年車手薪水合計約 <b class="n ${N>B*1.4?'dn':''}">${wan(N)}</b>，今年是 ${wan(B)}。`})():''}</p>`}<div class="sg" ${pg?'hidden':''}><span>${tById(S.team).name}領隊<i>✓</i></span><span>${p.n}<i></i></span></div>
    <div class="bar"><button class="go" data-a="off" ${have<cash||!DB.ok?'disabled':''}>${!DB.ok?'交換談不成':have<cash?`還差 ${wan(cash-have)}`:'提出這份合約'}</button><button data-a="quit">結束談判</button></div></div>`)}
  else if(c.st===4){const H=hurt(S,c),l=S.log[S.r-1],me2=DRIVERS.filter(d=>d.team===S.team).map(d=>l&&l.x?l.x[d.i]:0),hot=me2.includes(1)?2:me2.some(x=>x&&x<4)?1:0,wn=c.told?'':H.map(([n,e])=>`${n}信任 −${lossOf(S,n,'now',e)}，也就是 ${lossP('now',e)}%${e?'（合約沒走完就被換掉）':'（合約到期不續）'}`).join('、');
   if(ngPr){sc='pre';hello(`<p class="hl1">${tById(S.team).name}${c.own?`和${p.n}續約到 ${p.ny||p.y}`:`簽下${p.n}`}</p><p>台下坐滿記者，閃光燈沒有停過。你要怎麼開場？</p>`,PRESS.map((x,i)=>`<button data-a="prs" data-o="${i}"><b>${x[0]}</b><small>${x[1]}</small></button>`).join(''))}
   else{sc='off';hello(`<p class="hl1">合約鎖在保險箱裡</p><p>${c.own?`和${p.n}續約到 ${p.ny||p.y}`:`${p.n}明年加入，目前只有你們知道`}。什麼時候公布，由你決定。</p>${wn?`<p class="dn">公布後：${wn}</p>`:c.told&&H.length?`<p>${H.map(x=>x[0]).join('、')}已經知道了，公布時不會再扣信任。</p>`:''}<p class="dim">每多等一站，約 ${Math.round(leakP(c)*100)}% 機率走漏${H.length?'，到時傷害更大':''}。季末前都可以公布。</p>`,
    `<button data-a="now"><b>🎤 現在召開發布會</b><small>${hot===2?'上一站剛奪冠，聲勢最好，車迷反應加倍':hot===1?'上一站站上頒獎台，車迷反應會更好':'站上頒獎台之後公布，效果更好'}</small></button>${H.length&&!c.told?`<button data-a="tell"><b>🚪 先私下告訴${H.map(x=>x[0]).join('、')}</b><small>${H.map(([n,e])=>`${n}信任 −${lossOf(S,n,'tell',e)}`).join('、')}，公布時不再扣，但消息更容易走漏</small></button>`:''}<button data-a="keep"><b>🤐 繼續保密</b><small>回人員頁，之後再決定</small></button>`)}}
  if(k==='s'&&her(p.n)){tx=sheTxt(p.n,tx);op=sheTxt(p.n,op);const z=$('#ngP');z.innerHTML=sheTxt(p.n,z.innerHTML)}
  const paper=!ngX&&c&&c.st===3&&!wait,isCall=sc==='call'&&(!c||c.st<2||ngX),F2=sc==='call'?{...AF,solo:!!c&&c.st===2&&!ngX}:sc==='off'&&c&&c.st===4&&!ngX?{...PF,solo:1}:PF;
  who=/class="q"/.test(tx)?sc==='call'?(A?A[0]+'，經紀人':p.n):p.n:'';
  const md=ngX?ngX.mood||0:0,sk=[sc,F2.k,F2.col,F2.solo?1:0,paper?1:0,md].join();if($('#ngA').dataset.k!==sk){$('#ngA').dataset.k=sk;$('#ngA').innerHTML=scene(sc,{...F2,paper},md)}
  $('#ngT').innerHTML=(who?`<span class="np">${who}</span>`:'')+tx+(ngX&&ngX.mood?`<span class="mdv ${ngX.mood>0?'up':'dn'}">${ngX.mood>0?'▲ 意願上升':'▼ 意願下降'}</span>`:'');$('#ngO').innerHTML=op||`<button data-a="back">回人員頁</button>`;for(const f of $$('#ngO .fr')){const B=[...f.querySelectorAll('button')],n=B.length,w=Math.max(...B.map(b=>b.querySelector('small')?4:b.textContent.length)),d=document.createElement('div');d.className='fb';d.style.setProperty('--c',n<4&&w<=(dk?7:4)?n:n===1?1:2);if(!(n<4&&w<=(dk?7:4))&&n>1&&n%2)B[n-1].style.gridColumn='1/-1';d.append(...B);f.append(d)}$('#ngL').className=paper?'pap':'';
  if(!still)for(const q of $$('#ngT .q')){const t=q.textContent;if(q.dataset.t===t)continue;q.setAttribute('aria-label',t);q.innerHTML=[...t].map((x,i)=>`<i aria-hidden="true" style="animation-delay:${Math.min(1.6,i*.03).toFixed(2)}s">${x}</i>`).join('')}
$('#ng').className='wrap s-'+sc;if(c)save({season:S})}
const ngSave=S=>save({season:S});
$('#ngO').oninput=e=>{if(e.target.id==='fS'){ngF.sal=+e.target.value;$('#fSv').textContent=wan(ngF.sal)}};
$('#ngT').onclick=e=>{const b=e.target.closest('button');if(b&&ngK==='b')bdClick(b,season())};
$('#ngO').onclick=e=>{const b=e.target.closest('button');if(!b)return;const S=season(),a=b.dataset.a,o=b.dataset.o,p=ngK==='s'?sfFind(S,ngN):S.pp[ngN];let c=csOf(S,ngN);ngC=c||null;if(ngK==='b'){bdClick(b,S);return}
  if(b.dataset.f){const f=b.dataset.f,v=b.dataset.v;if(f==='rep')c.rep=v;else if(f==='sw'){c.sw=c.sw===v?null:v;c.rep=null;if(!c.sw)c.sf=null}else if(f==='sf')c.sf=c.sf===v?null:v;else if(f==='bb'){toBd([ngN,ngK]);return}else if(f==='ex'||f==='bn')ngF[f]=ngF[f]?0:1;else ngF[f]=+v;AU.fx.sel(5);if(ngF.ro===3)ngF.sal=Math.round(terms(S,c).ask*.45/10)*10;ngSave(S);drawNg();return}
  if(a==='back'){toHq(5);return}
  if(a==='ok'){const f=ngX&&ngX.fin;ngX=null;if(f){toHq(5)}else drawNg();return}
  if(a==='let'){(S.mk.let??={})[ngN]=keepOf(S,ngN,ngK)?1:2;AU.fx.sel(5)}
  else if(a==='new'||a==='own'){ngC=csNew(S,ngN,ngK);AU.fx.radio()}
  else if(a==='call'){const r=callDo(S,c,+o);ngX={sc:'call',mood:0,tx:`<p class="q">${r.tx}</p><p class="dim">${r.ok?'可以往下走，下一站之後安排見面。':'今年沒有機會了。'}</p>`,fin:1,go:'掛上電話'};AU.fx[r.ok?'good':'bad']()}
  else if(a==='ven'){const V=VENUE[o];S.mt.$-=V[2];S.co.led.ev=(S.co.led.ev||0)-V[2];c.ve=o;c.md+=V[3]+(V[5]===p.care?5:0);c.tk=talkSet(S,c);c.ti=0;AU.fx.ok()}
  else if(a==='talk'){const v=talkDo(S,c,+o),end=c.ti>=3;ngX={sc:c.ve,mood:v>=5?1:v<0?-1:0,tx:`<p>${REACT(v)}</p>`,go:end?'結束會面':'繼續聊'};AU.fx[v>=0?'sel':'bad'](6);if(end){const ve=c.ve,r=talkEnd(S,c);ngX.sc=ve;ngX.fin=1;ngX.tx+=`<p class="q">${r.ok?'「我覺得可以談下去。下次到你辦公室吧。」':'「謝謝你的招待。但我想，這次還是算了。」'}</p>${r.lk?'<p class="dn">📸 隔天早上，你們的合照上了新聞。車隊裡的氣氛有點尷尬，兩位車手信任各 −4。</p>':'<p class="dim">沒有人發現你們見過面。</p>'}`;ngX.go='離開'}}
  else if(a==='off'){const r=offer(S,c,ngF);if(r.ok){signDo(S,c,ngF);AU.fx.crowd(.5);if(ngK==='d'&&ngF.ro===3&&c.st===9){save({season:S});ngX={sc:'off',tx:`<p class="hl1">${p.n}成為儲備車手</p><p>合約到 ${p.y} 年。車手受傷或禁賽時，他隨時可以上場。</p>`,fin:1,go:'握手'}}
    else if(ngK==='s'){c.st=9;ngX={sc:'off',tx:`<p class="hl1">${p.n}簽約了</p><p>${c.own?`合約延長到 ${p.y} 年。`:ngF.now||!p.t?'下一站就會到車隊報到。':'花園假期結束後就會來報到。'}</p>`,fin:1,go:'握手'}}}else{c.say=r.tx;AU.fx.bad();if(c.st===9)ngX={sc:'off',tx:`<p>${r.tx}</p><p class="dim">談判破裂，今年不能再談。</p>`,fin:1,go:'送客'}}}
  else if(a==='rsv'){rsvSign(S,p);AU.fx.good();ngX={sc:'off',tx:`<p class="hl1">${p.n}${p.nt?'明年加入，擔任儲備車手':'是你們的儲備車手了'}</p><p>${p.nt?'消息已經公布。':`合約到 ${p.y} 年。車手受傷或禁賽時，他隨時可以上場。`}</p>`,fin:1,go:'握手'}}
  else if(a==='quit'){c.st=c.own?9:9;ngX={sc:'off',tx:`<p>你禮貌地結束了談判。</p>${c.own&&p.y<=S.y?'<p class="dim">今年不能再談。季末會照你選的處理。</p>':''}`,fin:1,go:'送客'}}
  else if(a==='now'){ngPr=1;AU.fx.crowd(.6)}
  else if(a==='keep'){toHq(5);return}
  else if(a==='tell'){const H=hurt(S,c);c.told=1;const V=H.map(([n,e])=>{const v=lossOf(S,n,'tell',e);trAdd(S,n,-v);return`${n}信任 −${v}`});ngX={sc:'off',tx:`<p class="q">${pick(['「……謝謝你先告訴我。我會把剩下的比賽跑完。」','「我猜到了。至少是你親口說的。」','他沉默了很久，最後跟你握了手。'])}</p><p class="dim">${V.join('、')}。公布時不會再扣，但這件事現在多了一個人知道。</p>`,go:'送他到門口'}}
  else if(a==='prs'){const x=PRESS[+o],i=seatI(S,p.n),l=S.log[S.r-1],q=DRIVERS.filter(d=>d.team===S.team).map(d=>l&&l.x?l.x[d.i]:0),hot=q.includes(1)?2:q.some(v=>v&&v<4)?1.5:1;for(const z of x[2].split(' ')){let v=+z.slice(1);if(z[0]==='F')v=Math.round(v*hot);if(z[0]==='t'){if(c.own&&i>=0)trAdd(S,p.n,v);else p.t0=(p.t0||62)+v}else S.mt[z[0]]=clamp(S.mt[z[0]]+v,0,100)}p.t0=(p.t0||62)+Math.round(c.md/5);const H=announce(S,c,false);ngPr=0;AU.fx.crowd(.7);AU.fx.fan();
    ngX={sc:'pre',tx:`<p class="hl1">歡迎${c.own?'繼續一起跑':'加入'}，${p.n}！</p><p>${['全場起立鼓掌，標題已經寫好了。','他接過麥克風，笑著說了一句：「我等這天很久了。」','記者想再問，你已經走向工廠。車還沒調好呢。'][+o]}</p>${H.map(([n,v,e,sw])=>`<p class="dn">${sw?`${n}收拾了休息室，準備去新的車隊。`:e?c.told?`${n}沒有出席，只傳了一則「祝順利」。`:`${n}在休息室看完直播，把安全帽放進了行李箱。`:`${n}對記者說：「這就是賽車。」`}${v?`信任 −${v}`:''}</p>`).join('')}`,fin:1,go:'拍張合照，收工'};if(!still)confetti([LOGO[S.team].bg,'#fff','#ffd23f'])}
  ngSave(S);drawNg()};
// 合約第二頁：買斷費怎麼付、拿誰去換
function buyPg(S,c,f,B,p){const Q=swapList(S),x=c.sw&&S.pp[c.sw],nb=bbNo(S);return`<p class="bt">${idT(p.t).name}要求買斷 <b class="n">${wan(B.base)}</b>${B.need!==B.base&&B.ok?`，交換後 <b class="n">${B.need<0?'倒貼你 '+wan(-B.need):wan(B.need)}</b>`:''}</p>
  <div class="fr"><span>交換</span>${Q.map(q=>`<button data-f="sw" data-v="${q.n}" aria-pressed="${c.sw===q.n}">${q.n} ${Math.round(avg(q))}${q.ro==='r'?'，儲備':''}</button>`).join('')}</div>
  ${x?`<div class="fr"><span>加碼</span>${SFK.slice(0,4).map(z=>`<button data-f="sf" data-v="${z}" aria-pressed="${c.sf===z}">${JOB[z][0]} ${S.sf[S.team][z].v}</button>`).join('')}</div>`:''}
  ${B.tx?`<p class="${B.ok?'':'dn'} sx">${B.ok?'🤝':'✋'} ${B.tx}</p>`:''}
  ${B.need>0&&B.ok?`<div class="fr"><span>付款</span>${[1,2,3].map(n=>{const z=dealBuy(S,c,{...f,pay:n});return`<button data-f="pay" data-v="${n}" aria-pressed="${(f.pay||1)===n}">${n===1?`<b>一次付清</b><small>${wan(z.now)}</small>`:`<b>分 ${n} 季</b><small>每季 ${wan(z.per)}</small>`}</button>`}).join('')}</div>`:''}
  <p class="dim">可以動用 ${wan(cashOf(S))}${bbLeft(S)?`，包含特別預算 ${wan(bbLeft(S))}`:''}。分期會貴 12% 或 20%。${x?'再按一次可以取消交換。':'拿自己的車手去換，可以少付一些。'}</p>${bbLeft(S)?'':`<div class="fr"><span>借力</span><button data-f="bb" ${nb?'disabled':''}>💼 ${nb||'向董事會申請特別預算'}</button></div>`}`}
// ---- 董事會簡報 ----
let bdFrom=null,bdK=1;
function toBd(from){bdFrom=from;ngK='b';ngN='';ngX=null;drawBd();show('ng')}
function drawBd(){const S=season(),L=LOGO[S.team],R=S.n?rankT(S,rankD(S)).findIndex(x=>x.id===S.team)+1:0,no=bbNo(S),x=ngX;$('#ngH').textContent='董事會簡報';$('#ngS').innerHTML=['選金額','說服老闆','結果'].map((t,i)=>`<span class="${x?i<2?'ok':'on':i<2?'on':''}">${t}</span>`).join('');
  $('#ngP').innerHTML=`<div class="wh"><i class="tg tg-${S.team}"></i><div><b>${tById(S.team).name}董事會</b><small>老闆期望車隊前 ${S.exp}</small></div><span class="n">${Math.round(S.mt.B)}</span></div><div class="ab">${[['信任',S.mt.B],['車迷',S.mt.F],['士氣',S.mt.M]].map(z=>`<div class="st1"><span>${z[0]}</span><i><u style="width:${z[1]}%"></u></i><span class="n">${Math.round(z[1])}</span></div>`).join('')}</div><dl class="pr1"><dt>目前排名</dt><dd>${R?`第 ${R}`:'還沒開賽'}</dd><dt>可動用資金</dt><dd class="n">${wan(S.mt.$)}</dd></dl><p class="dim">特別預算只能用在買斷和解約。沒用掉的部分，會補貼新車手第一年的薪水；整筆沒用就退回，條件也取消。</p>`;
  const k='off,bd';if($('#ngA').dataset.k!==k){$('#ngA').dataset.k=k;$('#ngA').innerHTML=scene('off',{k:'agt',col:L.bg,lg:L.i},0)}
  if(x){$('#ngT').innerHTML=x.tx;$('#ngO').innerHTML=`<button class="go" data-b="ok">${x.go}</button>`}
  else if(no){$('#ngT').innerHTML=`<p>${no}。</p>`;$('#ngO').innerHTML='<button data-b="ok">離開</button>'}
  else{const g=bbGoal(S,bdK);$('#ngT').innerHTML=`<p class="q">「你要多少？拿什麼來換？」</p><div class="inv i3 bbk">${BBA.map((v,i)=>`<button data-b="k" data-v="${i}" aria-pressed="${i===bdK}"><b class="n">${wan(v)}</b></button>`).join('')}</div><p>條件：<b>${bbTx(g)}</b></p><p class="dn">做不到：信任 −${BBL[bdK]}，低於 20 就會被撤換</p>`;
    $('#ngO').innerHTML=BBP.map((z,i)=>`<button data-b="a" data-v="${i}"><b>${z[0]}</b><small>${z[1]}</small><small class="dim">${oddW(bbOdds(S,bdK,i))}${i===2?'。但失敗會扣 45，幾乎等於丟掉工作':''}</small></button>`).join('')}
  $('#ngL').className='';$('#ng').className='wrap s-off'}
function bdClick(b,S){const a=b.dataset.b;if(a==='k'){bdK=+b.dataset.v;AU.fx.sel(5);drawBd()}else if(a==='a'){const r=bbAsk(S,bdK,+b.dataset.v);save({season:S});AU.fx[r.ok?'good':'bad']();ngX=r.ok?{tx:`<p class="hl1">董事會點頭了</p><p>${wan(BBA[bdK])}已經撥下來，只能用來簽車手。</p><p>條件：<b>${bbTx(r.g)}</b></p>`,go:bdFrom?'回去簽約':'回財務頁'}:{tx:`<p class="q">${pick(['「數字很漂亮，但我現在不想冒這個險。」','「先把這一季跑好，明年再來談。」','「我們請你來，不是請你來花錢的。」'])}</p><p class="dim">董事會信任 −2，今年不能再申請。</p>`,go:'離開會議室'};drawBd()}else if(a==='ok'){ngX=null;if(bdFrom)toNg(...bdFrom);else toHq(4)}}
$('#ngB').onclick=()=>{ngX=null;if(ngK==='b'&&bdFrom){toNg(...bdFrom);return}toHq(ngK==='b'?4:5)};
// ---- 賽果 ----
const PTS=[25,18,15,12,10,8,6,4,2,1],SPTS=[8,7,6,5,4,3,2,1];
const rankD=S=>DRIVERS.map(d=>({i:d.i,p:S.d[d.name]?.p||0,r:S.d[d.name]?.r||[]})).sort((a,b)=>{if(b.p!==a.p)return b.p-a.p;for(let k=1;k<=22;k++){const x=(b.r[k]||0)-(a.r[k]||0);if(x)return x}return a.i-b.i});
const rankT=(S,D0)=>TEAMS.map((t,i)=>({id:t.id,i,p:S.tp?S.tp[i]:D0.filter(x=>DRIVERS[x.i].team===t.id).reduce((s,x)=>s+x.p,0),b:Math.min(...D0.map((x,k)=>DRIVERS[x.i].team===t.id?k:99))})).sort((a,b)=>b.p-a.p||a.b-b.b);
// 含缺陣和季中離隊的人，給積分榜用
const rankA=S=>{const L=DRIVERS.map(d=>({n:d.name,t:d.team,p:S.d[d.name]?.p||0,r:S.d[d.name]?.r||[]})),on=new Set(L.map(x=>x.n));for(const n in S.d)if(!on.has(n)&&(S.d[n].p||S.aw&&S.aw[n]))L.push({n,t:S.aw&&S.aw[n]?seatT(S.aw[n].i):S.gone&&S.gone[n]||S.pp&&S.pp[n]&&S.pp[n].t||'',p:S.d[n].p,r:S.d[n].r,off:1});return L.sort((a,b)=>{if(b.p!==a.p)return b.p-a.p;for(let k=1;k<=22;k++){const x=(b.r[k]||0)-(a.r[k]||0);if(x)return x}return 0})};
const rankP=S=>TEAMS.map((t,i)=>({id:t.id,i,p:S.pit[t.id]||0})).sort((a,b)=>b.p-a.p||a.i-b.i);
let RS=null;
const outT=c=>c.dq?'失格':c.out?'退賽':'P'+c.pos;
const gapT=(c,i,w)=>c.out?c.why:i?'+'+(c.fin+c.pen-w).toFixed(3):lapH(w),lapH=t=>t<3600?lapT(t):`${Math.floor(t/3600)}:${String(Math.floor(t/60)%60).padStart(2,'0')}:${(t%60).toFixed(3).padStart(6,'0')}`;
function finish(){AU.rain(0);AU.set(mine().some(c=>c.pos<=3&&!c.out)?'win':'hq');AU.fx.crowd(.5);if(mine().some(c=>c.pos<=3&&!c.out))AU.fx.fan();
  const o=rank(R);pts=o.map((c,i)=>c.out?0:(R.sp?SPTS:PTS)[i]||0);const a=mine().sort((x,y)=>x.pos-y.pos),b=a[0],T=teamOf(b).name,sum=a.reduce((s,c)=>s+pts[c.pos-1],0),w=o[0].fin+o[0].pen;
  // 換胎榜：每位車手取最快一次，前十名計分
  const best={};for(const e of R.events)if(e.type==='pit'&&(!best[e.c]||e.stop<best[e.c].stop))best[e.c]=e;const pit=Object.values(best).sort((x,y)=>x.stop-y.stop).slice(0,10),fl=o.filter(c=>c.best<900&&!c.dq).sort((x,y)=>x.best-y.best)[0];
  // 賽季累計
  const ex=!!WE.ex,S=ex?NS2(2026,sel):season(),fst=!S.n&&!S.any,d0=rankD(S),t0=rankT(S,d0),p0=rankP(S),a0=structuredClone(rankA(S));if(!ex&&!S.tp)S.tp=TEAMS.map(t=>t0.find(x=>x.id===t.id).p);if(S.tp)o.forEach((c,i)=>S.tp[TEAMS.indexOf(teamOf(c))]+=pts[i]);o.forEach((c,i)=>{const x=S.d[D(c).name]??={p:0,r:[]};x.p+=pts[i];if(!c.out&&!R.sp)x.r[i+1]=(x.r[i+1]||0)+1});if(!R.sp)pit.forEach((e,i)=>{const t=DRIVERS[e.c].team;S.pit[t]=(S.pit[t]||0)+PTS[i]});if(R.sp)S.any=1;else S.n++;
  if(!R.sp){S.st??={};o.forEach((c,i)=>{const x=S.st[D(c).name]??={w:0,pd:0,po:0,fl:0,dnf:0,g:0};x.w+=!c.out&&i===0;x.pd+=!c.out&&i<3;x.po+=c.grid===1;x.fl+=c===fl;x.dnf+=c.out;if(!c.out)x.g+=c.grid-(i+1)})}
  const stw=stewards(ex?null:S,R);{const L=o.filter(c=>!c.out).sort((x,y)=>x.fin-y.fin);L.forEach((c,i)=>c.raw=i+1)}if(!ex)S.stw=[...(S.stw||[]),...stw];if(!ex)for(const q of stw)if(q.p===1&&TEAMS[q.i>>1].id===S.team)S.co&&S.co.news.push({e:'⚖️',ok:0,t:`${q.n}${q.why}，記 1 點處罰分，累計 ${ptOf(S,q.n)} / 12`});const d1=rankD(S),t1=rankT(S,d1),p1=rankP(S);if(!ex){const n=new Date();save({season:S,hist:[{d:`${n.getMonth()+1}/${n.getDate()}`,t:sel,k:TRACK.id,s:R.sp?1:0,p:sum,c:a.map(c=>[D(c).name,c.out?0:c.pos,...(c.dq?[1]:[])])},...(load().hist||[])].slice(0,20)})}
  if(!ex)achRace(S,o,a);if(!ex&&!R.sp)starRace(S,o,R.yl);if(!ex)skRound(S,R,o,WE);
  nextSes(`🏆 冠軍 ${D(o[0]).name}。你的車：${a.map(outT).join('、')}`);const more=WE.i<WE.S.length;S.we=more?WE:null;if(!more&&!ex){const tw=o[0].i;S.log[S.r]={w:tw,wn:D(o[0]).name,m:a.map(c=>c.out?0:c.pos),...(a.some(c=>c.dq)?{dq:a.map(c=>c.dq?1:0)}:{}),p:sum,x:Object.fromEntries(a.map(c=>[c.i,c.out?0:c.pos])),tp:TEAMS.map(t=>t1.find(x=>x.id===t.id).p)};S.log[S.r].g=Object.fromEntries(a.map(c=>[c.i,c.grid]));S.log[S.r].f=raFacts(R,o,a);if(S.log[S.r-1])delete S.log[S.r-1].f;S.r++;S.tr=R.cars.map(c=>c.trust);RS=null;const a1=rankA(S);const Q=S.r<calS(S).length?S.stw||[]:[];delete S.stw;evRound(S,a,sum);for(const q of Q){const my=TEAMS[S.gd.indexOf(q.n)>>1]?.id===S.team;if(my&&q.p>1&&!S.pend){S.pend={t:'ste',...q};continue}if(q.g)S.ev.fx.push({k:'g',i:q.i,v:q.g,n:1});if(my&&(q.p>1||q.g))S.co.news.push({e:'⚖️',ok:0,t:`${q.n}${q.why}${q.p?`，記 ${q.p} 點處罰分`:''}${q.g?`，下一場退 ${q.g} 位`:''}`})}{const T=rankT(S,rankD(S));caRound(S,o,a,sum,T,calS(S).length);wallRound(S,o,a,sum,TRACK.id,T);achGive([S.ca.rep>=65&&'a15',S.ca.rep>=85&&'a16'].filter(Boolean),S)}bbRound(S,a);homeRound(S,TRACK.id,a,sum);subRound(S,o.filter(c=>c.out&&c.why==='撞車').map(c=>c.i),a,calS(S).length);S.a1=a1}if(!ex)save({season:S});$('#rTabs [data-i="2"]').hidden=ex;
  const C=calS(S);$('#bAgain').textContent=more?`前往${SES[WE.S[WE.i].k][0]} →`:ex?'回賽道圖鑑 →':S.r>=C.length?'🏆 年度頒獎典禮 →':`準備第 ${S.r+1} 站 →`;
  RS={fst,d0:a0,d1:S.a1||rankA(S),t0,t1,p0,p1};delete S.a1;
  $('#rSub').textContent=`${TRACK.f} ${TRACK.gp}${R.sp?'衝刺賽':''}，${TRACK.laps} 圈${R.events.some(e=>e.type==='rain')||R.wx.w0>.2?'，雨戰':''}`;
  $('#rHead').textContent=b.out?a.some(c=>c.dq)?`${T}兩台車都沒有成績`:`${T}兩台車都沒完賽`:b.pos===1?(R.sp?`${D(b).name}贏下${TRACK.n}衝刺賽！🏆`:`${D(b).name}在${TRACK.n}奪冠！🏆`):b.pos<=3?`${D(b).name}${R.sp?'衝刺賽拿下前三':'站上頒獎台'}！${b.pos===2?'🥈':'🥉'}`:sum?`${T}帶走 ${sum} 分`:`${T}空手而回`;
  $('#pod').innerHTML=[1,0,2].map(k=>{const c=o[k],l=LOGO[teamOf(c).id];return`<div class="p${k+1}" style="--b:${l.bg};--f:${l.fg}"><p>${['🥇','🥈','🥉'][k]}</p><b>${D(c).name}</b><span class="n">${k?gapT(c,k,w):teamOf(c).name}</span><div><img src="${l.s}" alt=""><i class="n">${k+1}</i></div></div>`}).join('');
  $('#mine').innerHTML=a.map(c=>{const mv=c.grid-c.pos,q=pts[c.pos-1];return`<div><div class="mt"><span class="p n">${outT(c)}</span><span><b>${D(c).name}</b><small>${c.grid} 位發車${c.out?'，'+c.why:mv>0?`，前進 ${mv} 名`:mv<0?`，掉了 ${-mv} 名`:'，守住位置'}</small></span><span class="n mp">${q?'+'+q:'0'}<small>分</small></span></div>${!c.out&&c.pos<4?`<p class="vq">📻 "${voEn(D(c),c.pos===1?'win':'pod')}"<span class="tz">${vo(D(c),c.pos===1?'win':'pod')}</span></p>`:''}${pzl(c)}<p>信任 ${c.trust0} → <b>${c.trust}</b> ${c.trust>c.trust0?'💚':c.trust<c.trust0?'💔':''}</p>${(c.hist2||[]).length?`<ul>${c.hist2.map(h=>`<li>${h[1]} <b>${h[0]>0?'+':'−'}${Math.abs(h[0])}</b></li>`).join('')}</ul>`:''}</div>`}).join('');
  $('#rTab').innerHTML='<tr><th class="n">名次</th><th></th><th>車手</th><th class="n hm">升降</th><th class="n">時間</th><th class="n hm">最快圈</th><th class="n">積分</th></tr>'+o.map((c,i)=>{const m=c.grid-(i+1);return`<tr class="${c.mine?'me':''}"><td class="n">${c.out?'—':i+1}</td><td class="lg"><i class="tg tg-${teamOf(c).id}"></i></td><td>${D(c).name}${c.pen?`<em class="pz n">+${c.pen} 秒</em>`:''}</td><td class="n hm ${m>0?'up':m<0?'dn':''}">${c.out||!m?'—':m>0?'▲ '+m:'▼ '+-m}</td><td class="n">${gapT(c,i,w)}</td><td class="n hm ${c===fl?'fl':''}">${c.best<900?lapT(c.best):'—'}</td><td class="n">${pts[i]||''}</td></tr>`}).join('');
  // 換胎、策略、重點
  $('#pitL').innerHTML=pit.length?pit.map((e,i)=>{const t=DRIVERS[e.c].team;return`<li class="${R.cars[e.c].mine?'me':''}" style="--i:${i}"><span class="n">${i+1}</span><i class="tg tg-${t}"></i><span>${DRIVERS[e.c].name}<small>第 ${e.lap} 圈</small></span><i class="br"><u style="width:${Math.max(6,100-(e.stop-pit[0].stop)*55)}%;background:${LOGO[t].bg}"></u></i><b class="n">${e.stop.toFixed(2)}</b><span class="n">${R.sp?'':'+'+PTS[i]}</span></li>`}).join('')+(R.sp?'<li class="nt">衝刺賽不計入最速換胎獎。</li>':''):'<li>這場沒有人進站。</li>';
  const N=TRACK.laps,sc=[];let q=0;for(const e of R.events){if(e.type==='sc')q=e.lap;if(e.type==='scEnd')sc.push([q,e.lap]);if(e.type==='vsc')sc.push([e.lap,e.lap+1.5])}const rd=R.events.filter(e=>e.type==='red').map(e=>[e.lap,e.lap+.8]);const rn=[];q=null;for(const e of R.events){if(e.type==='rain')q=e.lap;if(e.type==='rainEnd'&&q!==null){rn.push([q,e.lap]);q=null}}if(q!==null)rn.push([q,N]);
  const band=(L,c)=>L.map(x=>`<i class="${c}" style="left:${x[0]/N*100}%;width:${Math.max(.8,(x[1]-x[0])/N*100)}%"></i>`).join('');
  $('#strat').innerHTML=o.map((c,i)=>{let s=0;const seg=c.log.map(l=>{const x=[l.from,s,l.lap];s=l.lap;return x});seg.push([c.tyre,s,c.done?N:Math.max(s,c.lap)]);return`<div class="${c.mine?'me':''}"><span class="n">${c.out?'—':i+1}</span><span>${D(c).name}</span><span class="tk">${band(rn,'rn')}${band(sc,'sb')}${band(rd,'rb')}${seg.filter(x=>x[2]>x[1]).map(x=>`<u style="left:${x[1]/N*100}%;width:calc(${(x[2]-x[1])/N*100}% - 2px);background:${TYRES[x[0]].color}" title="${TYRES[x[0]].n} ${x[2]-x[1]} 圈">${(x[2]-x[1])/N>.07?x[2]-x[1]:''}</u>`).join('')}</span></div>`}).join('')+`<p class="lgd">${['S','M','H','I','W'].filter(t=>o.some(c=>c.used.includes(t))).map(t=>`<span><i style="background:${TYRES[t].color}"></i>${TYRES[t].n}</span>`).join('')}${sc.length?'<span><i class="sb"></i>安全車</span>':''}${rd.length?'<span><i class="rb"></i>紅旗</span>':''}${rn.length?'<span><i class="rn"></i>下雨</span>':''}</p>`;
  const H=R.events.filter(e=>['sc','vsc','red','punc','ste','dq','rain','rainEnd','out','go'].includes(e.type)).map(e=>`<li><span class="n dim">第 ${Math.min(TRACK.laps,(e.lap||0)+1)} 圈</span><span>${e.type==='sc'?'🚨 安全車出動':e.type==='vsc'?'⚠️ 虛擬安全車':e.type==='punc'?`🛞 ${DRIVERS[e.c].name}爆胎`:e.type==='dq'?`⛔ ${DRIVERS[e.c].name}沒用兩種輪胎，取消資格`:e.type==='ste'?`⚖️ ${DRIVERS[e.c].name}${e.g?`下一場罰退 ${e.g} 位`:`加罰 ${e.s} 秒`}`:e.type==='red'?`🟥 ${e.why==='rain'?'雨勢太大':'事故嚴重'}，紅旗中斷`:e.type==='go'?`🏎️ ${DRIVERS[e.c].name}帶頭重新開賽`:e.type==='rain'?'🌧️ 開始下雨':e.type==='rainEnd'?'⛅ 雨停了':`${e.why==='撞車'?'💥':'⚙️'} ${DRIVERS[e.c].name}${e.why==='撞車'?'撞車退賽':'機械故障退賽'}`}</span></li>`);if(fl)H.unshift(`<li><span class="dim">最快圈</span><span>⚡ ${D(fl).name} ${lapT(fl.best)}</span></li>`);
  if(H.length>12)H.splice(11,H.length-11,`<li class="mo"><span class="dim">另外</span><span>還有 ${H.length-11} 件，跑的時候都在無線電裡</span></li>`);
  $('#hl').innerHTML=(R.auto?'<p class="dim">這場有跳過，跳過的部分由電腦指揮，不影響車手信任。</p>':'')+`<ul>${H.join('')}</ul>`;
  drawVd(S,ex,o);
  $('#rS').textContent=`${S.y} 賽季，第 ${S.n+(R.sp?1:0)} / ${C.length} 站${R.sp?'衝刺賽':''}後`;rTabTo(0);show('res')}
// 積分榜：先排舊名次，再滑到新名次
function board(el,A0,A1,key,row){const h=dk?35:38,cl=dk&&A1.length>11?2:1,nr=Math.ceil(A1.length/cl),at2=i=>`translate(${cl>1&&i>=nr?'calc(100% + 10px)':'0px'},${i%nr*h}px)`,prev={},pp={};A0.forEach((x,i)=>{prev[key(x)]=i;pp[key(x)]=x.p});el.style.height=nr*h+'px';const first=RS.fst;
  el.innerHTML=A1.map((x,i)=>{const k=key(x),m=(prev[k]??i)-i,r=row(x);return`<div class="bd ${r.me?'me':''}" style="${cl>1?'width:calc(50% - 5px);':''}transform:${at2(still?i:Math.min(prev[k]??i,A1.length-1))}" data-i="${i}"><span class="n">${i+1}</span><span class="mv ${first?'':m>0?'up':m<0?'dn':''}">${first||!m?'–':m>0?'▲'+m:'▼'+-m}</span><i class="tg tg-${r.t}"></i><span class="nm">${r.n}</span><span class="n ga">${x.p-(pp[k]||0)?'+'+(x.p-(pp[k]||0)):''}</span><b class="n" data-a="${pp[k]||0}" data-b="${x.p}">${still?x.p:pp[k]||0}</b></div>`}).join('');
  if(still)return;el.offsetHeight;setTimeout(()=>{for(const d of el.children)d.style.transform=at2(+d.dataset.i);const t0=performance.now(),B=[...el.querySelectorAll('b')];(function f(){const k=Math.min(1,(performance.now()-t0)/900);for(const x of B)x.textContent=Math.round(+x.dataset.a+(x.dataset.b-x.dataset.a)*k);if(k<1)requestAnimationFrame(f)})()},500)}
function rTabTo(i){$$('#rTabs button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));$$('#res .pg').forEach((p,k)=>p.hidden=k!==i);const n=$('#bNext');n.hidden=i>1||i===1&&WE&&WE.ex;n.textContent=['換胎與策略 →','積分榜 →','',''][i];n.dataset.i=i+1;$('#bAgain').className=i>1?'go':'';
  if(i===2){const tm=TEAMS.reduce((m,t)=>(m[t.id]=t.name,m),{});board($('#bdD'),RS.d0,RS.d1.slice(0,22),x=>x.n,x=>({t:x.t||'no',n:x.n,me:x.t===sel}));board($('#bdT'),RS.t0,RS.t1,x=>x.id,x=>({t:x.id,n:tm[x.id],me:x.id===sel}));board($('#bdP'),RS.p0,RS.p1,x=>x.id,x=>({t:x.id,n:tm[x.id],me:x.id===sel}))}}
$('#rTabs').onclick=e=>{const b=e.target.closest('button');if(b)rTabTo(+b.dataset.i)};
$('#bNext').onclick=e=>{AU.fx.sel(+e.target.dataset.i*3);rTabTo(+e.target.dataset.i);scrollTo({top:0,behavior:still?'auto':'smooth'})};
$('#bCopy').onclick=async()=>{const t=[$('#rHead').textContent,...mine().map(c=>`${D(c).name}：${c.grid} 發 → ${outT(c)}，進站 ${c.log.filter(l=>!l.red).map(l=>`${l.lap}圈${l.from}→${l.to}`).join('、')||'無'}，信任 ${c.trust0}→${c.trust}`),`安全車 ${R.scCount} 次${R.vscN?`，虛擬安全車 ${R.vscN} 次`:''}${R.redN?'，紅旗中斷':''}`].join('\n');try{await navigator.clipboard.writeText(t);$('#bCopy').textContent='已複製'}catch{$('#bCopy').textContent='無法複製'}setTimeout(()=>$('#bCopy').textContent='複製賽果',1500)};
// ---- 啟動（更新頁面時保留比賽）----
//@ach
//@reg
//@wint
//@rep
//@rad
//@car
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({R:R&&(!R.over||WE&&WE.i<WE.S.length)?R:null,WE,screen,sel,want,hintOff,adv,evI}));
fit();
// ===== 手機正賽：整頁不捲動，要按的都在下方拇指區 =====
var mb=false,csel=-1,mView='t',mTouch=0;
function mbFit(){const on=innerWidth<=640&&innerHeight>innerWidth;if(on===mb)return;mb=on;document.documentElement.classList.toggle('mb',on);(on?$('#race'):$('#top')).append($('#spd'));if(on)mbView(mView);mbUI()}
function mbView(v){mView=v;$('#race').dataset.v=v;for(const b of $$('#mV [data-w]'))b.setAttribute('aria-pressed',b.dataset.w===v)}
function mbSel(i){if(i===csel)return;csel=i;mTouch=0;AU.fx.sel(3);mbUI()}
const mbCars=()=>$$('#side .car').map(e=>+e.dataset.c);
function mbUI(){if(!mb||!R||screen!=='race')return;const L=mbCars(),q=inQ();if(!L.length)return;if(!L.includes(csel))csel=L[0];
  for(const e of $$('#side .car'))e.classList.toggle('on',+e.dataset.c===csel);
  const H=L.map(i=>{const e=$('#c'+i),c=q?R.q.cars[i]:R.cars[i],bad=e.querySelector('.hint.bad'),w=e.querySelector('.w');return`<button data-c="${i}" aria-pressed="${i===csel}" class="${bad?'warn':''}"><b>${D(c).name}</b><span class="n">${e.querySelector('.p').textContent}</span>${q?`<small>${c.out?'淘汰':ST[c.st]}</small>`:`${TY(c.tyre)}`}<i><u style="width:${w.style.width||0};background:${q?'#7cc8ff':w.style.background}"></u></i></button>`}).join('');
  if($('#carT').innerHTML!==H)$('#carT').innerHTML=H;
  $('#mV [data-pg]').textContent=TABS()[page][0]+(lock<0?' ⟳':' ›');
  // 排名自動停在目前這台車附近；自己滑動後 4 秒內不搶
  if(mView==='t'&&Date.now()-mTouch>4000){const t=$('#tower'),l=t.querySelector(`li[data-i="${csel}"]`);if(l){const k=[...l.parentNode.children].indexOf(l);t.scrollTop=27*(k-Math.max(1,Math.floor((t.clientHeight/27-1)/2)))}}}
$('#carT').onclick=e=>{const b=e.target.closest('button');if(b)mbSel(+b.dataset.c)};
$('#mV').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.w){mbView(b.dataset.w);mTouch=0;mbUI()}else if('pg'in b.dataset){mbView('t');const n=lock+1;if(n<TABS().length)lock=page=n;else{lock=-1;page=0}save({lock});tabUI();paint();mbUI()}else{const k=['mine','top','all'],n=k[(k.indexOf(names)+1)%3];setNames(n);save({names:n});b.textContent=NMT[n];drawCars()}};
const NMT={mine:'📍 我的車',top:'📍 前十名',all:'📍 全部'};
$('#radio').addEventListener('click',()=>{if(mb&&mView==='t')mbView('r')});
$('#tower').addEventListener('touchstart',()=>mTouch=Date.now(),{passive:true});$('#tower').addEventListener('touchmove',()=>mTouch=Date.now(),{passive:true});
{let x0=null,y0=0;const s=$('#side');s.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});s.addEventListener('touchend',e=>{if(!mb||x0===null)return;const t=e.changedTouches[0],dx=t.clientX-x0;if(Math.abs(dx)>60&&Math.abs(t.clientY-y0)<40){const L=mbCars();mbSel(L[(L.indexOf(csel)+1)%L.length])}x0=null},{passive:true})}
// ===== 公測：版本、回報問題、內建瀏覽器提示 =====
const ERR=[];
addEventListener('error',e=>{if(e.message&&ERR.length<3)ERR.push(`${e.message}（${(e.filename||'').split('/').pop()}:${e.lineno||0}）`)});
addEventListener('unhandledrejection',e=>{if(ERR.length<3)ERR.push(String(e.reason&&e.reason.message||e.reason))});
const INAPP=(()=>{const u=navigator.userAgent;return/Barcelona|Threads/i.test(u)?'Threads':/Instagram/i.test(u)?'Instagram':/FBAN|FBAV|FB_IAB/i.test(u)?'Facebook':/\bLine\//i.test(u)?'LINE':/; wv\)/.test(u)?'這個 App':''})();
const envTx=()=>{const u=navigator.userAgent,ios=u.match(/OS (\d+)[_.](\d+)/),an=u.match(/Android (\d+)/),br=INAPP?INAPP+' 內建瀏覽器':/Edg\//.test(u)?'Edge':/CriOS|Chrome\//.test(u)?'Chrome':/Firefox|FxiOS/.test(u)?'Firefox':/Safari/.test(u)?'Safari':'其他瀏覽器';return`${/iPhone/.test(u)&&ios?'iPhone，iOS '+ios[1]+'.'+ios[2]:/iPad/.test(u)?'iPad':an?'Android '+an[1]:/Mac/.test(u)?'Mac':/Windows/.test(u)?'Windows':'其他裝置'}，${br}，畫面 ${innerWidth}×${innerHeight}`};
function repTx(){const S=season();return[`《圍場人生》${VER}`,envTx(),S?`${TEAMS.find(t=>t.id===S.team).name}，${S.y} 賽季，跑完 ${S.r} / ${calS(S).length} 站`:'還沒開始賽季',...(ERR.length?['錯誤：'+ERR.join('；')]:[]),'','發生了什麼事：'].join('\n')}
function copyTx(t,b,ok){const done=y=>{b.textContent=y?ok:'複製失敗，請長按文字手動複製'};const old=()=>{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0;font-size:16px';document.body.append(a);a.select();let y=false;try{y=document.execCommand('copy')}catch{}a.remove();done(y)};try{navigator.clipboard.writeText(t).then(()=>done(1),old)}catch{old()}}
function repPage(){$('#iH').textContent='社群與回報';$('#iB').innerHTML=`<div class="rep"><p>來 Discord 聊策略、曬成績，也可以回報問題和許願。</p><a class="dcb" href="https://discord.gg/NH8SM5GFva" target="_blank" rel="noopener">加入 Discord 社群</a><h2>回報問題</h2><ol><li>按「複製」，帶走你的版本和進度。</li><li>到 Discord 的「問題回報」開一篇貼上，再寫一句發生了什麼事。</li><li>有截圖更好。沒有 Discord，也可以留言在 Threads 貼文底下。</li></ol><textarea id="rpT" readonly aria-label="要複製的內容">${repTx().replace(/[<&]/g,c=>c==='<'?'&lt;':'&amp;')}</textarea><button class="go" id="rpC">複製</button><p class="dim">內容只有上面這些字，不包含個人資料。</p></div>`;$('#rpC').onclick=e=>copyTx(repTx(),e.currentTarget,'複製好了，貼到 Discord 吧');show('info')}
function inApp(){const e=$('#inapp');let hid=0;try{hid=sessionStorage.getItem('pitwall.ia')}catch{}if(!INAPP||hid){e.hidden=true;return}
  e.innerHTML=`<p><b>你正在用 ${INAPP} 的內建瀏覽器</b>進度可能不會留下來。請從右上角的選單選「在瀏覽器中開啟」，或複製網址貼到 Safari、Chrome。</p><button class="go">複製網址</button><button aria-label="關閉提示">先不用</button>`;e.hidden=false;const[b,x]=e.querySelectorAll('button');b.onclick=()=>copyTx(location.href.split('#')[0],b,'複製好了');x.onclick=()=>{e.hidden=true;try{sessionStorage.setItem('pitwall.ia','1')}catch{}}}
// ===== 新手引導：每個畫面第一次出現時講重點，比賽會先暫停 =====
var tutOn=false,tutT=0;
const TUT={
 pick:[['#rail','先選一支車隊','第一次玩建議選小牛，車好開，壓力也小。左右滑可以看其他隊。']],
 cal:[['#bRound','每季照順序跑','按這裡進入下一站。不想自己指揮，也可以跳過整站，直接看結果。'],['#bHq','總部管錢和研發','紅色數字代表有事等你決定。第一季先簽贊助就好，其他可以交給技術總監代管。']],
 wk:[['#wkO','練習賽選一個重點','工程師已經選好建議的項目，想換再點。'],['#wk .bar','先看天氣，再跑排位','排位決定起跑位置。一站只要指揮排位和正賽，都可以隨時快轉。']],
 q:[['.mb #side .car.on,html:not(.mb) #side .car','讓車手出場','選好輪胎，按「出場」跑一圈。Q1 和 Q2 各淘汰最慢的 6 台，兩位車手都要跑。'],['#spd','節奏你決定','可以暫停或加速。最右邊的按鈕會直接跳到結果。']],
 pre:[['#preCars .car,#preCars>*','選起步輪胎','策略組會先幫你選好。軟胎快但撐不久，硬胎相反。乾地正賽至少要用兩種輪胎。']],
 r:[['#carT','左右切換兩台車','點名字，或在下方控制區左右滑，就能換另一位車手。'],['.mb #side .on .seg,html:not(.mb) #side .seg','調整節奏','推進比較快，輪胎也掉得快。電能切到攻擊，比較容易超車。'],['.mb #side .on .pit,html:not(.mb) #side .pit','抓準進站時機','先選輪胎，再按「進站」。輪胎條變短、圈速變慢，就差不多該換了。出安全車時進站最划算。']],
 res:[['#rTabs','比賽結束','這裡可以看成績、策略和積分榜。看完按「準備下一站」。']]};
const tutS=()=>{const d=load();if(d.tut===undefined){const t=d.season||(d.hist||[]).length?1:{};save({tut:t});return t}return d.tut};
function coach(s){clearTimeout(tutT);tutEnd();const t=tutS();if(t===1)return;const k=s==='race'?(inQ()?'q':'r'):s;if(!TUT[k]||t[k])return;if(s==='race')tutOn=true;tutT=setTimeout(()=>{if(screen!==s||s==='cal'&&inGal||ask){tutOn=false;return}tutGo(k,0)},s==='race'?120:520)}
function tutEnd(){tutOn=false;$('#tut').hidden=true}
function tutGo(k,i){const L=TUT[k],T=$('#tut');if(i>=L.length){const t=tutS();if(t!==1)save({tut:{...t,[k]:1}});tutEnd();return}
  const e=$(L[i][0]);if(!e||!e.getClientRects().length){tutGo(k,i+1);return}tutOn=true;e.scrollIntoView({block:'center',behavior:'auto'});T.hidden=false;const r=e.getBoundingClientRect(),h=T.children[0],c=T.children[1],p=6,y0=Math.max(4,r.top-p),y1=Math.min(innerHeight-4,r.bottom+p),x0=Math.max(4,r.left-p),x1=Math.min(innerWidth-4,r.right+p);
  h.style.cssText=`left:${x0}px;top:${y0}px;width:${x1-x0}px;height:${y1-y0}px`;c.innerHTML=`<h2 id="tuH">${L[i][1]}</h2><p>${L[i][2]}</p><div><button class="go">${i<L.length-1?'下一個':'知道了'}</button><button>不用教我</button></div>`;
  const w=Math.min(400,innerWidth-24),x=Math.max(12,Math.min(innerWidth-w-12,(x0+x1)/2-w/2));c.style.cssText=`width:${w}px;left:${x}px;top:0`;const H=c.offsetHeight;c.style.top=(y1+12+H<innerHeight-8?y1+12:y0-12-H>8?y0-12-H:innerHeight-H-12)+'px';
  const[a,b]=c.querySelectorAll('button');a.onclick=()=>{AU.fx.sel(4);tutGo(k,i+1)};b.onclick=()=>{save({tut:1});tutEnd()};a.focus({preventScroll:true})}
addEventListener('resize',()=>{if(!$('#tut').hidden)tutEnd()});
// ===== 手機：鎖住雙指和雙擊放大 =====
for(const n of['gesturestart','gesturechange','gestureend'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('dblclick',e=>{if(matchMedia('(pointer:coarse)').matches)e.preventDefault()});
const boot=d=>{d=d||{};achSeed();if(d.sel)sel=d.sel;theme();mbFit();drawPick();drawHome();inApp();if(d.R){{const s=season();if(s&&s.pp)applyW(s)}R=d.R;WE=d.WE;trk=R.track||'gb';setTrack(trk,R.sp);want=d.want;hintOff=d.hintOff;adv=d.adv;evI=d.evI;if(!WE||!WE.ex&&!season()){R=null}else if(d.screen==='res'){toWk()}else if(d.screen==='wk'){drawWk();show('wk')}else if(d.screen==='race'){buildSide();show('race');setSpeed(0);paint();drawCars();say(null,'頁面已更新，比賽暫停中。',1)}else if(d.screen==='pre'){drawPre();show('pre')}}requestAnimationFrame(frame)};
if(hot?.ready)hot.ready(boot);else boot(hot?.data);
}
