// ===== 聲音：原創配樂，以 MuseScore MS Basic 樂器庫（MIT）演奏後錄成 =====
const AU=(()=>{
  let rg=null,x=null,mus,sfx,lp,nb,scene='menu',cur=null,B={};const on={m:'auto',s:true},RACE=['rock','dnb','night','orc'],LEN={rock:80.96386,dnb:77.24138,menu:58.18182,hq:92.30769,ng:62.60870,quali:76.8,night:96,orc:86.15385,win:64,ps:66.20690,med:64,eu:69.56522,des:69.56522,jp:61.53846,cn:71.64179,sea:56.47059,us:64.86486,lat:70.58824};let pre=null,ge=RACE[Math.floor(Math.random()*4)],rn=ge,fast=false;
  // 賽道的當地曲風；沒列的賽道只播通用曲
  const LOC={},LO={med:'es ma pt it im mc pr',eu:'gb be nl at hu hk',des:'bh sa qa ae az tr',jp:'jp',cn:'cn',sea:'sg my bkk hn',us:'us cota lv nj ca',lat:'mx br'};for(const k in LO)for(const t of LO[k].split(' '))LOC[t]=k;
  // 每場輪換：先播當地曲，播完接通用曲，之後兩邊輪流
  const nextR=st=>{const l=LOC[TRACK.id];if(l&&(st||rn!==l))rn=l;else rn=ge=RACE[(RACE.indexOf(ge)+1+Math.floor(Math.random()*3))%4]},FR=1.0595,rate=()=>fast&&!pre?FR:1,isR=()=>scene==='race'||scene==='sc';
  // 音效和配樂放在 snd/，要用時才載入
  const F={},sndFile=n=>{const f=n.startsWith('fx_')?'fx':n;return(F[f]??=new Promise(ok=>{const s=document.createElement('script');s.src=`snd/${f}.js`;s.onload=()=>ok();s.onerror=()=>{delete F[f];ok()};document.head.append(s)})).then(()=>window.SND?.[n])};
  const load=async n=>{if(B[n])return B[n];const s=await sndFile(n);if(!s)return null;const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return B[n]=await new Promise((ok,no)=>x.decodeAudioData(u.buffer,ok,no))};
  function init(){if(x){if(x.state!=='running'&&!document.hidden)x.resume();return}
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;x=new C();x.resume();
    const cp=x.createDynamicsCompressor();cp.threshold.value=-10;cp.ratio.value=3;cp.connect(x.destination);
    lp=x.createBiquadFilter();lp.type='lowpass';lp.frequency.value=20000;lp.Q.value=.5;mus=x.createGain();lp.connect(mus);mus.connect(cp);sfx=x.createGain();sfx.connect(cp);
    nb=x.createBuffer(1,x.sampleRate,x.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    {const s=x.createBufferSource(),f=x.createBiquadFilter(),h=x.createBiquadFilter();rg=x.createGain();rg.gain.value=0;s.buffer=nb;s.loop=true;f.type='lowpass';f.frequency.value=2600;h.type='highpass';h.frequency.value=380;s.connect(f);f.connect(h);h.connect(rg);rg.connect(sfx);s.start()}
    vol();play();sndFile('fx_ok').then(()=>{for(const k in window.SND||{})if(k.startsWith('fx_'))load(k).catch(()=>{})})}
  function vol(){if(!x)return;mus.gain.setTargetAtTime(on.m==='off'?0:.62,x.currentTime,.15);sfx.gain.setTargetAtTime(on.s?.55:0,x.currentTime,.05)}
  async function play(){if(!x||on.m==='off')return;const n=pre||(isR()?on.m==='auto'?rn:on.m:scene);
    lp.frequency.setTargetAtTime(scene==='sc'&&!pre?650:20000,x.currentTime,scene==='sc'?.5:.25);
    if(cur?.n===n)return;const old=cur,me=cur={n};let b=null;try{b=await load(n)}catch{}
    if(!b){if(cur===me)cur=old;return}
    for(const k in B)if(LEN[k]&&k!==n&&k!==cur?.n&&k!==old?.n)delete B[k]; // 只留正在用的曲子，省手機記憶體
    const t=x.currentTime;if(old?.g){old.g.gain.setTargetAtTime(0,t,.35);old.s.stop(t+2.5)}if(cur!==me)return;
    const s=x.createBufferSource(),g=x.createGain();s.buffer=b;s.loop=true;s.loopStart=.15;s.loopEnd=.15+LEN[n];s.playbackRate.value=rate();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+(old?.g?.9:.3));s.connect(g);g.connect(lp);s.start(t,.27);me.s=s;me.g=g;me.t=t}
  function set(s){if(s===scene){if(s==='race'&&on.m==='auto'&&!pre&&!fast&&cur?.t&&x.currentTime-cur.t>LEN[cur.n]-.6){nextR();cur.t=0;play()}return}if((s==='race'||s==='sc')&&!isR())nextR(1);scene=s;if(!isR())fast=false;play()}
  // 最後幾圈：先來一段上升音，音樂再加快並升半音
  function last(){if(fast||scene!=='race')return;fast=true;if(!x||on.m==='off'||x.state!=='running')return;const t=x.currentTime,s=x.createBufferSource(),l=x.createBiquadFilter(),g=x.createGain();s.buffer=nb;s.loop=true;l.type='bandpass';l.Q.value=2.5;l.frequency.setValueAtTime(400,t);l.frequency.exponentialRampToValueAtTime(7000,t+1.5);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34,t+1.45);g.gain.linearRampToValueAtTime(0,t+1.6);s.connect(l);l.connect(g);g.connect(mus);s.start(t);s.stop(t+1.7);cur?.s?.playbackRate.setTargetAtTime(FR,t+1.45,.05)}
  const sm=(n,v,rt=1)=>()=>{const b=B['fx_'+n];if(!x||!on.s||x.state!=='running'||!b)return;const s=x.createBufferSource(),g=x.createGain();g.gain.value=v;s.buffer=b;s.playbackRate.value=rt;s.connect(g);g.connect(sfx);s.start()};
  const puff=(t,d,f,p)=>{const s=x.createBufferSource(),l=x.createBiquadFilter(),g=x.createGain();s.buffer=nb;l.type='bandpass';l.frequency.value=f;l.Q.value=1.4;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+.01);g.gain.setTargetAtTime(0,t+d*.5,d*.2);s.connect(l);l.connect(g);g.connect(sfx);s.start(t,Math.random()*.5);s.stop(t+d*2)};
  const fx={light:sm('light',.8),go:sm('go',.9),radio:sm('radio',.28),good:sm('good',.45),bad:sm('bad',.4),sc:sm('sc',.5),green:sm('green',.5),fan:sm('fan',.7),crowd:sm('crowd',.6),crash:sm('crash',.8),best:sm('best',.5),ok:sm('ok',.75),sel:(k=0)=>sm('sel',.7,1+k*.045)(),
    pit:()=>{if(!x||!on.s||x.state!=='running')return;const t=x.currentTime+.02;puff(t,.22,2300,.22);puff(t+.09,.2,2600,.18);puff(t+.62,.22,2300,.22);puff(t+.7,.2,2700,.18)}};
  document.addEventListener('visibilitychange',()=>{if(x)document.hidden?x.suspend():x.resume()});
  let at=0;for(const k in fx){const f=fx[k];fx[k]=(...v)=>{at=performance.now();return f(...v)}}
  return{RACE,LO,here:()=>LOC[TRACK.id],fin:last,isFast:()=>fast,pre:n=>{pre=n;play()},last:()=>at,rain:v=>{if(rg)rg.gain.setTargetAtTime(v*.1,x.currentTime,.8)},init,set,fx,on,vol:()=>{vol();play()}};
})();
