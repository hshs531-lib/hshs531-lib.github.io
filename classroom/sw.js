/** 版本紀錄 課堂工具台 
 * 版本：20261229_v4
 *
 * ── 近 5 版更新概要 ──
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
 * 20261229_v2（2026-12-29）
 *   ・新增「色彩」：莫蘭迪綠、霧藍、陶土、藕紫、深色、高對比 6 組內建配色，點選立即套用
 *   ・可套用到全部班級，也可只指定目前班級，切換班級時自動變色
 *   ・可新增、修改、刪除自訂配色，最多 12 組，並納入備份與還原
 *   ・文字和底色太接近時不能儲存，可按「自動調整」
 *   ・第一版的名單、分數與備份檔可直接沿用
 * 20261229_v1（2026-12-29）
 *   ・抽籤：可一次抽多人，不重複，跳過今日缺席者，可替抽中者加分
 *   ・分組：依組數或每組人數隨機分組，可複製結果
 *   ・計時：常用時間、自訂分秒、暫停、加 1 分鐘、提示音，切換分頁仍持續
 *   ・加分板：小組與個人計分，可復原、排序、歸零
 *   ・公告：文字自動放大，可全螢幕
 *   ・班級名單：多個班級、產生座號、備份還原、清除全部資料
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
