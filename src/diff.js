// ===== 難度（規則）===== S.df＝'e' 輕鬆、'h' 硬派，沒有就是標準。只動經營和資訊，不動比賽裡的車速
// m 可動用預算、b 老闆扣信任的倍率、r 對手整季多進步的秒數（負的是少進步）、s 策略組誤差倍率
const DIFF={e:{n:'輕鬆',i:'🌤️',m:1.2,b:.6,r:-.09,s:.6,t:'預算多 20%，老闆有耐心，對手進步較慢'},n:{n:'標準',i:'🏁',m:1,b:1,r:0,s:1,t:'照原本的數值，第一次玩建議選這個'},h:{n:'硬派',i:'🔥',m:.8,b:1.35,r:.09,s:1.45,t:'預算少 20%，老闆沒耐心，對手進步更快'}};
const dfOf=S=>DIFF[S&&S.df]||DIFF.n;
// 董事會信任的變化：扣分乘上倍率，加分不變
const dfB=(S,v)=>v<0?v*dfOf(S).b:v;
// 對手的季中進步：D 是這一站的車速修正，x 是賽季進度 0–1
function dfDev(S,D,x){const r=dfOf(S).r;if(D&&r)for(const t of TEAM0)if(t.id!==S.team&&t.id in D)D[t.id]-=r*x;return D}
