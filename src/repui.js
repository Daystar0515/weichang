// ===== 賽後戰報圖：1080×1350 =====
let rpU='',rpB=null;
// 從事件裡挑出最值得講的幾件事，照圈數排
function rpKeys(o,fl){const L=[],E=R.events,mn=i=>R.cars[i].mine,nm=i=>DRIVERS[i].name,add=(w,l,t,c)=>L.push({w,l:Math.min(TRACK.laps,(l||0)+1),t,c});let lp=99;
  for(const e of E){if(e.type==='red')add(9,e.lap,e.why==='rain'?'雨勢太大，紅旗中斷':'事故嚴重，紅旗中斷','#ff3b30');else if(e.type==='sc')add(6,e.lap,'安全車出動','#ffd23f');else if(e.type==='vsc')add(4,e.lap,'虛擬安全車','#ffd23f');else if(e.type==='rain')add(6.5,e.lap,'開始下雨','#3b8cff');
    else if(e.type==='ste')(e.by!=null||mn(e.c)||e.v>=0&&mn(e.v)||e.s>5)&&add(e.by!=null?7:mn(e.c)?7.5:4.5,e.lap,e.by!=null?`申訴成立，${nm(e.c)}加罰 ${e.s} 秒`:e.g?`${nm(e.c)}下一場罰退 ${e.g} 位`:`${nm(e.c)}被加罰 ${e.s} 秒`,e.by!=null?'#35c85a':'#ff3b30');else if(e.type==='dq')add(mn(e.c)?9:5,TRACK.laps-1,`${nm(e.c)}沒用兩種輪胎，取消資格`,'#ff3b30');else if(e.type==='punc'&&mn(e.c))add(8.5,e.lap,`${nm(e.c)}爆胎`,'#ff3b30');else if(e.type==='out'&&mn(e.c))add(8.8,e.lap,`${nm(e.c)}${e.why==='撞車'?'撞車退賽':'故障退賽'}`,'#ff3b30');
    else if(e.type==='pass'&&mn(e.c)&&!mn(e.v)&&e.pos<=10)add(e.pos===1?8:e.pos<=3?5.5:3-e.pos*.1,e.lap,`${nm(e.c)}超過${nm(e.v)}，升上第 ${e.pos}`,'#35c85a');
    else if(e.type==='pit'&&mn(e.c)&&e.stop<2.25)add(3.2,e.lap,`${nm(e.c)}換胎只花 ${e.stop.toFixed(2)} 秒`,'#fff')}
  if(fl&&fl.mine)add(6.2,TRACK.laps-1,`${D(fl).name}跑出全場最快圈`,'#b46bff');
  const seen=new Set();return L.sort((a,b)=>b.w-a.w||b.l-a.l).filter(x=>{const k=x.t.replace(/，升上.*/,'');if(seen.has(k))return false;seen.add(k);return true}).slice(0,4).sort((a,b)=>a.l-b.l)}
async function rpDraw(){const cv=document.createElement('canvas'),x=cv.getContext('2d'),W=cv.width=1080,H=cv.height=1350,o=rank(R),me=mine().sort((a,b)=>a.pos-b.pos),t=teamOf(me[0]),L=LOGO[t.id],fl=o.filter(c=>c.best<900&&!c.dq).sort((a,b)=>a.best-b.best)[0],K=rpKeys(o,fl),S=WE&&WE.ex?null:season();
  const tx=(s,X,Y,z,q={})=>{x.fillStyle=q.c||'#fff';x.textAlign=q.a||'left';x.textBaseline='alphabetic';let k=z;do{x.font=`${q.w||900} ${k}px ${FNT}`;k-=2}while(q.m&&k>18&&x.measureText(s).width>q.m);x.fillText(s,X,Y);return x.measureText(s).width},fit=(im,X,Y,w,h)=>{const r=Math.min(w/im.naturalWidth,h/im.naturalHeight),a=im.naturalWidth*r,b=im.naturalHeight*r;x.drawImage(im,X+(w-a)/2,Y+(h-b)/2,a,b)};
  try{await Promise.race([Promise.all(['900 60px "Noto Sans TC"','700 30px "Noto Sans TC"','900 60px "Titillium Web"','600 30px "Titillium Web"'].map(f=>document.fonts.load(f,document.querySelector('#res').textContent+K.map(k=>k.t).join('')+'第圈位發車退賽失格頒獎台關鍵時刻賽季站衝刺正賽圍場人生'))),new Promise(r=>setTimeout(r,2500))])}catch{}
  const fg=L.fg||'#fff',tk=await svgI('trk'+TRACK.id+fg,shape(TRACK.id,15).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace(/currentColor/g,fg)),lg=await svgI(t.id+'l',L.l);
  x.fillStyle='#0a0a0c';x.fillRect(0,0,W,H);x.fillStyle=L.bg;x.fillRect(0,0,W,392);x.save();x.globalAlpha=.3;fit(tk,560,30,480,340);x.restore();
  tx(S?`${S.y} 賽季，第 ${WE&&WE.i<WE.S.length?S.r+1:S.r} 站${R.sp?'衝刺賽':''}`:'試跑賽',70,100,36,{c:fg,w:700});tx(TRACK.gp,66,188,84,{c:fg,m:940});tx($('#rHead').textContent.replace(/[^\u4e00-\u9fff\u0020-\u007e，！。]/g,'').trim(),70,262,44,{c:fg,w:700,m:930});fit(lg,70,296,300,64);
  // 兩位車手
  me.forEach((c,k)=>{const X=70+k*480,Y=440,mv=c.grid-c.pos,q=pts[c.pos-1];x.fillStyle='#1a1a1f';x.fillRect(X,Y,460,300);x.fillStyle=t.color;x.fillRect(X,Y,460,6);
    tx(outT(c),X+24,Y+118,c.out?72:112,{c:c.pos<=3&&!c.out?'#ffd23f':'#fff'});tx(D(c).name,X+436,Y+66,46,{a:'right',m:200});tx(q&&!c.out?`+${q} 分`:'沒有得分',X+436,Y+114,32,{a:'right',w:700,c:'#c4c4ce'});
    tx(`${c.grid} 位發車${c.out?'':mv>0?`，前進 ${mv} 名`:mv<0?`，掉了 ${-mv} 名`:'，守住位置'}`,X+24,Y+172,30,{w:700,c:mv>0&&!c.out?'#4be08a':'#c4c4ce'});
    let s=0;const N=TRACK.laps,sg=c.log.map(l=>{const z=[l.from,s,l.lap];s=l.lap;return z});sg.push([c.tyre,s,c.done?N:Math.max(s,c.lap)]);
    for(const z of sg)if(z[2]>z[1]){const a=X+24+412*z[1]/N,w=412*(z[2]-z[1])/N;x.fillStyle=TYRES[z[0]].color;x.fillRect(a,Y+202,w-4,40);if(w>44)tx(String(z[2]-z[1]),a+w/2-2,Y+232,28,{a:'center',c:'#0a0a0c'})}
    tx(sg.filter(z=>z[2]>z[1]).map(z=>TYRES[z[0]].n).join(' → '),X+24,Y+278,24,{w:700,c:'#c4c4ce',m:412})});
  // 頒獎台
  tx('頒獎台',70,800,30,{w:700,c:'#c4c4ce'});for(let i=0;i<3;i++){const c=o[i],X=70+i*320,z=teamOf(c).id;x.save();x.beginPath();x.arc(X+34,858,34,0,7);x.clip();x.drawImage(await svgI(z+'i',LOGO[z].i),X,824,68,68);x.restore();tx(String(i+1),X+84,848,28,{c:['#ffd23f','#d2d2da','#e09a5b'][i]});tx(D(c).name,X+84,888,38,{m:215,c:c.mine?'#fff':'#e6e6ec'})}
  x.fillStyle='#ffffff2e';x.fillRect(70,924,W-140,2);tx('關鍵時刻',70,976,30,{w:700,c:'#c4c4ce'});
  if(!K.length)K.push({l:TRACK.laps,t:'平安無事，一路跑到方格旗',c:'#fff'});K.forEach((k,i)=>{const Y=1036+i*58;x.fillStyle=k.c;x.fillRect(70,Y-32,8,40);tx(`第 ${k.l} 圈`,98,Y,34,{w:700,c:'#c4c4ce'});tx(k.t,250,Y,36,{w:700,m:760})});
  x.fillStyle='#ffffff2e';x.fillRect(70,1262,W-140,2);tx('圍場人生',70,1314,34);tx('daystar0515.github.io/weichang',W-70,1312,26,{c:'#c4c4ce',w:600,a:'right'});if(S&&S.df==='h'){x.fillStyle='#e10600';x.fillRect(230,1284,84,38);tx('硬派',272,1313,28,{a:'center'})}
  return new Promise(r=>cv.toBlob(r,'image/png'))}
function rpShut(){const e=$('#rp');if(e.hidden)return;e.hidden=true;URL.revokeObjectURL(rpU);rpU='';rpB=null;$('#bRp').focus()}
$('#bRp').onclick=async()=>{const e=$('#rp'),im=$('#rpI'),b=$('#rpS'),m=$('#rpM');e.hidden=false;im.hidden=true;im.removeAttribute('src');b.disabled=true;b.textContent=saveLb();m.textContent='正在畫圖⋯⋯';$('#rpX').focus();
  try{const bl=await rpDraw();if(e.hidden)return;rpB=bl;URL.revokeObjectURL(rpU);im.src=rpU=URL.createObjectURL(bl);im.hidden=false;b.disabled=false;m.textContent=matchMedia('(pointer:coarse)').matches?'也可以長按圖片儲存。':'也可以在圖片上按右鍵另存。'}catch(x){m.textContent='圖片做不出來，請再試一次。';ERR.length<3&&ERR.push('戰報圖：'+x.message)}};
$('#rpS').onclick=()=>rpB&&saveImg(rpB,rpU,'paddock-race.png',t=>$('#rpM').textContent=t);
$('#rpX').onclick=rpShut;$('#rp').onclick=e=>{if(e.target.id==='rp')rpShut()};addEventListener('keydown',e=>{if(e.key==='Escape')rpShut()});
