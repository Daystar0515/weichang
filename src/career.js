// ===== 領隊生涯、領隊圈與宿敵、股權、花錢、青訓學院（純規則，不碰畫面）=====
// S.ca＝這份生涯：{rep 名聲, $ 個人存款（萬）, st 回應風格次數 [挺車手,講實話,打太極,嗆對手], pr 買過的東西, sn 歷季, rec 紀錄, rv 宿敵, bet 賭注, q 等你回應的交手, bw 賭贏次數}
// S.bs＝{車隊:{n 領隊, st 風格, rep, y 上任年}}；S.bf＝沒有工作的領隊；S.br＝{領隊:交情 -100–100}
// S.eqs＝{車隊:{me 你的持股, sh:[{k f 基金|c 車廠, n, nat, pc, y, pt 耐心, c 出價, dm 要求}]}}；S.bl＝{車隊:[蓋好的建築]}
// S.acl＝{車隊:學院等級}；S.ac＝{k:[學員], c:[今年的候選], sy 哪一年找過人, bid 別隊出價}
const BST=[['護短型','🛡️','出事先擋在車手前面'],['直球型','📋','想什麼就說什麼'],['太極型','☯️','沒有人聽懂他剛剛說了什麼'],['火爆型','🔥','有他在的記者會一定客滿']];
const BSTY={托托:[1,88],瓦叔:[2,72],麥老師:[2,70],星星哥:[1,90],老派哥:[0,50],布老大:[3,76],小松哥:[1,62],黑框叔:[2,58],母音哥:[1,66],大老爺:[3,60],撈登:[0,45]};
const NEWB=[['鐵鍋叔',3],['半糖哥',2],['白板哥',1],['老花鏡',0],['大聲公',3],['雨刷哥',2],['計算機',1],['暖水壺',0],['三分鐘',1],['紅酒叔',2],['拖鞋哥',0],['鬧鐘哥',3],['圓桌叔',2],['算盤哥',1],['羽絨衣',0],['辣油哥',3]];
const REPL=[[0,'圍場新人'],[25,'站穩腳步'],[45,'受人敬重'],[65,'名將'],[85,'傳奇領隊']],repT=v=>REPL.filter(x=>v>=x[0]).at(-1)[1],repN=v=>REPL.find(x=>x[0]>v);
const repAdd=(S,v)=>{const c=S.ca,o=c.rep;c.rep=clamp(o+(v>0?v*Math.min(1,(108-o)/62):v),0,100);return c.rep-o};
const styOf=S=>{const a=S.ca.st,n=a.reduce((x,y)=>x+y,0);return n<4?null:a.indexOf(Math.max(...a))};
const AC0={sm:3,ym:4,dn:4,mg:3,xn:2,fl:3,jx:1,sh:2,wl:3,fy:1,rw:1};
const bossOf=(S,t)=>S.bs&&S.bs[t]?S.bs[t].n:t===S.team?'':BOSS[t];
function caFix(S){let c=0;if(!S.ca){const cr=S.cr;S.ca={rep:clamp(20+(cr?cr.n*5+cr.tt.length*9-cr.f*4:0),12,70),$:0,st:[0,0,0,0],pr:[],sn:[],rec:{},rv:null,bw:0};c=1}
  if(!S.bs){S.bs={};S.bf=[];S.br={};for(const t of TEAM0){const n=BOSS[t.id],x={n,st:BSTY[n][0],rep:BSTY[n][1],y:S.y-2};if(t.id===S.team)S.bf.push(x);else S.bs[t.id]=x}c=1}
  if(!S.eqs){S.eqs={};c=1}if(!S.bl){S.bl={};c=1}if(!S.acl){S.acl={...AC0};c=1}if(!S.ac){S.ac={k:[],c:null,sy:0,bid:null};c=1}if(!S.wall){S.wall=[];S.wu=[];c=1}return c}
// ---- 薪水 ----
const caSal=S=>Math.round((180+S.ca.rep*5.5+t0Of(S.team).money*1.3)/10)*10;
// 交情：結怨算在車隊頭上，其他的跟著人走
const bRel=(S,t)=>{const n=bossOf(S,t);return clamp((S.br&&S.br[n]||0)-(S.ev&&S.ev.g&&S.ev.g[t]||0)*11,-100,100)},relW=v=>v>=45?'交情很好':v>=15?'處得不錯':v>-15?'點頭之交':v>-45?'不太對盤':'水火不容';
const brAdd=(S,n,v)=>{if(n)S.br[n]=clamp((S.br[n]||0)+v,-100,100)};
// 買斷費：交情好便宜一點，交情差貴一點
const relK=(S,t)=>S.bs&&t&&t!==S.team?1-bRel(S,t)*.0014:1;
// ---- 宿敵 ----
const rvT=S=>{const r=S.ca&&S.ca.rv;return r&&S.bs?Object.keys(S.bs).find(t=>S.bs[t].n===r.n):null};
function rvPick(S,T){const me=T.findIndex(x=>x.id===S.team),L=T.filter((x,i)=>x.id!==S.team&&S.bs[x.id]).map(x=>{const d=Math.abs(T.indexOf(x)-me),b=S.bs[x.id];return[x.id,(4-d)*2.2+(S.ev.g[x.id]||0)*3+(b.st===3?1.5:0)-(S.br[b.n]||0)*.03+rnd()*2.5]}).sort((a,b)=>b[1]-a[1]);const t=L[0][0],b=S.bs[t];S.ca.rv={n:b.n,h:35,y:S.y,s:[0,0],a:[0,0],lt:0};return t}
const hotW=h=>h>=75?'火藥味十足':h>=50?'針鋒相對':h>=25?'互相較勁':'快變成朋友了';
// 交手題目：[情境, [[按鈕, 小字, 結果, 效果]...]]。效果 H 火藥味 F 車迷 B 董事會 M 士氣 P 名聲 R 交情
const RVQ=[
 ['{z}在電視上說：「他們今年的車，三分之一是運氣，三分之二也是運氣。」',[['回他：「那剩下的呢？」','讓網路去發揮','有人把這句話做成 T 恤，兩邊的車迷都買了。','H+8 F+4'],['用數據打臉','工程師連夜做圖','圖表很漂亮，不過最紅的是角落那隻工程師畫的貓。','H+4 B+2 P+1'],['笑一笑就好','不接招','記者等了很久，最後只拍到你的背影。','H-6 M+1']]],
 ['停機坪上，{z}的專機剛好擋在你們的前面。空服員說，對方「正在找一雙襪子」。',[['走過去敲門','親自催他','門打開，他只穿了一隻襪子。你們兩個都笑了。','H-10 R+8'],['請塔台幫忙','照規矩來','塔台讓他們先滑到旁邊。你們經過時，窗邊有人拉下遮陽板。','H+7 M+2'],['拍照上傳','寫「耐心等候中」','二十萬人幫他想襪子可能在哪裡。','H+6 F+5']]],
 ['有人看到{z}在你們的車庫門口站了四分鐘，而且還蹲下來。',[['隔天也去蹲他們的','禮尚往來','兩支車隊的攝影師，拍到兩位領隊隔著維修道互蹲。','H+5 F+4'],['在地上貼一張紙','寫「歡迎參觀，門票 10 元」','他真的留下 10 元。技師把硬幣裱了起來。','H-5 M+4'],['向 FIA 反映','該有的界線','FIA 發了一封信提醒大家。信很短，但有用。','H+8 B+2']]],
 ['{z}搶先預訂了你們慶功宴常去的那間餐廳，整間包下來。',[['去隔壁吃麵','反正比較好吃','老闆多送了三盤滷味，照片比對方的紅酒還紅。','H+2 M+5'],['傳訊息問能不能併桌','臉皮厚一點','他回：「帶甜點來。」那天晚上沒有人談賽車。','H-12 R+10'],['記在心裡','下次早點訂','行政祕書把全歐洲的餐廳，都先訂到明年了。','H+6']]],
 ['領隊會議上，{z}對每一件事都投反對票，包括要不要休息十分鐘。',[['也投反對票','看誰先餓','會開到晚上九點。主席說，這是他最後一屆。','H+7 P+1'],['提議換人發言','程序上沒有問題','其他九位領隊同時舉手。','H+3 R-4 P+2'],['遞給他一條巧克力','血糖可能太低','他看了包裝很久，後面三案都投了贊成。','H-9 R+7']]],
 ['{z}對媒體說，你的位子「明年應該會換人坐」。',[['「他很關心我，謝謝。」','不生氣','老闆把這段影片轉給你，只加了一個拇指。','H+3 B+3'],['「我會比他晚走。」','直接下戰帖','這句話當天就登上所有賽車媒體的頭條。','H+12 F+4 P+1'],['交給法務','走程序','對方寄來一張道歉卡，字跡很潦草。','H+4 B+1 R-5']]],
 ['慈善足球賽，你和{z}被排在同一隊，他堅持要踢前鋒。',[['讓他踢','你去守門','他踢進兩球，都是你開大腳傳過去的。','H-10 R+9 F+2'],['你也踢前鋒','誰怕誰','你們在禁區裡搶同一顆球，結果是對方得分。','H+6 F+5'],['當裁判','掌握哨子','你吹了他三次越位，其中一次真的有。','H+8 M+3']]],
 ['{z}的車隊，把一張你在維修牆上打瞌睡的照片放上官網。',[['設成大頭貼','不當一回事','車迷也跟著換，對方的留言區全是你的臉。','H+3 F+7'],['回敬一張他的','你有庫存','他吃熱狗沾到眼鏡的那張，已經等了兩年。','H+9 F+4'],['說那是在冥想','氣勢不能輸','第二天有品牌想找你代言枕頭。','H-2 F+3 P-1']]],
 ['賽後，{z}在通道攔住你：「你們那次進站，是故意擋我們的吧？」',[['「是。」','承認','他愣住，然後點點頭：「好策略。」','H+4 P+2 R+3'],['「規則允許。」','只講這句','裁判室看過錄影，確認一切合法。','H+6 B+2'],['「你想太多了。」','拍拍他的肩','他回車庫以後，看了十七遍重播。','H+8']]],
 ['{z}寄來一箱自家酒莊的紅酒，卡片上寫著：「給第二名。」',[['開來喝','謝謝招待','其實滿好喝的。技師要你問還有沒有。','H-6 M+4 R+4'],['原封不動寄回去','附上今年的積分榜','他把積分榜貼在辦公室門口，說要天天看。','H+9 P+1'],['拿去慈善拍賣','價格出乎意料','卡片也一起拍掉了，而且比酒還貴。','H+3 F+5 P+1']]],
 ['你們兩支車隊的卡車，在同一個加油站相遇。司機說，{z}的人把最後一個停車格占走了。',[['讓司機先休息','安全第一','兩邊的司機後來一起吃早餐，還交換了貼紙。','H-7 M+3'],['在他們的車上貼一張你們的貼紙','不會有人發現','三站之後，它出現在全世界的轉播畫面裡。','H+8 F+5'],['打電話給他','說清楚','他說：「我不知道有這回事。」聽起來是真的。','H-4 R+5']]],
 ['有節目邀請你和{z}一起上，主題叫「誰是比較好的老闆」。',[['答應','帶著員工寫的小卡去','你念到第三張就念不下去，現場都安靜了。他遞給你一張面紙。','H-8 F+6 M+4'],['答應，但要求測謊','節目效果','機器在他說「我從來不生氣」的時候響了。','H+9 F+7'],['婉拒','時間要留給車隊','節目最後變成他一個人跟空椅子對談。','H+2 B+2']]]];
const rvFx=(S,fx)=>{const o=[],c=S.ca,v=c.rv,nm={F:'📣 車迷',B:'🏛️ 董事會',M:'🔧 士氣'};for(const f of fx.split(' ')){const k=f[0],d=+f.slice(1),s=d>0?'+':'−';if(k==='H'&&v){v.h=clamp(v.h+d,0,100);o.push([`🔥 火藥味 ${s}${Math.abs(d)}`,0])}else if(k==='R'&&v){brAdd(S,v.n,d);o.push([`🤝 和${v.n}的交情 ${s}${Math.abs(d)}`,d])}else if(k==='P'){repAdd(S,d);o.push([`🎖️ 名聲 ${s}${Math.abs(d)}`,d])}else if(nm[k]){S.mt[k]=clamp(S.mt[k]+d,0,100);o.push([`${nm[k]} ${s}${Math.abs(d)}`,d])}}return o};
// 賭注：[賭什麼, 輸的人要做什麼, 你輸了的畫面, 你贏了的畫面]
const BETS=[['誰的車隊排名高','輸的人要穿對方的隊服主持一次記者會','你穿著{r}的外套坐下，尺寸居然剛好。','{z}穿著你們的外套，全程沒有笑。'],['誰的車隊排名高','輸的人要在車隊大合照裡戴一頂粉紅色的帽子','帽子有毛球。照片現在掛在對方的大廳。','那張照片被列印了四百份，貼滿你們的工廠。'],['誰的車隊排名高','輸的人要幫對方的技師洗一次輪框','你洗了八個，還被挑剔有一個沒洗乾淨。','{z}捲起袖子洗了八個。他說其實滿紓壓的。'],['誰的車隊排名高','輸的人要用對方車手的安全帽喝香檳','味道很難形容。你們的公關希望你不要形容。','{z}喝完，說裡面有洗髮精的味道。']];
const betFill=(S,t)=>{const v=S.ca.rv,r=rvT(S);return t.replace(/\{z\}/g,v?v.n:'').replace(/\{r\}/g,r?idT(r).name:'對手')};
// ---- 每站正賽後 ---- o＝名次表 [{pos,out,i}]、a＝自己的車、T＝車隊積分榜
function caRound(S,o,a,sum,T,N){caFix(S);const c=S.ca,ex=Math.max(3,(S.exp||6)*2-1),bp=Math.min(...a.map(x=>x.out?23:x.pos)),win=a.some(x=>!x.out&&x.pos===1),pod=a.filter(x=>!x.out&&x.pos<4).length,R0=c.rec;
  repAdd(S,clamp((ex-bp)*.03,-.3,.18)+(win?.45:pod?.16:0));c.$+=Math.round(caSal(S)/N);
  R0.w=win?(R0.w||0)+1:0;R0.bw=Math.max(R0.bw||0,R0.w);for(const x of a)if(!x.out&&x.grid&&x.grid-x.pos>(R0.up?R0.up[0]:0))R0.up=[x.grid-x.pos,DRIVERS[x.i].name,S.y,S.r];if(sum>(R0.pt?R0.pt[0]:0))R0.pt=[sum,S.y,S.r];
  if(blHas(S,'gym')&&S.r%4===0)S.gd.forEach((n,i)=>{if(seatT(i)===S.team&&S.tr[i]<88)S.tr[i]=clamp(S.tr[i]+1,0,100)});
  // 宿敵
  if(c.rv&&!rvT(S)){S.co.news.push({e:'👋',ok:1,t:`宿敵${c.rv.n}離開了圍場，你突然有點不習慣`});c.rv=null;c.bet=null;c.q=null}
  if(!c.rv&&S.r>=5&&T){const t=rvPick(S,T);S.co.news.push({e:'🔥',ok:0,t:`媒體開始把你和${idT(t).name}的${S.bs[t].n}寫成宿敵`})}
  else if(c.rv){const v=c.rv,t=rvT(S),q=o.filter(x=>DRIVERS[x.i].team===t),rb=Math.min(...q.map(x=>x.out?23:x.pos)),d=bp<rb?0:bp>rb?1:-1;if(d>=0){v.s[d]++;v.a[d]++;v.lt=d?-1:1}v.h=clamp(v.h+(Math.abs(bp-rb)<=2?3:0)+(bp<5&&rb<5?2:0)-1,0,100);
    if(S.r-(c.qr||0)>=(v.h>=60?3:4)&&S.r<N&&rnd()<.62){const L=RVQ.map((_,i)=>i).filter(i=>!(c.qu||[]).includes(i)),i=pick(L.length?L:RVQ.map((_,i)=>i));c.qu=[...(L.length?c.qu||[]:[]),i];c.q={i,y:S.y,r:S.r};c.qr=S.r}else c.q=null;
    if(v.h<=8){brAdd(S,v.n,35);S.co.news.push({e:'🍻',ok:1,t:`你和${v.n}吵著吵著變成了朋友，媒體有點失望`});c.rv=null;c.bet=null;c.q=null}}
  acRound(S,N)}
function rvDo(S,j){const c=S.ca,q=c.q,o=RVQ[q.i][1][j];q.o=j;q.out=rvFx(S,o[3]);return q}
// 開季三站內可以下賭注
const betOk=S=>S.ca&&S.ca.rv&&rvT(S)&&S.r<4&&!S.ca.bet&&S.ca.rv.y<S.y;
function betDo(S){const c=S.ca;c.bet={i:Math.floor(rnd()*BETS.length),y:S.y,t:rvT(S),n:c.rv.n};c.rv.h=clamp(c.rv.h+6,0,100)}
// ---- 股權 ----
const eqOf=(S,t=S.team)=>(S.eqs??={})[t]??={me:0,sh:[]},eqOut=S=>eqOf(S).sh.reduce((a,x)=>a+x.pc,0),eqMe=S=>S.eqs&&S.eqs[S.team]?S.eqs[S.team].me:0;
const valOf=(S,t=S.team)=>Math.round((8200+S.w[t].b*105+(11-(S.rkN&&S.rkN[t]||LAST0[t]))*640+(t===S.team?S.mt.F:50)*36)/100)*100;
const EQF=['候鳥資本','灰鯨基金','遠山投資','第七道基金','潮汐資本'],EQC=[['北方汽車','德國'],['晨星車廠','日本'],['橄欖汽車','義大利'],['風帆車業','法國'],['楓葉動力','加拿大'],['高塔汽車','英國']];
const eqNo=S=>S.team==='xn'?'小牛是大牛的一部分，股份不能買賣':'';
const eqCash=(S,k,pc)=>Math.round(valOf(S)*pc/100*(k==='f'?1:.8)/10)*10;
const eqSell=(S,k,pc)=>{const no=eqNo(S)||(eqOut(S)+eqMe(S)+pc>100?'沒有這麼多股份了':eqOut(S)+pc>49?'老闆最多只肯放出 49%':S.eqy===S.y?'今年已經賣過一次':'');if(no)return no;const E=eqOf(S),$=eqCash(S,k,pc),u=E.sh.map(x=>x.n),n=k==='f'?[pick(EQF.filter(n=>!u.includes(n))),'']:pick(EQC.filter(n=>!u.includes(n[0])));E.sh.push({k,n:n[0],nat:n[1],pc,y:S.y,pt:60,c:$,dm:null});S.eqy=S.y;S.mt.$+=$;S.co.led.eq=(S.co.led.eq||0)+$;eqAsk(S,E.sh.at(-1));return''};
function eqAsk(S,x){const e=S.exp;x.dm=x.k==='f'?{t:'rank',v:e}:rnd()<.5&&e<=8?{t:'pod',v:e<=2?12:e<=4?6:e<=6?2:1}:{t:'nat',v:x.nat}}
const dmTx=d=>!d?'今年沒有要求':d.t==='rank'?`車隊排名前 ${d.v}`:d.t==='pod'?`全季站上 ${d.v} 次頒獎台`:`季末時，隊上要有一位${d.v}籍車手（儲備也算）`;
const dmOk=(S,d,rk,pd)=>!d||(d.t==='rank'?rk<=d.v:d.t==='pod'?pd>=d.v:Object.values(S.pp).some(p=>(p.nt||p.t)===S.team&&p.nat===d.v&&(p.ro||p.nt)));
const eqBack=(S,x)=>Math.round(valOf(S)*x.pc/100*1.15/10)*10;
function eqBuyBack(S,i){const E=eqOf(S),x=E.sh[i],c=eqBack(S,x);if(S.mt.$<c)return false;S.mt.$-=c;S.co.led.eq=(S.co.led.eq||0)-c;E.sh.splice(i,1);return true}
// 自己認股：領隊價六折。超過 24% 要董事會點頭
const eqPc=S=>Math.max(1,Math.round(valOf(S)*.6/100)),eqMeNo=(S,n)=>eqNo(S)||(eqOut(S)+eqMe(S)+n>100?'沒有這麼多股份了':eqMe(S)+n>24&&S.mt.B<55?'超過 24% 要董事會信任 55 以上':S.ca.$<eqPc(S)*n?'個人存款不夠':'');
function eqMeBuy(S,n){if(eqMeNo(S,n))return false;S.ca.$-=eqPc(S)*n;eqOf(S).me+=n;return true}
function eqMeSell(S,n){const E=eqOf(S);n=Math.min(n,E.me);E.me-=n;S.ca.$+=Math.round(eqPc(S)*n*.95);return n}
// ---- 花錢 ---- 車隊的建築只蓋一次；活動每季各一次
const BLD=[['mus','🏛️','車隊博物館',1800,'車迷支持長期比較高'],['shop','🛍️','旗艦周邊店',1200,'每站周邊收入多四成'],['din','🍜','工廠食堂翻新',500,'士氣長期比較高'],['gym','💪','車手體能中心',900,'兩位車手的信任每 4 站 +1']],
 ACTV=[['bon','🧧','全員分紅',600,'士氣 +10'],['day','🎪','車迷開放日',350,'車迷 +7'],['gal','🥂','贊助商晚宴',300,'空著的贊助位置重談，金額多 12%']],
 PRV=[['car','🚗','老爺跑車',120,'名聲 +1'],['sim','🕹️','家用模擬器',90,'兩位車手信任 +2'],['fnd','🎗️','青年賽車基金會',300,'名聲 +3，青訓每年多一位候選'],['cab','🏡','湖邊小屋',380,'每季開始士氣 +3'],['yac','⛵','小遊艇',520,'私下見面比較不會走漏'],['bok','📖','出版自傳',60,'名聲 45 以上，賣得好會賺錢']];
const blHas=(S,k)=>!!(S.bl&&S.bl[S.team]&&S.bl[S.team].includes(k)),prHas=(S,k)=>!!(S.ca&&S.ca.pr.includes(k)),fanB=S=>50+(blHas(S,'mus')?7:0),morB=S=>55+(blHas(S,'din')?6:0);
const actNo=(S,k,c)=>S.mt.$<c?'資金不足':(S.act&&S.act.y===S.y&&S.act.l.includes(k))?'今年辦過了':k==='gal'&&!(S.co.of||[]).some(Boolean)?'沒有空著的位置':'';
function bldDo(S,k){const x=BLD.find(b=>b[0]===k);if(blHas(S,k)||S.mt.$<x[3])return false;S.mt.$-=x[3];S.co.led.fun=(S.co.led.fun||0)-x[3];(S.bl[S.team]??=[]).push(k);return true}
function actDo(S,k){const x=ACTV.find(b=>b[0]===k);if(actNo(S,k,x[3]))return false;S.mt.$-=x[3];S.co.led.fun=(S.co.led.fun||0)-x[3];if(!S.act||S.act.y!==S.y)S.act={y:S.y,l:[]};S.act.l.push(k);if(k==='bon')S.mt.M=clamp(S.mt.M+10,0,100);if(k==='day')S.mt.F=clamp(S.mt.F+7,0,100);if(k==='gal'){offers(S);for(const L of S.co.of)if(L)for(const o of L){o.amt=Math.round(o.amt*1.12/10)*10;if(o.bn)o.bn=Math.round(o.bn*1.12/10)*10}}return true}
const prNo=(S,x)=>x[0]==='bok'?S.ca.rep<45?'名聲要 45 以上':S.ca.bk&&S.y-S.ca.bk<4?'下一本至少隔四年':S.ca.$<x[3]?'個人存款不夠':'':prHas(S,x[0])?'已經有了':S.ca.$<x[3]?'個人存款不夠':'';
function prDo(S,k){const x=PRV.find(b=>b[0]===k),c=S.ca;if(prNo(S,x))return'';c.$-=x[3];if(k==='bok'){c.bk=S.y;const v=Math.round((30+rnd()*c.rep*5.2)/10)*10;c.$+=v;repAdd(S,1.5);return`新書上市，賺回 ${v} 萬${v>x[3]*3?'。連續兩週排行榜第一，封面照片被改成各種迷因。':v>x[3]?'。書評說「第七章很好笑」，但第七章在寫預算。':'。大部分是你媽媽和車隊員工買的。'}`}c.pr.push(k);if(k==='car')repAdd(S,1);if(k==='fnd')repAdd(S,3);if(k==='sim')S.gd.forEach((n,i)=>{if(seatT(i)===S.team)S.tr[i]=clamp(S.tr[i]+2,0,100)});return{car:'它不太會動，但每個來拜訪的人都要先摸一下。',sim:'車手來你家吃飯，結果沒有人離開那張椅子。',fnd:'第一批孩子收到卡丁車手套，有人戴著睡覺。',cab:'沒有訊號，也沒有積分榜。你睡了十一個小時。',yac:'很小，但開到外海就沒有人聽得到你們說話。'}[k]}
// ---- 青訓學院 ----
const ACN='彈珠、風箏、薄荷、便當、雪球、拉麵、口哨、貝殼、螺絲、檸檬、地瓜、小虎、烏龍、可可、海苔、滑板、核桃、泡芙、橘子、阿福、小辣椒、木馬、跳跳、毛線、芒果、小鼓、阿飛、鳳梨、河馬、燈泡、圓規、米糕、阿丹、小傑、溜溜球、豆花、蜂蜜、麻糬、斑馬、竹蜻蜓、小鼓手、餅乾、鯨魚、湯圓'.split('、');
const ACS=['初級方程式','中級方程式','高級方程式'],ACC=[60,110,190],ACA=[55,64.5,73],ACF=[['q','⏱️','單圈'],['r','🏁','正賽'],['df','⚔️','攻防'],['wet','🌧️','雨戰']],ACU=[0,600,1200,2200];
const acLv=S=>S.acl?S.acl[S.team]:0,acMax=S=>acLv(S),acFee=S=>S.ac?S.ac.k.reduce((a,k)=>a+ACC[k.s],0):0;
const starK=v=>clamp(Math.round((v-68)/5.5),1,5);
function acKid(S,used){const l=acLv(S),pot=clamp(66+l*2.2+Math.abs(gauss())*9+rnd()*6,64,98),n=pick(ACN.filter(n=>!S.pp[n]&&!used.has(n)))||'學員'+Math.floor(rnd()*999);used.add(n);const o=k=>Math.round(gauss()*2.4);return{n,nat:pick(NATS),age:15+Math.floor(rnd()*3),pot:Math.round(pot),e:Math.round(gauss()*(9-l*1.7)),v:Math.round((48+rnd()*7+(pot-75)*.18)*10)/10,o:{q:o(),r:o(),ty:o(),df:o(),wet:o(),st:o()},s:0,fo:'r',l:[]}}
function acScout(S){const A=S.ac,u=new Set(A.k.map(k=>k.n));A.sy=S.y;A.c=Array.from({length:3+(prHas(S,'fnd')?1:0)},()=>acKid(S,u))}
const acFeeS=k=>Math.round((25+(k.pot+k.e-64)*2.4)/5)*5;
function acSign(S,i){const A=S.ac,k=A.c[i],c=acFeeS(k);if(A.k.length>=acMax(S)||S.mt.$<c)return false;S.mt.$-=c;S.co.led.ac=(S.co.led.ac||0)-c;k.y=S.y;A.k.push(k);A.c.splice(i,1);return true}
function acUp(S){const l=acLv(S);if(l>=4||S.mt.$<ACU[l]||S.acu)return false;S.mt.$-=ACU[l];S.co.led.ac=(S.co.led.ac||0)-ACU[l];S.acu=1;return true}
const acRdy=k=>k.v>=73&&k.age>=17||k.s===2&&k.rk<=3;
// 季中：扣訓練費、偶爾有消息、別隊來挖人
function acRound(S,N){const A=S.ac;if(!A)return;const f=acFee(S);if(f){const v=Math.round(f/N);S.mt.$-=v;S.co.led.ac=(S.co.led.ac||0)-v}if(A.bid&&A.bid.r<S.r)A.bid=null;
  for(const k of A.k)k.v+=(k.pot-k.v)*(.19+.022*acLv(S)+(S.adv&&S.adv.job==='yt'?.035:0))/N*(.5+rnd());
  if((S.r===8||S.r===16)&&A.k.length){const k=pick(A.k),d=k.v-ACA[k.s];S.co.news.push({e:'🌱',ok:d>-3,t:d>5?`學員${k.n}在${ACS[k.s]}連贏兩場，有人開始打聽他的合約`:d>-1?`學員${k.n}在${ACS[k.s]}穩定得分，教練給他一張笑臉貼紙`:`學員${k.n}在${ACS[k.s]}還在適應，上一站撞壞了前翼`})}
  if(!A.bid&&S.r>3&&S.r<N&&rnd()<.05){const k=A.k.filter(k=>k.v>62&&k.pot>=80).sort((a,b)=>b.v-a.v)[0];if(k){const t=pick(TEAM0.filter(t=>t.id!==S.team&&AC0[t.id]>=3)).id;A.bid={n:k.n,t,r:S.r+1,$:Math.round((300+(k.pot-78)*45+(k.v-60)*22)/50)*50};S.co.news.push({e:'📞',ok:0,t:`${idT(t).name}想用 ${A.bid.$} 萬帶走學員${k.n}，去青訓頁回覆`})}}}
function acBid(S,y){const A=S.ac,b=A.bid;A.bid=null;if(y){A.k=A.k.filter(k=>k.n!==b.n);S.mt.$+=b.$;S.co.led.ac=(S.co.led.ac||0)+b.$;S.mt.F=clamp(S.mt.F-2,0,100)}else{const k=A.k.find(k=>k.n===b.n);if(k){k.ly=1;k.v+=.6}}return b}
// 升上儲備：變成正式的車手資料
function acProm(S,n){const A=S.ac,i=A.k.findIndex(k=>k.n===n),k=A.k[i];if(!k||!acRdy(k)||S.pp[n])return null;const p={n,t:S.team,nat:k.nat,age:k.age,era:0,trait:'',wish:S.team==='xn'?'dn':S.team,ro:'r',y:S.y+2,ag:Math.floor(rnd()*6),care:pick(['role','win','home']),ac:S.team,pot:k.pot,t0:80,fan:36};for(const a of['q','r','ty','df','wet','st'])p[a]=Math.round(clamp(k.v+k.o[a]+(a===k.fo?3:0)+(a==='st'?-1:1),58,90));p.sal=mkSal(p);S.pp[n]=p;A.k.splice(i,1);return p}
// ---- 季末（還在舊球季）---- 只算一次。r＝車隊名次、W＝我的車手拿到年度冠軍
function caEnd(S,r,T,W,pd,w){caFix(S);const c=S.ca,O=[],d=S.exp-r,rep0=c.rep,E=eqOf(S);let bns=(d>0?d*45:0)+(r===1?420:0)+(W?160:0);
  repAdd(S,clamp(d*2.1,-8,9)+(r===1?7:0)+(W?3:0)+.8);
  // 賭注
  if(c.bet&&c.bet.y===S.y&&c.rv){const b=c.bet,rr=T.findIndex(x=>x.id===b.t)+1,ok=r<rr,B=BETS[b.i];if(ok)c.bw++;S.mt.F=clamp(S.mt.F+(ok?5:3),0,100);O.push({e:'🎲',ok,t:`你和${b.n}的賭注${ok?'贏了':'輸了'}。${betFill(S,B[ok?3:2])}`})}c.bet=null;c.q=null;
  if(c.rv){const v=c.rv,rr=T.findIndex(x=>x.id===rvT(S))+1;c.sw=r<rr&&v.s[0]>v.s[1];c.rs={n:v.n,s:v.s};if(c.sw)repAdd(S,2)}
  // 股東
  if(E.sh.length){const keep=[];for(const x of E.sh){const ok=dmOk(S,x.dm,r,pd);x.pt=clamp(x.pt+(ok?12:-20),0,100);if(x.k==='f'){const v=Math.round(x.c*.05/10)*10;S.mt.$-=v;O.push({e:'🏦',ok:1,t:`付給${x.n}今年的分紅 ${v} 萬`})}O.push({e:x.k==='f'?'📈':'🚙',ok,t:`${x.n}${ok?'很滿意':'不滿意'}：${dmTx(x.dm)}`});
    if(x.pt<20){if(x.k==='f'){const v=Math.round(x.c*.9/20)*10;S.mt.$-=v;(S.debt??=[]).push({t:`買回${x.n}的股份`,a:v,l:1,y:S.y+1});S.mt.B=clamp(S.mt.B-6,0,100);O.push({e:'💥',ok:0,t:`${x.n}撤資，車隊得分兩年買回 ${x.pc}% 股份，每年 ${v} 萬`});continue}const n=pick(EQF.filter(n=>!E.sh.some(z=>z.n===n)));O.push({e:'🔁',ok:0,t:`${x.n}把 ${x.pc}% 股份轉賣給${n}`});Object.assign(x,{k:'f',n,nat:'',pt:55})}keep.push(x)}E.sh=keep;if(eqOut(S)>=30&&d<0)S.mt.B=clamp(S.mt.B-5,0,100)}
  if(E.me){const v=Math.round(E.me*valOf(S)*.0004*(r<=S.exp?1.3:.7));bns+=v}
  c.$+=bns;c.sn.unshift({y:S.y,t:S.team,r,p:T.find(x=>x.id===S.team).p,w,pd,d:W?1:0,e:S.exp,rep:Math.round(c.rep)});c.sn=c.sn.slice(0,60);
  const R0=c.rec;if(w>(R0.sw?R0.sw[0]:0))R0.sw=[w,S.y];if(!R0.br||r<R0.br[0])R0.br=[r,S.y,S.team];
  return{O,bns,rep:c.rep-rep0}}
// ---- 別隊的邀約 ----
const repNeed=(S,t,rk)=>rk<=2?70:rk<=4?57:rk<=6?42:rk<=8?30:16;
const OFX=[['bud','簽約金','上任時多帶一筆錢'],['tim','多一點時間','第一年的目標放寬一名'],['bld','改建計畫','上任就把最弱的設施升一級']];
function caOffers(S,rk){const c=S.ca,L=[],me=rk[S.team];for(const t of TEAM0){if(t.id===S.team)continue;const k=rk[t.id],b=S.bs[t.id],own=S.eqs[t.id]&&S.eqs[t.id].me>=51;if(own){L.push({t:t.id,k,own:1,x:'bud',$:0,w:9});continue}const nd=repNeed(S,t.id,k);if(c.rep<nd-6)continue;
    const bad=clamp((k-LAST0[t.id])*.09,0,.35),p=.07+(c.rep-nd)*.009+bad+(k<me?.05:-.03)+(S.team==='xn'&&t.id==='dn'&&me<=5?.12:0);if(rnd()>=p)continue;const x=pick(OFX)[0];L.push({t:t.id,k,x,$:x==='bud'?Math.round((500+c.rep*11+t0Of(t.id).money*4)/50)*50:0,w:me-k+rnd()*2,why:bad>.12&&b?`老闆對${b.n}失去耐心了。`:S.team==='xn'&&t.id==='dn'?'你在小牛做的事，他們每天都看在眼裡。':k<me?'他們想要你把這幾年的方法帶過去。':'他們說，這裡沒有人會在你背後打分數。'})}
  return L.sort((a,b)=>b.w-a.w).slice(0,3).sort((a,b)=>a.k-b.k)}
const ofExp=(o,rk)=>clamp(rk[o.t]+(o.x==='tim'?1:0),1,11);
// 拿邀約跟老闆談條件
const NEG=[['bud','💰 明年多給一筆預算','成功的話，明年多 900 萬'],['tim','🎯 放寬明年的目標','成功的話，老闆期望低一名'],['pay','🧾 加薪','成功的話，個人多拿 250 萬']];
const negP=(S,k,n)=>clamp(.34+(S.ca.rep-40)*.008+(S.mt.B-50)*.007+(n-1)*.08-(k==='bud'?.08:0),.05,.92);
function negDo(S,k,n){const ok=rnd()<negP(S,k,n);S.neg=ok?k:'x';if(!ok)S.mt.B=clamp(S.mt.B-6,20,100);else if(k==='pay')S.ca.$+=250;return ok}
// ---- 換到新球季 ---- mv＝{team 換隊, vol 主動跳槽, of 邀約, cf 帶走的人}
function caYear(S,old,rk,mv){caFix(old);const nw=[],me=S.team,left=!!mv.team;for(const k of['ca','bs','bf','br','eqs','bl','acl','ac','wall','wu','dg','dgl'])S[k]=old[k];if(left&&old.co)S.co.auto=old.co.auto;const c=S.ca;
  // 其他車隊換領隊
  const hire=(t,ban)=>{const P=[...S.bf.filter(b=>b.n!==ban).map(b=>[b,b.rep+rnd()*30]),...NEWB.filter(n=>![...Object.values(S.bs),...S.bf].some(b=>b.n===n[0])).map(n=>[{n:n[0],st:n[1],rep:22+Math.round(rnd()*20)},34+rnd()*26])].sort((a,b)=>b[1]-a[1])[0][0];S.bf=S.bf.filter(b=>b.n!==P.n);S.bs[t]={n:P.n,st:P.st,rep:P.rep,y:S.y};return P.n};
  if(left){const b=S.bs[me];delete S.bs[me];if(b)S.bf.push({n:b.n,st:b.st,rep:b.rep});nw.push({e:'👔',ok:1,t:`${idT(old.team).name}找來${hire(old.team,b&&b.n)}接你的位子`})}
  for(const t of TEAM0){const b=S.bs[t.id];if(!b||t.id===old.team)continue;const e=(LAST0[t.id]+(old.co&&old.ps&&old.ps.o?old.ps.o.indexOf(t.id)+1:LAST0[t.id]))/2,d=rk[t.id]-e;b.rep=clamp(b.rep-d*2+(rk[t.id]===1?4:0),10,99);if(S.y-b.y<2||rnd()>=clamp(d*.09-.08,0,.42))continue;const n0=b.n;S.bf.push({n:b.n,st:b.st,rep:b.rep});const n=hire(t.id,n0);nw.push({e:'👔',ok:1,t:`${idT(t.id).name}換領隊，${n}接替${n0}`})}
  S.bf=S.bf.slice(-6);
  if(c.rv){const z=c.rv.s,n=z[0]+z[1];if(n>9&&Math.min(...z)/n<.24){nw.push({e:'💤',ok:1,t:`你和${c.rv.n}今年實力差太多，媒體決定換一個人來寫`});brAdd(S,c.rv.n,8);c.rv=null}}if(c.rv){c.rv.s=[0,0];c.rv.h=clamp(c.rv.h*.8+8,0,100);if(rvT(S)===undefined||!rvT(S)){if(left&&c.rv.n===(old.bs&&old.bs[me]||{}).n)c.rv=null}}c.qr=0;c.q=null;
  if(left){S.ac={k:[],c:null,sy:0,bid:null};S.acu=0;const o=mv.of;if(o){if(o.$)S.mt.$+=o.$;S.exp=ofExp(o,rk);if(o.x==='bld'){const f=S.w[me].f,i=f.indexOf(Math.min(...f));if(f[i]<5){f[i]++;nw.push({e:FAC[i][1],ok:1,t:`新老闆說到做到，${FAC[i][0]}升到 ${f[i]} 級`})}}}
    if(mv.cf&&S.sf[old.team][mv.cf]){const a=S.sf[old.team][mv.cf],b=S.sf[me][mv.cf];S.sf[me][mv.cf]={...a,t:me,y:Math.max(a.y,S.y+1)};S.sf[old.team][mv.cf]={...b,t:old.team,y:Math.max(b.y,S.y)};nw.push({e:'🧳',ok:1,t:`${jobOf(S,mv.cf)}${a.n}跟著你一起來了`})}
    if(mv.vol)brAdd(S,bossOf(S,old.team),-10)}
  else{if(old.neg==='bud'){S.mt.$+=900;nw.push({e:'💰',ok:1,t:'老闆照約定多給了 900 萬'})}if(old.neg==='tim')S.exp=Math.min(11,S.exp+1);
    const E=eqOf(S);for(const x of E.sh){if(x.k==='c'){const v=x.pc*.045,w=S.w[me];w.a=clamp(w.a+v,40,98);w.c=clamp(w.c+v,40,98);const q=S.ec&&S.ec[me];if(q&&!q.own)q.loy=clamp(q.loy+6,0,100);nw.push({e:'🚙',ok:1,t:`${x.n}的技術合作讓新車更快了一點`})}eqAsk(S,x)}if(E.sh.some(x=>x.k==='f'&&x.pc>=20))S.exp=Math.max(1,S.exp-1),E.sh.forEach(x=>x.dm&&x.dm.t==='rank'&&(x.dm.v=S.exp));
    // 青訓：成績、升級、離開
    if(old.acu){S.acl[me]=Math.min(4,S.acl[me]+1);nw.push({e:'🌱',ok:1,t:`青訓學院擴建完工，可以收 ${S.acl[me]} 位學員`})}
    const A=S.ac,K=[];A.c=null;A.bid=null;for(const k of A.k){k.rk=clamp(Math.round(10-(k.v-ACA[k.s])*1.05+gauss()*3),1,20);k.l.unshift([old.y,k.s,k.rk]);k.l=k.l.slice(0,5);k.age++;let up=0;if(k.s<2&&(k.rk<=4||k.v>=ACA[k.s+1]-2)){k.s++;up=1}if(k.age>=23||k.age>=20&&k.s===0){nw.push({e:'👋',ok:0,t:`學員${k.n}年紀到了，離開青訓學院`});continue}K.push(k);if(k.rk<=3||up)nw.push({e:'🌱',ok:1,t:`學員${k.n}拿下${ACS[k.l[0][1]]}第 ${k.rk}${up?`，升上${ACS[k.s]}`:''}`})}A.k=K}
  if(prHas(S,'cab'))S.mt.M=clamp(S.mt.M+3,0,100);
  return nw}
