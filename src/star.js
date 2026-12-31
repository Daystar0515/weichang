// ===== 車迷熱度、帶資車手的金主、退休老將（純規則）=====
// pp[n].fan＝車迷熱度 0–100；S.sat＝{車手:金主滿意度}；S.lg＝可以請來的退休老將 [{n,age,nat,k 能力,me 曾是自家車手}]；S.adv＝目前的老將顧問 {n,age,job,sal}
const FAN0={'皇帝':94,'摩納哥王子':90,'潘子':90,'頭哥':86,'牛奶仔':83,'可樂瓶':80,'陳皮':76,'太子':74,'阿邦':70,'卡肉':70,'國防部長':68,'單車哥':66,'松鼠':63,'哈甲':60,'瓦斯':60,'熊男':60,'林北':56,'超商':52,'嘎比':55,'豪肯伯':58,'老漢':78,'少爺':38};
const fanOf=p=>p?p.fan??(p.fan=FAN0[p.n]??Math.round(clamp(34+(avg(p)-74)*1.6,22,60))):50,fanT=v=>v>=85?'超級明星':v>=70?'很受歡迎':v>=50?'有固定車迷':v>=35?'知名度普通':'還沒有人認識';
const myD=S=>S.gd.filter((n,i)=>seatT(i)===S.team),fanAv=S=>S.gd&&S.pp?myD(S).reduce((a,n)=>a+fanOf(S.pp[n]),0)/2:50,fanCash=S=>S.gd&&S.pp?myD(S).reduce((a,n)=>a+Math.max(0,fanOf(S.pp[n])-45)*.28,0):0;
const payP=S=>S.gd&&S.pp?myD(S).find(n=>S.pp[n]&&S.pp[n].pk&&S.pp[n].pay):null,satOf=(S,n)=>(S.sat||={})[n]??(S.sat[n]=S.pp[n].pos===2?45:62),satT=v=>v>=75?'很滿意':v>=50?'還可以':v>=30?'不太高興':'準備撤資';
function satAdd(S,n,v){const x=clamp(satOf(S,n)+v,0,100);return S.sat[n]=x}
// 每場正賽後。o＝名次表，yl＝被叫去讓車的人
function starRace(S,o,yl=[]){for(const c of o){const p=S.pp[DRIVERS[c.i].name];if(!p)continue;const f=fanOf(p),up=c.out?-.3:c.pos===1?2.6:c.pos<4?1.3:c.pos<11?.35:-.25;p.fan=clamp(f+up*(up>0?(100-f)/50:f/60),12,100)}
  for(const n of yl){const p=S.pp[n],m=myD(S).find(x=>x!==n);if(!p)continue;if(fanOf(p)>=50){S.mt.F=clamp(S.mt.F-(fanOf(p)>=75?4:2),0,100);S.co.news.push({e:'📣',ok:0,t:`車迷不滿你叫${n}讓${m}先過`})}p.fan=clamp(fanOf(p)+1,0,100)}
  const n=payP(S);if(n){const c=o.find(c=>DRIVERS[c.i].name===n);let v=0;if(c)v+=c.out?-4:c.pos<4?14:c.pos<11?5:-1.5;if(S.mt.F>=65)v+=1;if(S.mt.F<35)v-=2;if(yl.includes(n))v-=14;satAdd(S,n,v);if(satOf(S,n)<20)payGone(S,n)}
  if(S.adv&&S.adv.job==='tr'&&S.r%2===0)S.gd.forEach((n,i)=>{if(seatT(i)===S.team&&S.tr[i]<85)S.tr[i]=Math.min(85,S.tr[i]+1)})}
function payGone(S,n){const p=S.pp[n];p.pay=0;S.co.news.push({e:'💸',ok:0,t:`${n}的金主受不了，正式撤資。合約還在，錢沒有了`});const i=S.gd.indexOf(n);if(S.tr&&i>=0)S.tr[i]=clamp(S.tr[i]-8,0,100)}
// 換季：滿意的金主會加碼
function starYear(S,old,left){const nw=[];S.sat=left?{}:old.sat||{};S.lg=(old.lg||[]).map(x=>({...x,age:x.age+1})).filter(x=>x.age<66);S.adv=left||!old.adv||old.adv.age>=68?null:{...old.adv,age:old.adv.age+1};if(!left&&old.adv&&!S.adv)nw.push({e:'👋',ok:1,t:`${old.adv.n}正式退休，回家陪家人`});
  if(!left)for(const n of old.gd){const p=S.pp[n];if(p&&p.pk&&p.pay&&p.t===S.team&&p.ro==='d'){const v=satOf(old,n);if(v>=72){p.pay=Math.round(p.pay*1.15/10)*10;nw.push({e:'🤑',ok:1,t:`${n}的金主很滿意，每季加碼到 ${p.pay.toLocaleString()} 萬`})}S.sat[n]=Math.round(v*.6+25)}else if(S.sat)delete S.sat[n]}
  return nw}
const LGJ={yt:['青訓教官','🌱','25 歲以下的車手，換季時進步更多'],tr:['車手教練','🎧','兩位車手的信任會慢慢上升'],rd:['研發顧問','🔬','每項研發的效果多 8%']},lgSal=(S,x)=>Math.round((140+Math.max(0,x.k-74)*13)*(x.me?.7:1)/10)*10;
const lgFix=S=>{if(S.lg)return 0;S.lg=[{n:'教頭',age:52,nat:'英國',k:80},{n:'銀狐',age:48,nat:'義大利',k:85}];return 1};
// 車手退休時：進入名單，或轉行當總監
function lgAdd(S,p,me){if(!S.lg)S.lg=[];if(avg(p)<74&&!me)return'';if(S.sff&&rnd()<.3){const k=pick(['pt','st']),v=Math.round(68+rnd()*16);S.sff.push({n:p.n,k,v,t:'',y:S.y+2,sal:sfSal(v),care:p.care||'home',age:p.age});return`${p.n}轉行當${JOB[k][0]}，現在就能去人員市場找他`}S.lg.unshift({n:p.n,age:p.age,nat:p.nat,k:Math.round(avg(p)),me:me?1:0});S.lg=S.lg.slice(0,6);return''}
function lgHire(S,i,job){const x=S.lg[i];S.adv={n:x.n,age:x.age,nat:x.nat,k:x.k,me:x.me,job,sal:lgSal(S,x)};S.lg=S.lg.filter(q=>q!==x);S.mt.$-=60;S.co.led.sal=(S.co.led.sal||0)-60}
function lgFire(S){const x=S.adv;S.adv=null;S.lg.unshift({n:x.n,age:x.age,nat:x.nat,k:x.k,me:x.me})}
