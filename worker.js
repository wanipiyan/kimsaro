import defaults from './defaults.js';
import christmas from './christmas.js';
import {renderNews,newsEditor,readNews} from './news.js';
import template from './template.js';
import {dishName,dishPhotoEditor,readDishPhoto,previewMarkup} from './dish-photos.js';
import {carousel, editor, slides, slots} from './carousel.js';
const photos=['hero_photo','photo0','photo1','event_photo'];
const enc=new TextEncoder();
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lines=x=>esc(x).replace(/\n/g,'<br>');
export function render(d){d={...d};for(const k of ['photo0','photo1'])if(d[k]==='/photos/'+k+'.jpeg')d[k]='/photos/'+k+'-clean.png';if(d.carousel)d.carousel=d.carousel.map(s=>({...s,image:s.image==='/photos/photo0.jpeg'?'/photos/photo0-clean.png':s.image==='/photos/photo1.jpeg'?'/photos/photo1-clean.png':s.image}));return template.replace(/@@(\w+)@@/g,(_,k)=>k==='event'?renderNews(d):k.endsWith('_rows')?d[k].split('\n').filter(x=>x.trim()).map(x=>{const i=x.indexOf('|');return '<div class="dish"><span>'+dishName(d,i<0?x:x.slice(0,i))+'</span><span>'+esc(i<0?'':x.slice(i+1))+'</span></div>'}).join(''):['booking','map',...photos].includes(k)?esc(d[k]):lines(d[k])).replace(/<img class="hero-media"[^>]+>/,()=>carousel(d)).replace('</body>',previewMarkup+'</body>');}
const css='body{margin:0;background:#f4f0e8;color:#292622;font:16px system-ui}header{background:#211b17;color:white;padding:20px;display:flex;justify-content:space-between}main{max-width:900px;margin:auto;padding:20px} .dish-editor{border-top:1px solid #ded8cc;padding:12px 0}.dish-editor img{width:180px;height:135px;object-fit:contain;background:#eee}.dish-editor h3{margin:8px 0}.dish-editor button{margin-top:8px}section{background:white;padding:20px;margin:20px 0;border-radius:8px}label{display:block;margin:16px 0 6px;font-weight:bold}input,textarea{box-sizing:border-box;width:100%;padding:10px;font:inherit}textarea{min-height:90px}button{background:#ad3825;color:white;border:0;padding:12px 20px;cursor:pointer;font:inherit}img{max-width:240px;display:block}a{color:inherit}.bar{position:sticky;bottom:0;background:#f4f0e8;padding:12px}';
const page=b=>`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>金三燒肉管理中心</title><style>${css}</style><header>金三燒肉 / 管理中心 <a href="/">查看官網</a></header><main>${b}</main></html>`;
const labels={headline:'首頁標語',hero_text:'首頁介紹',hero_photo:'首頁照片',photo0:'店內照片',photo1:'門市外觀',store:'門市名稱',storeinfo:'門市資訊',booking:'訂位網址',map:'Google 店家網址',event_title:'公告／活動標題（空白時顯示暫無公告）',event_text:'公告／活動內容',event_photo:'活動海報',plateprice0:'單盤價格',plateprice1:'七盤價格',platerules:'自由選肉規則',rules:'用餐規則'};
for(let i=0;i<2;i++)for(const [k,l] of Object.entries({name:'名稱',price:'售價',part0:'小菜與野菜',part1:'肉品與海鮮',part2:'飯與湯',part3:'飲品',part4:'甜點'}))labels[`set${i}_${k}`]=`${i?'三人':'雙人'}套餐 ${l}`;
for(const p of ['plates','sides'])for(let i=0;i<(p==='sides'?6:4);i++)for(const k of ['name','rows'])labels[`${p}${i}_${k}`]=`${p==='plates'?'自由選肉':'單點'} 分類 ${i+1} ${k==='name'?'名稱':'品項 | 價格'}`;
const field=(d,k)=>`<label>${esc(labels[k]||k)}</label>`+(photos.includes(k)?`<img src="${esc(d[k])}"><input type="file" name="${k}" accept="image/jpeg,image/png,image/webp">${k==='event_photo'?'<label><input type="checkbox" style="width:auto" name="remove_event_photo">移除活動海報</label>':''}`:`<textarea name="${k}">${esc(d[k])}</textarea>`);
const admin=(d,csrf,rev)=>page(`<h1>網站內容管理</h1><p><a href="/admin/dish-photos">菜色照片管理（自由選肉與單點料理）</a></p><p>菜單每行一項，格式為品名 | 價格。圖片選擇新檔才會更換，每張最多 2MB。</p><form method="post" action="/save" enctype="multipart/form-data"><input type="hidden" name="csrf" value="${csrf}"><input type="hidden" name="rev" value="${rev}">${editor(d)}${newsEditor(d)}${[['首頁與照片',['headline','hero_text',...photos.filter(k=>k!=='event_photo')]],['套餐',Object.keys(defaults).filter(k=>k.startsWith('set'))],['自由選肉及單點',Object.keys(defaults).filter(k=>/^(plate|sides)|^rules$/.test(k))],['門市資訊',['store','storeinfo','booking','map']]].map(([l,ks])=>`<section><h2>${l}</h2>${ks.map(k=>field(d,k)).join('')}</section>`).join('')}<div class="bar"><button>儲存並更新官網</button></div></form><form method="post" action="/logout"><input type="hidden" name="csrf" value="${csrf}"><button>登出</button></form>`);
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
async function sign(s,key){return hex(await crypto.subtle.sign('HMAC',await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']),enc.encode(s)));}
function eq(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0;}
async function session(r,e){const t=(r.headers.get('Cookie')||'').match(/(?:^|;\s*)__Host-session=([^;]+)/)?.[1];if(!t)return null;const [exp,id,sig]=t.split('.');if(!/^\d+$/.test(exp)||Number(exp)<Date.now()||!id||!eq(sig,await sign(exp+'.'+id,e.SESSION_SECRET)))return null;return t;}
function reply(body,status=200,extra={}){return new Response(body,{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",...extra}});}
const redirect=(url,cookie)=>reply('',303,{'Location':url,...(cookie?{'Set-Cookie':cookie}:{})});
async function load(e){const row=await e.DB.prepare('SELECT data, rev FROM content WHERE id=1').first();const saved=row?JSON.parse(row.data):{};const d={...defaults,event_photo:'',...saved};
// The six-category December menu replaces the prior four-category menu once; subsequent admin edits take precedence.
if(!Object.hasOwn(saved,'sides5_rows'))for(const k of Object.keys(defaults))if(/^sides\d+_/.test(k))d[k]=defaults[k];if(!Object.hasOwn(saved,'newsConfigured')&&!d.event_title)Object.assign(d,christmas);return {d,rev:row?.rev??0};}
const login=()=>page('<section><h1>管理員登入</h1><form method="post" action="/login"><label>管理密碼</label><input type="password" name="password" required autocomplete="current-password"><p><button>登入</button></p></form></section>');
export default {async fetch(r,e){try{const u=new URL(r.url),p=u.pathname;
if(r.method==='GET'&&p==='/')return reply(render((await load(e)).d));
if(r.method==='GET'&&/^\/media\/[a-f0-9-]{36}\.(jpeg|png|webp)$/.test(p)){const o=await e.PHOTOS.getWithMetadata(p.slice(7),'arrayBuffer');return o.value?new Response(o.value,{headers:{'Content-Type':o.metadata.type,'Cache-Control':'public,max-age=31536000,immutable','X-Content-Type-Options':'nosniff'}}):reply('Not found',404);}
if(!e.ADMIN_PASSWORD||e.ADMIN_PASSWORD.length<12||!e.SESSION_SECRET||e.SESSION_SECRET.length<32)return reply('管理後台尚未設定安全密碼',503);
const t=await session(r,e);const csrf=t?await sign('csrf:'+t,e.SESSION_SECRET):'';
if(r.method==='GET'&&p==='/admin/dish-photos'){if(!t)return redirect('/admin');const {d,rev}=await load(e);return reply(page((u.searchParams.get('saved')==='1'?'<p role="status">菜色照片已更新</p>':'')+dishPhotoEditor(d,csrf,rev)));}
if(r.method==='GET'&&p==='/admin'){const {d,rev}=await load(e);return reply(t?admin(d,csrf,rev):login());}
if(r.method!=='POST')return reply('Not found',404);
if(r.headers.get('Origin')!==u.origin)return reply('Forbidden',403);
const n=Number(r.headers.get('Content-Length')||0);if(n>7000000)return reply('Too large',413);const f=await r.formData();
if(p==='/login'){const bucket=Math.floor(Date.now()/600000);await e.DB.prepare('DELETE FROM attempts WHERE bucket < ?').bind(bucket-1).run();const a=await e.DB.prepare('INSERT INTO attempts(bucket,n) VALUES(?,1) ON CONFLICT(bucket) DO UPDATE SET n=n+1 RETURNING n').bind(bucket).first();if(a.n>30)return reply('登入次數過多，請稍後再試',429);const pw=String(f.get('password')||'');if(pw.length>1024||!eq(await sign(pw,e.SESSION_SECRET),await sign(e.ADMIN_PASSWORD,e.SESSION_SECRET)))return reply('密碼錯誤 <a href="/admin">返回</a>',403);const s=(Date.now()+28800000)+'.'+crypto.randomUUID();return redirect('/admin','__Host-session='+s+'.'+await sign(s,e.SESSION_SECRET)+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800');}
if(!t||!eq(f.get('csrf'),csrf))return reply('Forbidden',403);
if(p==='/logout')return redirect('/admin','__Host-session=; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
if(p==='/dish-photo'){
 const {d,rev}=await load(e);if(String(rev)!==f.get('rev'))return reply('資料已更新，請重新載入菜色照片管理頁',409);
 let next;try{next=await readDishPhoto(f,d);}catch(error){return reply(esc(error.message),400);}
 d.dishPhotos=next.photos;if(next.upload){const {id,bytes,type}=next.upload;await e.PHOTOS.put(id,bytes,{metadata:{type}});}
 const result=await e.DB.prepare('INSERT INTO content(id,data,rev) VALUES(1,?,1) ON CONFLICT(id) DO UPDATE SET data=excluded.data,rev=content.rev+1 WHERE content.rev=?').bind(JSON.stringify(d),rev).run();if(!result.meta.changes)return reply('資料已更新，請重試',409);return redirect('/admin/dish-photos?saved=1');
}
if(p!=='/save')return reply('Not found',404);
const {d,rev}=await load(e);if(String(rev)!==f.get('rev'))return reply('資料已更新，請重新載入後台',409);
for(const k of Object.keys(defaults)){if(photos.includes(k)||(f.get('news_edit')==='1'&&['event_title','event_text'].includes(k)))continue;const v=f.get(k);if(typeof v!=='string'||v.length>20000)return reply('資料格式錯誤',400);if(['booking','map'].includes(k)){let x;try{x=new URL(v)}catch{return reply('網址錯誤',400)}if(x.protocol!=='https:'||v.length>2048)return reply('網址須為 HTTPS',400);}d[k]=v;}
d.newsConfigured=true;if(f.has('remove_event_photo'))d.event_photo='';
let nextNews=[];if(f.get('news_edit')==='1'){try{nextNews=readNews(f,d);}catch(error){return reply(esc(error.message),400);}d.news=nextNews;}
const nextSlides=[];
if(f.get('carousel_edit')==='1'){
 const seconds=Number(f.get('carouselSeconds'));if(!Number.isInteger(seconds)||seconds<2||seconds>60)return reply('切換秒數須為 2–60',400);d.carouselSeconds=seconds;
 const current=slides(d);
 for(let i=0;i<slots;i++){
  if(f.has('delete_'+i))continue;
  const image=current[i]?.image||'';const upload=f.get('slide_'+i);
  if(!image&&!upload?.size)continue;
  const item={image,visible:f.has('visible_'+i),fit:f.get('fit_'+i)==='contain'?'contain':'cover',slot:i};
  for(const k of ['title','text','alt']){const v=f.get(k+'_'+i);if(typeof v!=='string'||v.length>2000)return reply('輪播文案格式錯誤',400);item[k]=v;}
  for(const k of ['x','y','order']){const raw=f.get(k+'_'+i),v=Number(raw);if(raw===null||raw===''||!Number.isFinite(v)||v<(k==='order'?1:0)||v>(k==='order'?99:100))return reply('輪播排序或焦點錯誤',400);item[k]=v;}
  nextSlides.push(item);
 }
 d.carousel=nextSlides.sort((a,b)=>a.order-b.order);
}
const uploads=[];for(const k of [...photos,...nextSlides.map(s=>'slide_'+s.slot),...nextNews.map(n=>'news_photo_'+n.slot)]){const v=f.get(k);if(!v||!v.size)continue;if(v.size>2000000||!['image/jpeg','image/png','image/webp'].includes(v.type))return reply('圖片格式或大小錯誤',400);const b=new Uint8Array(await v.arrayBuffer());const valid=v.type==='image/jpeg'?b[0]===255&&b[1]===216&&b[2]===255:v.type==='image/png'?b.slice(0,8).join(',')==='137,80,78,71,13,10,26,10':new TextDecoder().decode(b.slice(0,4))==='RIFF'&&new TextDecoder().decode(b.slice(8,12))==='WEBP';if(!valid)return reply('圖片內容錯誤',400);const id=crypto.randomUUID()+'.'+v.type.split('/')[1];uploads.push({k,id,b,type:v.type});}
if(uploads.reduce((n,o)=>n+o.b.length,0)>6000000)return reply('每次上傳合計最多 6MB',413);
for(const o of uploads){await e.PHOTOS.put(o.id,o.b,{metadata:{type:o.type}});if(o.k.startsWith('slide_'))nextSlides.find(s=>'slide_'+s.slot===o.k).image='/media/'+o.id;else if(o.k.startsWith('news_photo_'))nextNews.find(n=>'news_photo_'+n.slot===o.k).image='/media/'+o.id;else d[o.k]='/media/'+o.id;}
for(const n of nextNews){delete n.slot;delete n.order;}
for(const s of nextSlides){delete s.slot;delete s.order;}
const result=await e.DB.prepare('INSERT INTO content(id,data,rev) VALUES(1,?,1) ON CONFLICT(id) DO UPDATE SET data=excluded.data,rev=content.rev+1 WHERE content.rev=?').bind(JSON.stringify(d),rev).run();if(!result.meta.changes)return reply('資料已更新，請重試',409);return redirect('/admin?saved=1');
}catch(err){console.error(err);return reply('網站暫時無法處理，請稍後再試',503);}}};
