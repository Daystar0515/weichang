// ===== 簽約的錢從哪裡來：分期、交換車手、董事會特別預算（規則，不碰畫面）=====
// S.debt＝[{t 說明, a 每季金額, l 還剩幾季}]；c.sw＝拿去交換的車手，c.sf＝一起送出去的總監職位
// S.bb＝特別預算 {y 哪一年申請, left 還沒用的錢, g:{t rank|pod|win, v 目標, c 累計, by 哪一季結束前, lose 失敗扣多少, all 賭上位子, k 級別}}
const debtOf=S=>(S.debt||[]).reduce((a,x)=>a+x.a,0),bbLeft=S=>S.bb&&S.bb.left||0,cashOf=S=>S.mt.$+bbLeft(S);
// 先花特別預算，不夠再用車隊的錢
function spend(S,v){const L=S.co.led,b=Math.min(v,bbLeft(S));if(b){S.bb.left-=b;S.bb.used=1}S.mt.$-=v-b;if(v-b)L.buy=(L.buy||0)-(v-b)}
// 一位車手值多少（萬）：能力為主，年輕加分，年紀大打折
const worth=p=>Math.round(mkSal({...p,ro:'d',age:28})*1.2*(p.age<=22?1.25:p.age<=25?1.12:p.age>=36?.6:p.age>=33?.88:1)/10)*10;
const swapList=S=>Object.values(S.pp).filter(q=>q.t===S.team&&q.ro&&!q.nt&&!q.out).sort((a,b)=>(a.ro==='r')-(b.ro==='r')||avg(b)-avg(a)).slice(0,4);
// 被交換的人願不願意去
function swapWill(S,q,t){const F=[],add=(x,v)=>{if(v)F.push([x,v])},R=REL[q.n]||[[],[],[],[]];add('那邊的車比較慢',(teamRk(S,S.team)-teamRk(S,t))*5);if(q.ro==='r')add('有正式席位',28);else add((trOf(S,q.n)??60)>55?'想留在這裡':'想離開',(55-(trOf(S,q.n)??60))*.5);if(R[2].includes(t))add('舊情',14);if(R[3].includes(t))add('他和那支車隊有舊怨',-22);if(wishOf(q)===t)add('兒時夢想',18);
  for(const m of Object.values(S.pp))if(m.t===t&&m.ro==='d'&&!m.nt&&(R[1].includes(m.n)||REL[m.n]&&REL[m.n][1].includes(q.n)))add(`他不想和${m.n}同隊`,-34);
  if(q.ro==='d'&&!acc(S,q,t))add(`他不想去${idT(t).name}這樣的車隊`,-70);
  const v=50+F.reduce((a,x)=>a+x[1],0),w=F.sort((a,b)=>a[1]-b[1])[0];return{ok:v>=40,why:w&&w[1]<0?w[0]:'他不想換環境'}}
// 買斷的總帳：need 要付的補償金（負數＝對方補差額），now 簽約當下付，per 之後每季付
function dealBuy(S,c,f){const T=terms(S,c),p=c.k==='s'?null:S.pp[c.n],o={base:T.buy,need:T.buy,now:T.buy,per:0,n:1,ok:true,tx:''};if(!p||!T.buy)return o;
  if(c.sw&&S.pp[c.sw]){const q=S.pp[c.sw],nm=idT(p.t).name,w=swapWill(S,q,p.t),rv=Math.abs(teamRk(S,p.t)-teamRk(S,S.team))<=2&&teamRk(S,p.t)<=4,k=rv?1.35:1.1;
    if(q.y<=S.y){o.ok=false;o.tx=`${q.n}的合約今年到期，${nm}沒有理由跟你換。`;return o}
    if(!w.ok){o.ok=false;o.tx=`${q.n}拒絕去${nm}：${w.why}。`;return o}
    let val=worth(q);const weak=avg(q)<avg(p)-14;if(weak)val=Math.round(val/20)*10;const x=c.sf&&S.sf[S.team][c.sf];if(x)val+=Math.round(sfSal(x.v)*1.5/10)*10;
    const d=Math.round((worth(p)*k-val)/10)*10;o.need=d>=0?Math.min(T.buy,d):-Math.min(1200,Math.round(-d*.4/10)*10);
    if(o.need>=T.buy){o.ok=false;o.need=T.buy;o.tx=`${nm}對${q.n}沒興趣，價錢不會比直接買斷便宜。`;return o}
    o.tx=o.need>0?`${nm}願意換，你再補 ${o.need.toLocaleString()} 萬。${weak?`他們覺得${q.n}還補不上這個位子，所以只算一半價值。`:rv?'你們是直接對手，所以開價比較高。':''}`:o.need<0?`${nm}願意換，還會補你 ${(-o.need).toLocaleString()} 萬。`:`${nm}願意一換一，不用補錢。`}
  o.now=o.need;const n=f&&f.pay||1;if(n>1&&o.need>0){o.n=n;const all=o.need*(n===2?1.12:1.2);o.per=Math.round(all/n/10)*10;o.now=o.per}return o}
function dealPay(S,c,f){const B=dealBuy(S,c,f),L=S.co.led;if(B.now>0)spend(S,B.now);else if(B.now<0){S.mt.$-=B.now;L.buy=(L.buy||0)-B.now}
  if(B.n>1)(S.debt??=[]).push({t:`${c.n}買斷費`,a:B.per,l:B.n-1,y:S.y+1});
  if(c.sw&&S.pp[c.sw]&&B.base){const q=S.pp[c.sw],t=S.pp[c.n].t;q.nt=t;q.ny=Math.max(q.y,S.y+1);q.nsal=mkSal({...q,ro:'d'});q.nro='d';c.heat+=25;c.to=t;if(c.sf)(S.mk.go??=[]).push({k:c.sf,t})}else c.sw=c.sf=null}
// 車手季中的債不影響當季，隔年開始每季扣
const debtNow=S=>(S.debt||[]).filter(x=>x.y<=S.y).reduce((a,x)=>a+x.a,0);
// ---- 特別預算 ----
const BBA=[1500,3000,5000],BBL=[15,25,35];
function bbGoal(S,k){const e=S.exp,by=S.y+1;return k===0?{t:'rank',v:Math.min(e,9),by}:k===1?e<=4?{t:'win',v:e<=2?5:2,by}:{t:'pod',v:1,by}:e<=2?{t:'rank',v:1,by}:e<=4?{t:'rank',v:e-1,by}:{t:'rank',v:Math.max(4,Math.min(e,9)-2),by}}
const bbTx=g=>g.t==='rank'?g.v===1?`${g.by} 年拿下車隊冠軍`:`${g.by} 年車隊排名前 ${g.v}`:`${g.by} 年季末前，${g.t==='win'?`贏下 ${g.v} 場正賽`:'站上一次頒獎台'}`;
const BBP=[['拿成績說話','「目前的排名，證明這筆錢會有回報。」'],['談車迷和市場','「他來了，周邊會先賣到缺貨。」'],['賭上你的位子','「做不到，我自己走。」']];
// 排名比期望好、車迷多時，對應的說法比較有用
function bbOdds(S,k,a){const m=TEAM0.findIndex(t=>t.id===S.team),T=S.n&&S.tp?1+S.tp.filter(v=>v>S.tp[m]).length:teamRk(S,S.team),d=S.exp-T;return clamp(.32+(S.mt.B-45)*.013-k*.17+(a===0?clamp(d*.07,-.15,.2):a===1?clamp((S.mt.F-50)*.008,-.12,.22):.2),0,.95)}
const oddW=v=>v>=.75?'很有機會':v>=.5?'有機會':v>=.28?'不太容易':v>0?'很難':'不可能';
const bbNo=S=>S.mt.B<35?'董事會信任要 35 以上，老闆才願意聽':S.bb&&S.bb.g?'上一次的條件還沒完成':S.bb&&S.bb.y===S.y?'今年已經申請過了':'';
function bbAsk(S,k,a){const ok=rnd()<bbOdds(S,k,a),g=bbGoal(S,k);S.bb={y:S.y,left:0};if(!ok){S.mt.B=clamp(S.mt.B-2,0,100);return{ok}}S.bb.left=BBA[k];S.bb.g={...g,c:0,lose:a===2?45:BBL[k],all:a===2?1:0,k};return{ok,g}}
// 每場正賽後：算頒獎台和冠軍
function bbRound(S,cars){const g=S.bb&&S.bb.g;if(!g||g.t==='rank')return;g.c+=cars.filter(c=>!c.out&&c.pos<=(g.t==='win'?1:3)).length;if(g.c>=g.v)bbWin(S)}
function bbWin(S,msg){const g=S.bb.g;S.mt.B=clamp(S.mt.B+8,0,100);(msg||S.co.news).push({e:'💼',ok:1,t:`特別預算的條件達成了，董事會信任 +8`});S.bb.g=null}
// 季末結算，在判斷撤換之前。整筆沒用過就退回，條件也取消
function bbEnd(S,rk){const b=S.bb;if(!b)return null;if(b.g&&!b.used){b.g=null;b.left=0;return null}const g=b.g;if(!g||S.y<g.by)return null;if(g.t==='rank'&&rk<=g.v){bbWin(S);return null}b.g=null;S.mt.B=clamp(S.mt.B-g.lose,0,100);S.co.news.push({e:'💼',ok:0,t:`特別預算的條件沒有達成（${bbTx(g)}），董事會信任 −${g.lose}`});return g}
// 換季：債務少一季、剩下的特別預算補貼薪水、送出去的總監離開
function dealNext(S,old,left){const nw=[];if(left)return nw;S.debt=(old.debt||[]).map(x=>x.y<=old.y?{...x,l:x.l-1}:x).filter(x=>x.l>0);S.bb=old.bb?{...old.bb}:null;if(S.bb&&S.bb.left){if(S.bb.used){S.mt.$+=S.bb.left;nw.push({e:'💼',ok:1,t:`特別預算剩下的 ${S.bb.left.toLocaleString()} 萬，用來補貼車手第一年的薪水`})}S.bb.left=0}return nw}
