// ===== 總監代管 ===== S.dg＝{fi,hr,ac,md,pr}（技術總監沿用 S.co.auto）；S.dgl＝{總監:[[年,站,做了什麼]]}；S.dgr＝做到哪一站
// 總監求穩：做得到、花得起就做，不會賭大的。想要最好的結果，還是自己來
const DGS=[['rd','🔬','技術總監','研發、引擎升級和風洞時數'],['fi','💰','財務總監','贊助合約、設施擴建、建築和活動'],['hr','🤝','人事總監','續約、找代打、補上空席，處理鬧翻的車手'],['ac','🌱','青訓總監','派球探、簽學員、擴建學院、升上儲備'],['md','📱','社媒總監','每站發一則動態，回應宿敵'],['pr','🎤','公關總監','記者會、日常事件和裁判室']];
const dgOn=(S,k)=>k==='rd'?!!(S.co&&S.co.auto):!!(S.dg&&S.dg[k]);
function dgFix(S){if(S.dg)return 0;S.dg={};S.dgl={};if(S.co&&S.co.auto)S.dg.fi=S.dg.hr=1;return 1}
const dgLog=(S,k,t)=>{const L=(S.dgl??={})[k]??=[];L.unshift([S.y,S.r,t]);L.length=Math.min(L.length,3);(S.dgn??=[]).push(t)};
function dgSet(S,k,on){if(k==='rd'){S.co.auto=!!on;if(on)rdAuto(S)}else{S.dg[k]=on?1:0;if(on)dgDo(S,k)}}
function dgDo(S,k){const co=S.co,m=()=>S.mt.$;
  if(k==='fi'){const n=(co.of||[]).filter((o,i)=>o&&!co.sp[i]).length;if(n){coAutoSp(S);dgLog(S,k,`簽下 ${n} 份贊助，都選固定金額`)}
    const f=facOf(S),i=[1,0,3,2].filter(i=>f[i]<5).sort((a,b)=>f[a]-f[b])[0];
    if(!co.bd&&i!=null&&S.r>1&&m()>facCost(f[i])+1000){const c=facCost(f[i]);S.mt.$-=c;co.led.fac=(co.led.fac||0)-c;co.bd={i,y:S.y+facYr(f[i])};dgLog(S,k,`開始擴建${FAC[i][0]}，花了 ${c} 萬`)}
    else{const b=['shop','din','gym','mus'].map(q=>BLD.find(x=>x[0]===q)).find(x=>!blHas(S,x[0])&&m()>x[3]+2200);if(b&&bldDo(S,b[0]))dgLog(S,k,`蓋了${b[2]}`)}
    if(S.mt.M<42&&m()>1800&&actDo(S,'bon'))dgLog(S,k,'士氣太低，發了一次分紅');if(S.mt.F<38&&m()>1500&&actDo(S,'day'))dgLog(S,k,'車迷流失，辦了一次開放日')}
  else if(k==='ac'&&S.ac){const A=S.ac,b=A.bid,q=b&&A.k.find(x=>x.n===b.n);if(b){const y=!q||q.pot+q.e<86;acBid(S,y);dgLog(S,k,y?`讓${b.n}轉去別隊，收了 ${b.$} 萬`:`回絕了別隊對${b.n}的邀請`)}
    for(const x of A.k.filter(acRdy)){const p=acProm(S,x.n);if(p)dgLog(S,k,`${p.n}畢業，升上儲備車手`)}
    if(S.r>1&&!S.acu&&acLv(S)<4&&m()>ACU[acLv(S)]+1800&&acUp(S))dgLog(S,k,'開始擴建青訓學院');
    if(A.sy!==S.y&&A.k.length<acMax(S))acScout(S);
    while(A.c&&A.c.length&&A.k.length<acMax(S)){const i=A.c.map((x,i)=>[x.pot+x.e,i]).sort((a,b)=>b[0]-a[0])[0],x=A.c[i[1]];if(i[0]<74||m()<acFeeS(x)+500||!acSign(S,i[1]))break;dgLog(S,k,`簽下 ${x.age} 歲的學員${x.n}`)}}
  else if(k==='md'&&S.ca){const q=S.ca.q;if(q&&q.o==null&&S.ca.rv&&rvT(S)){const j=Math.floor(rnd()*RVQ[q.i][1].length);rvDo(S,j);dgLog(S,k,`回應${S.ca.rv.n}：${RVQ[q.i][1][j][0]}`)}
    if(S.r>0&&!wMe(S)){const L=['tk','fn','dr'].filter(x=>x!==S.ca.lk),p=S.mt.F<45?'fn':S.mt.M<45?'tk':pick(L);if(postDo(S,p))dgLog(S,k,{tk:'發文謝謝團隊',fn:'發文謝謝車迷',dr:'發文力挺兩位車手'}[p])}}}
// 等玩家決定的事：人事總監處理傷病、空席和決裂，公關總監處理裁判室。回傳 true＝處理掉了
function dgPend(S){const P=S.pend;if(!P)return false;
  if(P.t==='ste'){if(!dgOn(S,'pr'))return false;steDo(S,0);dgLog(S,'pr',`${P.n}接受裁判室的處分，記 ${P.p} 點`);return true}
  if(!dgOn(S,'hr'))return false;
  if(P.t==='brk'){const o=S.wx&&S.wx[P.n]||S.mt.$<150?2:0;brkDo(S,o);dgLog(S,'hr',S.pend?`${P.n}離隊了`:`和${P.n}談過了，他暫時留下`);return true}
  const L=subMenu(S,S.team,P.t==='rep'),x=L.filter(x=>P.t==='rep'||!x[2]||S.mt.$>=x[2]*P.l).sort((a,b)=>avg(b[0])-avg(a[0]))[0]||L[0];if(!x)return false;pickSub(S,x);dgLog(S,'hr',P.t==='rep'?`${x[0].n}接下${P.n}的席位`:`${P.n}缺席 ${P.l} 站，由${x[0].n}代打`);return true}
