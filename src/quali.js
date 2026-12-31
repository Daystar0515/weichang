// ===== 排位賽：Q1 18 分 22→16、Q2 15 分 16→10、Q3 13 分 =====
const QSN=[null,{t:1080,keep:16},{t:900,keep:10},{t:780,keep:0}],QSS=[null,{t:720,keep:16},{t:600,keep:10},{t:480,keep:0}],QK=()=>TRACK.base/90;
let QS=QSN; // 衝刺排位（QSS）12、10、8 分鐘；乾地 SQ1、SQ2 用中性胎，SQ3 用軟胎
const QT={S:{n:'新軟胎',d:0,c:'S'},U:{n:'舊軟胎',d:.42,c:'S'},M:{n:'中性胎',d:.68,c:'M'},I:{n:'半雨胎',d:0,c:'I'},W:{n:'全雨胎',d:0,c:'W'}},RISK={safe:{n:'保守',d:.2,sd:.05,err:.012},norm:{n:'正常',d:0,sd:.09,err:.045},push:{n:'拼命',d:-.17,sd:.14,err:.14}};
function newQuali(R){if(typeof skGo==='function')skGo(R);QS=R.sp?QSS:QSN;
  const Q={wet:R.qw[0],seg:1,t:QS[1].t,run:true,over:false,red:0,ev:[],best:[9e9,9e9,9e9],pb:9e9,
    cars:R.cars.map(c=>({i:c.i,mine:c.mine,base:TRACK.q+c.quali,q:0,st:'box',tt:0,tn:0,ty:'S',S:R.sp?2:5,U:0,risk:'norm',best:9e9,times:[null,9e9,9e9,9e9],sec:null,secs:null,pbs:[9e9,9e9,9e9],runs:0,out:0,wreck:false,go:[],note:''})),order:[]};
  qPlan(R,Q);qRank(Q);return Q}
const qIn=(Q,c)=>!c.out&&!c.wreck;
function qPlan(R,Q){for(const c of Q.cars){c.best=9e9;c.runs=0;c.sec=null;if(c.st!=='box'){c.st='box';c.tt=0}
  const T=QS[Q.seg].t;c.go=[T-(20+rnd()*(Q.seg===3?70:260)),(104*QK())+18+rnd()*75];c.red=0}}
function qRank(Q){const g=Q.cars.filter(c=>!c.out),k=[...g].sort((a,b)=>a.best-b.best||a.i-b.i),o=Q.cars.filter(c=>c.out).sort((a,b)=>a.pos-b.pos);k.forEach((c,i)=>c.pos=i+1);Q.order=[...k,...o];return Q.order}
function qGo(R,Q,c,ty,risk){ // 出場
  if(c.st!=='box'||!qIn(Q,c)||!Q.run||Q.red||Q.t<=0)return false;if(ty==='S'&&!c.S)ty=c.U?'U':'M';if(ty==='U'&&!c.U)ty='M';
  c.ty=ty;if(ty==='S'){c.S--;c.U++}else if(ty==='U')c.U--;c.risk=risk;c.st='out';c.tn=(104*QK())+gauss()*2;c.tt=0;c.runs++;return true}
function qLap(R,Q,c){ // 決定這一圈
  const d=DRIVERS[c.i],k=RISK[c.risk],S=QS[Q.seg],prog=1-Math.max(0,Q.t)/S.t,busy=Q.cars.filter(x=>x!==c&&(x.st==='out'||x.st==='in')).length;
  let t=(Q.wet>0?9*Q.wet+wetLoss(QT[c.ty].c,Q.wet)+(86-d.wet)*.04*Math.min(1,Q.wet*2):0)+c.base-(Q.seg-1)*.32-.5*prog+QT[c.ty].d+k.d+gauss()*k.sd*(1+(90-d.st)*.012);c.note='';c.del=false;c.boom=false;
  if(busy>5&&rnd()<busy*.018){const x=.12+rnd()*.4;t+=x;c.note='塞車'}
  const e=k.err*(1+(90-d.st)*.03)*(1+Q.wet*1.5)*(R.cars[c.i].em||1);
  if(rnd()<e){const x=rnd();if(x<.09&&c.risk!=='safe'){c.boom=true;c.note='撞車'}else if(x<.5){c.del=true;c.note='超出賽道，成績刪除'}else{t+=.35+rnd()*1.3;c.note='失誤'}}
  const a=.285+gauss()*.0012,b=.41+gauss()*.0012;c.cs=[t*a,t*b,t*(1-a-b)];c.tn=t;c.tt=0;c.sec=[0,0,0];c.si=0;c.boomAt=.2+rnd()*.7}
function qStep(R,Q,dt,auto){
  if(Q.over||!Q.run)return;const E=(type,x={})=>Q.ev.push({type,...x});
  if(Q.red>0){Q.red-=dt;if(Q.red<=0){Q.red=0;E('green')}}else{const p=Q.t;Q.t=Math.max(0,Q.t-dt);if(p>0&&Q.t<=0)E('flag');const g=R.qw[Math.min(2,Q.seg)],w0=R.qw[Q.seg-1],f=1-Q.t/QS[Q.seg].t;Q.wet=clamp(w0+(g-w0)*f,0,1)}
  for(const c of Q.cars){
    if(!qIn(Q,c)&&c.st==='box')continue;
    if(c.st==='box'){if(c.tt>0)c.tt-=dt;else if((!c.mine||auto)&&!Q.red&&Q.t>(104*QK())+3){const k=c.runs;
        if(k<2&&Q.t<=c.go[Math.min(1,k)]||k===1&&Q.t<=c.go[1]){const top=teamOf(c).tier==='強權',ty=Q.wet>.76?'W':Q.wet>.2?'I':R.sp?(Q.seg<3?'M':'S'):Q.seg===1&&k===0&&top?'M':c.S>(Q.seg===1?3:Q.seg===2?1:0)||k===1&&c.S?'S':c.U?'U':'M';
          const cut=QS[Q.seg].keep,risk=k===1&&(!cut||c.pos>cut-4)&&rnd()<.5?'push':cut&&c.pos<cut-9?'safe':'norm';qGo(R,Q,c,ty,risk)}}
      continue}
    c.tt+=dt;
    if(c.st==='fly'){
      const f=c.tt/c.tn;
      if(c.boom&&f>=c.boomAt){c.wreck=true;c.st='box';c.sec=null;E('crash',{c:c.i});if(Q.t>30){Q.red=70;E('red');for(const x of Q.cars)if(x.st==='fly'||x.st==='out'){x.st='in';x.tn=60;x.tt=0;x.sec=null;x.ab=true}}continue}
      let s=0;for(let k=0;k<3;k++){s+=c.cs[k];if(k===c.si&&c.tt>=s){const v=c.cs[k];c.sec[k]=v<Q.best[k]?3:v<c.pbs[k]?2:1;if(!c.del){Q.best[k]=Math.min(Q.best[k],v);c.pbs[k]=Math.min(c.pbs[k],v)}c.si++}}
    }
    if(c.tt<c.tn)continue;
    if(c.st==='out'){if(Q.t<=0||Q.red){c.st='in';c.tn=(112*QK());c.tt=0;E('late',{c:c.i})}else{c.st='fly';qLap(R,Q,c)}}
    else if(c.st==='fly'){
      c.secs=c.sec;c.last=c.tn;const old=c.pos,pb=c.best;if(!c.del&&c.tn<c.best){c.best=c.tn;c.bty=QT[c.ty].c;c.times[Q.seg]=c.tn}
      qRank(Q);E('lap',{c:c.i,t:c.tn,del:c.del,note:c.note,pos:c.pos,pb:!c.del&&c.tn<pb,pole:c.pos===1&&!c.del&&c.best===c.tn});c.st='in';c.tn=(112*QK());c.tt=0}
    else{c.st='box';c.tt=c.ab?8:35;if(c.ab){c.ab=false;c.runs=Math.max(0,c.runs-1);c.go[Math.min(1,c.runs)]=Math.max(c.go[Math.min(1,c.runs)],Math.min(Q.t-15,Q.t))}}
  }
  if(Q.t<=0&&!Q.red&&!Q.cars.some(c=>c.st==='fly')){Q.run=false;const o=qRank(Q),K=QS[Q.seg].keep;
    if(K)o.filter(c=>!c.out).forEach(c=>{if(c.pos>K)c.out=Q.seg});E('end',{seg:Q.seg});if(!K){Q.over=true;qApply(R,Q)}}
}
function qNext(R,Q){Q.seg++;Q.t=QS[Q.seg].t;Q.run=true;Q.red=0;for(const c of Q.cars)if(c.out)c.st='box';qPlan(R,Q);for(const c of Q.cars)c.wreck&&!c.out&&(c.go=[-1,-1]);qRank(Q)}
function qApply(R,Q){Q.order.forEach((c,i)=>{const r=R.cars[c.i];r.grid=r.pos=i+1;r.qt=c.times[c.out||3]<9e8?c.times[c.out||3]:0;r.qs=c.out||3;r.sets.S=[...Array(c.S).fill(0),...Array(Math.min(4,c.U)).fill(2)]});R.order=Q.order.map(c=>c.i)}
function qAuto(R,Q){let n=0;while(!Q.over&&n++<20000){if(!Q.run)qNext(R,Q);qStep(R,Q,1,true)}}
if(typeof module!=='undefined')module.exports={};
