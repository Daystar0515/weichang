// ===== 規則週期（純規則，不碰畫面）=====
// 2030 年起每 5 季大改，大改後第 3 季小改；前一年開季就公布，讓車隊有一季可以準備
// S.rg＝現行規則 {n 名稱, w 空力/底盤/引擎的重要程度}；S.rx＝明年的新規則 {y, big, id, k, c 選了哪個方向, s 看過公告}；S.rt＝新規則的冬測結果；S.lp＝漏洞零件
const RGB={v8:['V8 回歸','⚙️','引擎換成更輕、更簡單的 V8，電能比重大幅降低。引擎好壞的影響變大，過去的動力優勢要重新證明。',[.85,1.1,1.35]],
 ground:['地面效應時代','🛞','下壓力改由車底產生。底板設計決定一切，空力部門會是最忙的人。',[1.3,.85,.9]],
 small:['小車時代','🪶','賽車變短、變窄，也輕了 60 公斤。彎中的靈活度比下壓力更重要。',[.85,1.35,1]],
 act:['主動懸吊回歸','🔩','電腦可以即時調整車高。調得好的車隊快很多，調不好的會很難開。',[1.05,1.3,.85]],
 simple:['空力大簡化','✂️','前翼和側箱的小零件幾乎全部禁止，跟車變得容易。底盤和引擎拉開差距。',[.65,1.25,1.25]],
 power:['馬力解放','🔥','放寬燃油流量，引擎馬力大增。直線速度重新成為武器。',[.9,.9,1.6]]};
const RGS=[['a','前翼簡化','🪽','前翼的層數減少，各隊的空力差距會縮小。'],['c','最低重量下修','⚖️','車重上限更嚴格，各隊的底盤都要重做一部分。'],['e','電能回收上限提高','🔋','每圈能用的電更多，引擎之間的差距重新洗牌。'],['a','底板抬高','📐','為了安全，底板邊緣提高 15 公釐，空力要重新調整。'],['c','懸吊零件標準化','🔧','部分懸吊改用統一規格，底盤差距會縮小。']];
const regK=y=>y<2030?'':(y-2030)%5===0?'big':(y-2030)%5===3?'small':'',regNextY=y=>{while(!regK(++y));return y};
const RG=[1,1,1];
const regW=S=>{const w=S&&S.rg?S.rg.w:[1,1,1];for(let i=0;i<3;i++)RG[i]=w[i]};
// 補上預告：新的一季開始時，或舊存檔剛好在規則改變的前一年
function regFix(S){if(S.rx&&S.rx.y>S.y||!regK(S.y+1))return 0;const y=S.y+1,big=regK(y)==='big';if(big){const last=S.rg&&S.rg.id,P=Object.keys(RGB).filter(k=>k!==last&&k!=='v8');S.rx={y,big:1,id:y===2030?'v8':pick(P),c:null}}else S.rx={y,big:0,k:Math.floor(rnd()*RGS.length),c:0};return 1}
// 三種方向：平均、波動
const concept=x=>{const w=RGB[x.id][3],k=w[0]>=w[1]?0:1;return[['🧱 穩扎穩打','照規則最安全的解讀去做。很少大好，也很少大壞。',[1,1],4],['🎲 押寶全新概念','設計總監有一個沒人試過的想法。可能領先一整年，也可能整年都在修。',[1.5,1.5],10],[k?'🔩 專攻底盤':'🌬️ 專攻空力',`把人力集中在這次最重要的${k?'底盤':'空力'}，另一邊只求夠用。`,k?[-1.5,4.2]:[4.2,-1.5],6]]};
// 換季：old.rx 今年生效
function regNext(S,old,rk,left){const x=old.rx,w=S.w,me=S.team,msg=[];S.rg=old.rg||null;S.lp=null;if(!x||x.y!==S.y){regFix(S);return msg}
  const est=()=>{regW(S);applyEn(S);const T=TRACKS.gb.w;return TEAM0.map(t=>({id:t.id,v:(91-w[t.id].a)*T[0]*RG[0]+(94-w[t.id].c)*T[1]*RG[1]+ENGINES[engOf(S,t.id)].t*T[2]*RG[2]+(eoOf(S,t)||0)})).sort((a,b)=>a.v-b.v)};
  if(x.big){const R=RGB[x.id];S.rg={id:x.id,n:R[0],w:R[3]};const mean=k=>TEAM0.reduce((a,t)=>a+w[t.id][k],0)/11,M={a:mean('a'),c:mean('c')},mine=!left&&old.team===me,cp=concept(x)[x.c??0],td=mine&&old.co&&old.co.sf0?clamp(sfD(old,'td')*.06,-2,2):0;let sp=[0,0];
    for(const t of TEAM0){const z=w[t.id],p=mine&&t.id===me,k0=t0Of(t.id),G=p?gauss()*cp[3]:0;let TB;['a','c'].forEach((k,i)=>{const o=k0[i?'chassis':'aero'],nx=p&&old.co?old.co.nx[i]:0,v=.25*(z[k]-nx)+.21*o+.54*M[k]+(p?cp[2][i]+G*(.75+.25*rnd())+nx*1.7+td+((rk[t.id]||6)-6)*.4:(TB??=gauss()*5.5)+gauss()*3.5+((rk[t.id]||6)-6)*.4+1.5);z[k]=clamp(v,44,97);const a0=k+'0';z[a0]=clamp(z[a0]*.5+z[k]*.5,40,94)});if(p)sp=G}
    // 引擎：差距縮小一半再重新洗牌，潛力重抽
    const T=Object.fromEntries(Object.keys(S.en).map(n=>[n,ENGINES[n].t])),mt=Object.values(T).reduce((a,v)=>a+v,0)/Object.keys(T).length;for(const n in S.en){const e=S.en[n],d=(T[n]-(mt+(T[n]-mt)*.5+gauss()*.07))/.02;e.p+=d/2;e.e+=d/2;e.pot=Math.round(35+rnd()*55);e.rel=clamp(e.rel-5-rnd()*5,50,95)}
    for(const k of['p','e']){const s=Math.max(...Object.values(S.en).map(e=>e[k]))-(k==='p'?95:94);for(const n in S.en){S.en[n][k]-=s;S.en[n][k+'0']-=s}}
    // 車手對新車的適應
    for(const p of Object.values(S.pp||{}))p.era=Math.round(clamp(gauss()*.9,-2,2));
    const E=est();if(rnd()<.75){const L=E.slice(1,9),q=rnd()<.16?{id:me}:pick(L);S.lp={t:q.id,v:2.6,on:1}}
    S.rt={big:1,id:x.id,c:mine?x.c??0:null,g:sp>3?1:sp<-3?-1:0,o:TEAM0.map(t=>t.id).sort((a,b)=>rk[a]-rk[b]),n:est().map(e=>e.id)};msg.push({e:'📜',ok:1,t:`新規則上路：${R[0]}`})}
  else{const R=RGS[x.k];if(R[0]==='e')for(const n in S.en){const e=S.en[n],m=Object.values(S.en).reduce((a,v)=>a+v.e,0)/Object.keys(S.en).length;e.e+=(m-e.e)*.35+gauss()*1.6}else{const k=R[0],m=TEAM0.reduce((a,t)=>a+w[t.id][k],0)/11;for(const t of TEAM0){const z=w[t.id];z[k]=clamp(z[k]+(m-z[k])*.22+gauss()*2,42,98)}}
    S.rt={big:0,k:x.k,o:TEAM0.map(t=>t.id).sort((a,b)=>rk[a]-rk[b]),n:est().map(e=>e.id)};msg.push({e:R[2],ok:1,t:`規則小改：${R[1]}`})}
  regFix(S);return msg}
// 漏洞零件：開季兩站後大家發現，第 9 站後 FIA 裁定
const lpV=(S,id)=>S&&S.lp&&S.lp.on&&(S.lp.t===id?S.lp.v:S.lp.cp===id&&S.r>=S.lp.ca?1.7:0);
const LPN=['雙層擴散板','會彎的底板邊緣','藏在懸吊裡的導風管','會變形的尾翼端板'];
function lpDo(S,i){const L=S.lp;L.a=i+1;if(L.t===S.team){if(i===0){L.p=.15;L.v=1.7}else L.p=.55;return}
  if(i===0){L.p=.65;S.ev.g[L.t]=(S.ev.g[L.t]||0)+2}else if(i===1){S.mt.$-=700;S.co.led.rd=(S.co.led.rd||0)-700;L.cp=S.team;L.ca=S.r+4;L.p=.35}else L.p=.35}
function lpRound(S){const L=S.lp;if(!L||!L.on||L.rl||S.r<9)return;L.rl=rnd()<(L.p??.35)?'ban':'ok';if(L.rl==='ban')L.on=0}
// 現在該看哪一頁：公告 → 冬測 → 選方向 → 漏洞 → 裁定
function regDue(S){if(S.rt&&!S.rt.s)return'test';if(S.rx&&!S.rx.s)return'ann';const L=S.lp;if(L&&L.rl&&!L.s)return'rule';if(L&&!L.a&&!L.rl&&S.r>=2)return'loop';if(S.rx&&S.rx.big&&S.rx.c==null&&S.r>=10)return'con';return''}
