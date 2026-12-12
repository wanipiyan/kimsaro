const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const newsSlots=12;
export function newsItems(d){return d.news??(d.event_title?[{title:d.event_title,text:d.event_text,image:d.event_photo||'',visible:true}]:[]);}
export function renderNews(d){
 const items=newsItems(d).filter(n=>n.visible&&n.title);
 return `<section id="news" aria-labelledby="news-heading"><div class="eyebrow">NEWS / 最新消息</div><h2 id="news-heading">公告與活動</h2>${items.length?`${items.length>1?'<p class="note">左右滑動，看看更多活動消息。</p>':''}<div class="news-track" tabindex="0" role="region" aria-label="活動列表，可左右滑動">${items.map((n,i)=>`<article class="news-card" aria-label="第 ${i+1} 則，共 ${items.length} 則活動">${n.image?`<img class="news-poster" src="${esc(n.image)}" alt="${esc(n.title)}" loading="lazy" decoding="async">`:''}<div class="news-copy"><h3>${esc(n.title)}</h3><p>${esc(n.text).replace(/\n/g,'<br>')}</p></div></article>`).join('')}</div><div class="news-controls" ${items.length<2?'hidden':''}><button type="button" data-news-step="-1" aria-label="上一則活動">←</button><div class="news-dots">${items.map((n,i)=>`<button type="button" data-news-index="${i}" aria-label="第 ${i+1} 則：${esc(n.title)}" aria-pressed="${i===0}"><span></span></button>`).join('')}</div><button type="button" data-news-step="1" aria-label="下一則活動">→</button><span class="news-count" aria-live="polite">1 / ${items.length}</span></div><script src="/news.js" defer></script>`:'<p class="note">目前暫無最新公告，歡迎隨時回來查看活動消息。</p>'}</section>`;
}
export function newsEditor(d){
 const items=newsItems(d);
 return `<section><h2>最新消息｜公告與活動</h2><p>可同時刊登最多 ${newsSlots} 則活動，客人可左右滑動瀏覽。排序由小到大；取消「顯示」可暫時下架。每張海報最多 2MB，每次上傳合計最多 6MB。</p><input type="hidden" name="news_edit" value="1">${Array.from({length:newsSlots},(_,i)=>{const n=items[i]||{};return `<details ${i<items.length?'open':''}><summary>活動 ${i+1}${n.title?' — '+esc(n.title):'（新增活動）'}</summary><label>活動標題<input name="news_title_${i}" maxlength="2000" value="${esc(n.title)}"></label><label>活動內容<textarea name="news_text_${i}" maxlength="20000">${esc(n.text)}</textarea></label>${n.image?`<img src="${esc(n.image)}" alt="${esc(n.title)}">`:''}<label>上傳／更換海報<input type="file" name="news_photo_${i}" accept="image/jpeg,image/png,image/webp"></label><label><input style="width:auto" type="checkbox" name="news_remove_photo_${i}"> 移除海報（保留文字）</label><label>排序<input type="number" name="news_order_${i}" min="1" max="99" required value="${i+1}"></label><label><input style="width:auto" type="checkbox" name="news_visible_${i}" ${n.visible!==false?'checked':''}> 顯示此活動</label><label><input style="width:auto" type="checkbox" name="news_delete_${i}"> 刪除此活動</label></details>`}).join('')}</section>`;
}
export function readNews(f,d){
 const current=newsItems(d),next=[];
 for(let i=0;i<newsSlots;i++){
  if(f.has('news_delete_'+i))continue;
  const title=f.get('news_title_'+i),text=f.get('news_text_'+i),raw=f.get('news_order_'+i),order=Number(raw),upload=f.get('news_photo_'+i);
  if(typeof title!=='string'||typeof text!=='string'||title.length>2000||text.length>20000)throw Error('活動文字格式錯誤');
  const image=f.has('news_remove_photo_'+i)?'':current[i]?.image||'';
  if(!title.trim()&&!text.trim()&&!image&&!upload?.size)continue;
  if(!title.trim())throw Error('請填寫活動標題');
  if(raw===null||!Number.isInteger(order)||order<1||order>99)throw Error('活動排序須為 1–99');
  next.push({title:title.trim(),text,image,visible:f.has('news_visible_'+i),slot:i,order});
 }
 return next.sort((a,b)=>a.order-b.order);
}
