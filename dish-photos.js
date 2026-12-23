import defaultDishPhotos from './dish-photo-defaults.js';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const imageOK=x=>typeof x==='string'&&(/^\/media\/[a-f0-9-]{36}\.(jpeg|png|webp)$/.test(x)||/^\/photos\/dishes\/[a-z0-9-]+\.(jpg|jpeg|png|webp)$/.test(x));
const rowName=x=>x.split('|',1)[0].trim();
export function dishGroups(d){
  return ['plates','sides'].flatMap(p=>Array.from({length:p==='plates'?4:6},(_,i)=>{
    const key=p+i;
    return {section:p,name:d[key+'_name'],names:[...new Set(String(d[key+'_rows']||'').split('\n').map(rowName).filter(Boolean))]};
  }));
}
export function photoFor(d,name){
  const photos=d.dishPhotos;
  const image=photos&&Object.hasOwn(photos,name)?photos[name]:Object.hasOwn(defaultDishPhotos,name)?defaultDishPhotos[name]:'';
  return imageOK(image)?image:'';
}
export function dishName(d,name){
  const label=String(name),key=label.trim(),photo=photoFor(d,key);
  return photo?'<a href="'+esc(photo)+'" role="button" class="dish-photo-trigger" data-dish-photo="'+esc(photo)+'" data-dish-name="'+esc(key)+'" aria-label="'+esc(key+'，預覽照片')+'" aria-controls="dish-photo-preview" aria-expanded="false">'+esc(label)+'</a>':esc(label);
}
export function dishPhotoEditor(d,csrf,rev){
  const groups=dishGroups(d), names=[...new Set(groups.flatMap(g=>g.names))], ready=names.filter(n=>photoFor(d,n)).length;
  const seen=new Set();
  return '<h1>菜色照片管理</h1><p><a href="/admin">返回網站內容管理</a>　<a href="/#plates" target="_blank" rel="noopener">查看官網菜單</a></p><p>已設定 '+ready+' / '+names.length+' 道照片。選擇對應的實拍照後逐項儲存，每張最多 2MB。未上傳的菜色仍正常顯示文字。</p>'+
  groups.map(g=>'<section><h2>'+esc((g.section==='plates'?'自由選肉・':'單點料理・')+g.name)+'</h2>'+g.names.filter(n=>!seen.has(n)&&seen.add(n)).map(n=>{
    const photo=photoFor(d,n);
    return '<form class="dish-editor" method="post" action="/dish-photo" enctype="multipart/form-data"><h3>'+esc(n)+'</h3><input type="hidden" name="csrf" value="'+esc(csrf)+'"><input type="hidden" name="rev" value="'+esc(rev)+'"><input type="hidden" name="dish" value="'+esc(n)+'">'+(photo?'<img src="'+esc(photo)+'" alt="'+esc(n)+'" loading="lazy">':'<p>尚未上傳照片</p>')+'<label>選擇新照片<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label><button name="action" value="save">儲存照片</button> '+(photo?'<button name="action" value="remove">移除照片</button>':'')+'</form>';
  }).join('')+'</section>').join('');
}
export async function readDishPhoto(f,d){
  const name=f.get('dish'),action=f.get('action');
  if(typeof name!=='string'||!dishGroups(d).some(g=>g.names.includes(name)))throw Error('找不到菜色，請重新載入管理頁');
  const photos=Object.assign(Object.create(null),d.dishPhotos||{});
  if(action==='remove'){photos[name]=null;return {photos};}
  if(action!=='save')throw Error('操作錯誤');
  const v=f.get('photo');
  if(!v||typeof v.arrayBuffer!=='function'||!v.size||v.size>2000000||!['image/jpeg','image/png','image/webp'].includes(v.type))throw Error('請選擇 JPEG、PNG 或 WebP 圖片，每張最多 2MB');
  const bytes=new Uint8Array(await v.arrayBuffer());
  const valid=v.type==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:v.type==='image/png'?bytes.slice(0,8).join(',')==='137,80,78,71,13,10,26,10':new TextDecoder().decode(bytes.slice(0,4))==='RIFF'&&new TextDecoder().decode(bytes.slice(8,12))==='WEBP';
  if(!valid)throw Error('圖片內容格式錯誤');
  const id=crypto.randomUUID()+'.'+v.type.split('/')[1];
  photos[name]='/media/'+id;
  return {photos,upload:{id,bytes,type:v.type}};
}
export const previewMarkup='<div class="dish-photo-backdrop" id="dish-photo-backdrop" hidden></div><aside class="dish-photo-preview" id="dish-photo-preview" hidden aria-label="菜色照片預覽"><button type="button" class="dish-photo-close" aria-label="關閉照片">×</button><img alt=""><p class="dish-photo-caption"></p><p class="dish-photo-error" hidden>照片暫時無法顯示</p></aside><script src="/dish-preview-v2.js" defer></script>';
