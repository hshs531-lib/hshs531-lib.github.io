/** 版本紀錄 課堂工具台 
 * 版本：20261230_v1
 *
 * ── 近 5 版更新概要 ──
 * 20261230_v1（2026-12-30）
 *   ・「遊戲」分頁新增「製作測驗」：用現有題庫產生連結給學生自主練習，有計分、連對加分、限時、錯題解析，可以只練錯題
 *   ・測驗不用登入，也不傳送學生答案；製作時提醒老師看不到全班成績、不適合正式考試，學生開始前和看成果時也會提醒
 *   ・新增學生代碼入口頁 join，輸入 6 位數代碼就進入課堂互動
 *   ・「班級名單」新增「存到我的雲端硬碟」步驟說明
 *   ・修正離線功能：只保存工具台本身，不會被同資料夾的其他網頁蓋掉
 *   ・「互動」按鈕等學生 iPad 測試通過後才顯示
 * 20261229_v13（2026-12-29）
 *   ・「背景音樂」按鈕點一下就播放並顯示主題名稱，再點換下一個主題，不再跳出視窗
 *   ・旁邊新增播放／暫停、下一首、音量小、音量大與小視窗按鈕；原本的視窗改由「音樂設定」開啟
 *   ・快捷鍵 M 播放或暫停、N 下一首、− 和 ＋ 調音量，第一次播放時會提示；輸入文字時不觸發
 *   ・可設定計時開始時自動播放、暫停計時就暫停、時間到淡出停止，預設關閉
 *   ・換主題或換曲時先淡出再淡入
 *   ・音樂小視窗可移到老師的螢幕，適合延伸畫面
 * 20261229_v12（2026-12-29）
 *   ・「遊戲」分頁新增「範例題庫」：20 份、共 200 題，每題都有解析
 *   ・英文翻譯國中、高中各一份；國文、數學、自然、歷史、地理、公民各有國中、高中一份
 *   ・題型示範 6 份：名詞配對、選擇題、是非題、填空題、句子重組、開放問答
 *   ・每份標示適合的玩法，可先預覽，加入後可自由修改；玩法不適合時自動切換
 *   ・現有題庫不受影響，題庫已滿 30 份時會說明
 * 20261229_v11（2026-12-29）
 *   ・名單或題庫改過，超過 7 天沒有備份時，頁首出現「下載備份」；備份後自動消失
 *   ・儲存名單時請瀏覽器長期保存資料；「班級名單」視窗顯示上次備份日期與瀏覽器是否同意
 *   ・預留「互動」按鈕，互動系統正式啟用前不顯示
 *   ・既有名單、分數與題庫不受影響
 * 20261229_v10（2026-12-29）
 *   ・新增「遊戲」分頁：同一份題庫可切換轉盤、配對、翻牌記憶、迷宮、快答、開箱、對錯判斷、拼字重組 8 種玩法
 *   ・題庫可自行輸入或從試算表貼上，可加干擾選項和解析；最多 30 份，每份 100 題，並納入備份與還原
 *   ・結束時列出需要複習的題目，可只練這幾題
 *   ・遊戲配合佈景主題，可全螢幕顯示
 *   ・班級名單不管貼進哪些欄位，只保留學號和姓名；沒有學號時改用座號，已存在的班級也會自動整理
 *
 * ── 更早版本（簡要）──
 * 20261229_v9　名單移除性別
 * 20261229_v8　抽籤與加分操作、按鈕動態
 * 20261229_v7　整頁佈景主題
 * 20261229_v6　分組主題與布景
 * 20261229_v5　更換一首專注安靜音樂
 * 20261229_v4　背景音樂增加為每種氣氛 5 首
 * 20261229_v3　新增背景音樂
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
  if(e.request.url.endsWith('.mp3'))e.respondWith(music(e));else if(e.request.mode==='navigate'&&/^(index\.html)?$/.test(new URL(e.request.url).pathname.slice(new URL(self.registration.scope).pathname.length)))e.respondWith(page(e)); // 只處理工具台本身，測驗頁和代碼頁不經過這裡
});
