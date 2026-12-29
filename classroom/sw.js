/** 版本紀錄 課堂工具台 
 * 版本：20261229_v10
 *
 * ── 近 5 版更新概要 ──
 * 20261229_v10（2026-12-29）
 *   ・新增「遊戲」分頁：同一份題庫可切換轉盤、配對、翻牌記憶、迷宮、快答、開箱、對錯判斷、拼字重組 8 種玩法
 *   ・題庫可自行輸入或從試算表貼上，可加干擾選項和解析；最多 30 份，每份 100 題，並納入備份與還原
 *   ・結束時列出需要複習的題目，可只練這幾題
 *   ・遊戲配合佈景主題，可全螢幕顯示
 *   ・班級名單不管貼進哪些欄位，只保留學號和姓名；沒有學號時改用座號，已存在的班級也會自動整理
 * 20261229_v9（2026-12-29）
 *   ・名單同時有學號、性別、姓名時，只保留學號和姓名；已存在的班級與還原的備份會自動整理
 *   ・分數、分組、已抽紀錄不受影響
 *   ・貼上名單時略過「學號、性別、姓名」標題列
 * 20261229_v8（2026-12-29）
 *   ・抽籤可選「不重複」或「可重複」；可重複時不影響已抽紀錄
 *   ・抽籤動畫的格數與抽出人數相同；可選 1 秒或慢速，抽籤中可按「立即結束」
 *   ・加分板直接點卡片就加 1 分，按鈕改為 −1、+2、+5，並顯示加分提示
 *   ・全部按鈕統一可點、滑過、按下、已選、停用五種狀態，並隨佈景主題變化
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
 *
 * ── 更早版本（簡要）──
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
  if(e.request.url.endsWith('.mp3'))e.respondWith(music(e));else if(e.request.mode==='navigate')e.respondWith(page(e));
});
