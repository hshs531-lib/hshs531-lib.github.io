/** 版本紀錄 課堂工具台 
 * 版本：20261229_v7
 *
 * ── 近 5 版更新概要 ──
 * 20261229_v7（2026-12-29）
 *   ・「色彩」改為「佈景主題」：11 組主題套用到整個工具台，包含頁首、背景、抽籤、計時、加分板、公告與視窗
 *   ・原有 6 組配色保留在「素色」，自訂配色在「我的配色」；預設仍是莫蘭迪綠
 *   ・分組自動跟隨佈景，可另外指定或改回跟隨
 *   ・背景音樂依佈景預選氣氛，不自動播放，可關閉
 *   ・修正變裝角色放大題目時文字看不清楚
 * 20261229_v6（2026-12-29）
 *   ・分組新增 11 組主題布景：密室解謎、RPG 冒險、未來職業、戶外挑戰、科技與未來、自我認同與成長、社會觀察與思辨、Y2K 復古、變裝角色、霓虹螢光、桌遊電玩
 *   ・每組主題有 12 個組名、專屬圖示與布景；更換主題不影響成員和分數，並同步到加分板與複製結果
 *   ・創作思辨三個主題各附 12 題討論題目，可放大、換題、修改或關閉
 *   ・可自訂組名、題目與布景；分組結果可全螢幕顯示
 *   ・確認視窗連續開啟時不再誤關
 * 20261229_v5（2026-12-29）
 *   ・專注安靜的 Study and Relax 換成 Snow Drift（HoliznaCC0，CC0，純演奏 Lo-fi），較適合 12 到 18 歲學生
 *   ・來源與授權清單同步更新，加入 Free Music Archive 發行頁
 * 20261229_v4（2026-12-29）
 *   ・背景音樂由每種氣氛 3 首增加為 5 首，共 25 首，全部為 CC0
 *   ・新增：Painting Room、Infinite Peace、Shining Stars、Isolation Waltz、City Sunshine、And Just Like That、Busybody、Jungle Mission、From Page to Practice、Inventing Flight
 *   ・來源與授權清單同步更新
 * 20261229_v3（2026-12-29）
 *   ・新增「背景音樂」：專注安靜、溫柔沉澱、輕快活潑、動腦競賽、鼓舞慶祝 5 種氣氛，各 3 首 CC0 音樂
 *   ・可播放、暫停、下一首、整組或單曲循環、調音量，切換分頁不中斷，頁首可直接暫停
 *   ・計時最後 2 秒音樂淡出，時間到先停音樂再響提示音，可關閉
 *   ・保留每首的作者、來源與授權；音樂隨工具台存放，不連到外部音樂網站
 *   ・網站版可下載全部音樂供斷網使用；檔案遺失時提示並改播下一首
 *
 * ── 更早版本（簡要）──
 * 20261229_v2　新增版面色彩的選擇與管理
 * 20261229_v1　初版：抽籤、分組、計時、加分板、公告
 */
// 讓工具台與下載過的背景音樂在斷網時仍可使用。只處理本資料夾的檔案。
const MUSIC='classroom-kit-music',PAGE='classroom-kit-page';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(PAGE).then(c=>c.add('./')).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function music(e){
  const url=e.request.url,c=await caches.open(MUSIC),hit=await c.match(url),range=/^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range')||'');
  if(!hit){e.waitUntil(fetch(url).then(r=>r.status===200?c.put(url,r):0).catch(()=>{}));return fetch(e.request)}
  if(!range)return hit;
  const b=await hit.blob(),s=+range[1],n=range[2]?Math.min(+range[2],b.size-1):b.size-1;
  if(s>n)return new Response('',{status:416,headers:{'Content-Range':'bytes */'+b.size}});
  return new Response(b.slice(s,n+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':'bytes '+s+'-'+n+'/'+b.size,'Content-Length':n-s+1}});
}
async function page(e){
  const c=await caches.open(PAGE);
  try{const r=await fetch(e.request);if(r.status===200)e.waitUntil(c.put('./',r.clone()));return r}catch(x){return await c.match('./')||Response.error()}
}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  if(e.request.url.endsWith('.mp3'))e.respondWith(music(e));else if(e.request.mode==='navigate')e.respondWith(page(e));
});
