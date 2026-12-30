// ===== 聲音：原創配樂，以 MuseScore MS Basic 樂器庫（MIT）演奏後錄成 =====
const AU=(()=>{
  let rg=null,x=null,mus,sfx,lp,nb,scene='menu',cur=null,B={};const on={m:'rock',s:true},LEN={rock:80.96386,dnb:77.24138,menu:58.18182};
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
  async function play(){if(!x||on.m==='off')return;const n=scene==='menu'||scene==='end'?'menu':on.m;
    lp.frequency.setTargetAtTime(scene==='sc'?650:20000,x.currentTime,scene==='sc'?.5:.25);
    if(cur?.n===n)return;const old=cur,me=cur={n};let b=null;try{b=await load(n)}catch{}
    if(!b){if(cur===me)cur=old;return}
    const t=x.currentTime;if(old?.g){old.g.gain.setTargetAtTime(0,t,.35);old.s.stop(t+2.5)}if(cur!==me)return;
    const s=x.createBufferSource(),g=x.createGain();s.buffer=b;s.loop=true;s.loopStart=.15;s.loopEnd=.15+LEN[n];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+(old?.g?.9:.3));s.connect(g);g.connect(lp);s.start(t,.27);me.s=s;me.g=g}
  function set(s){if(s===scene)return;scene=s;play()}
  const sm=(n,v,rt=1)=>()=>{const b=B['fx_'+n];if(!x||!on.s||x.state!=='running'||!b)return;const s=x.createBufferSource(),g=x.createGain();g.gain.value=v;s.buffer=b;s.playbackRate.value=rt;s.connect(g);g.connect(sfx);s.start()};
  const puff=(t,d,f,p)=>{const s=x.createBufferSource(),l=x.createBiquadFilter(),g=x.createGain();s.buffer=nb;l.type='bandpass';l.frequency.value=f;l.Q.value=1.4;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+.01);g.gain.setTargetAtTime(0,t+d*.5,d*.2);s.connect(l);l.connect(g);g.connect(sfx);s.start(t,Math.random()*.5);s.stop(t+d*2)};
  const fx={light:sm('light',.8),go:sm('go',.9),radio:sm('radio',.28),good:sm('good',.45),bad:sm('bad',.4),sc:sm('sc',.5),green:sm('green',.5),fan:sm('fan',.7),crowd:sm('crowd',.6),crash:sm('crash',.8),best:sm('best',.5),ok:sm('ok',.75),sel:(k=0)=>sm('sel',.7,1+k*.045)(),
    pit:()=>{if(!x||!on.s||x.state!=='running')return;const t=x.currentTime+.02;puff(t,.22,2300,.22);puff(t+.09,.2,2600,.18);puff(t+.62,.22,2300,.22);puff(t+.7,.2,2700,.18)}};
  document.addEventListener('visibilitychange',()=>{if(x)document.hidden?x.suspend():x.resume()});
  let at=0;for(const k in fx){const f=fx[k];fx[k]=(...v)=>{at=performance.now();return f(...v)}}
  return{last:()=>at,rain:v=>{if(rg)rg.gain.setTargetAtTime(v*.1,x.currentTime,.8)},init,set,fx,on,vol:()=>{vol();play()}};
})();
