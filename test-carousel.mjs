import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import worker from './worker.js';
import defaults from './defaults.js';
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));
const kv=new Map();const env={DB:{prepare(sql){let args=[];return{bind(...a){args=a;return this},async first(){return db.prepare(sql).get(...args)},async run(){return{meta:db.prepare(sql).run(...args)}}}}},PHOTOS:{async put(k,v,o){kv.set(k,{value:v,metadata:o.metadata})},async getWithMetadata(k){return kv.get(k)||{value:null}}},ADMIN_PASSWORD:crypto.randomUUID(),SESSION_SECRET:crypto.randomUUID()+crypto.randomUUID()};
const origin='https://test.example';let cookie;
const request=(path,body)=>worker.fetch(new Request(origin+path,{method:body?'POST':'GET',headers:{Origin:origin,...(cookie?{Cookie:cookie}:{})},body}),env);
assert.match(await(await request('/')).text(), /christmas-2026.jpg/);
let r=await request('/login',new URLSearchParams({password:env.ADMIN_PASSWORD}));cookie=r.headers.get('set-cookie').split(';')[0];
const html=await(await request('/admin')).text();const csrf=html.match(/name="csrf" value="([^"]+)"/)[1];
function form(rev){const f=new FormData();for(const[k,v]of Object.entries(defaults))if(!['hero_photo','photo0','photo1'].includes(k))f.set(k,v);f.set('csrf',csrf);f.set('rev',String(rev));f.set('carousel_edit','1');f.set('carouselSeconds','6');for(let i=0;i<4;i++){for(const[k,v]of Object.entries({title:'標語'+i,text:'文案'+i,alt:'圖片'+i,x:25,y:75,order:4-i}))f.set(k+'_'+i,String(v));f.set('visible_'+i,'on');}return f;}
let f=form(0);f.set('carouselSeconds','0');assert.equal((await request('/save',f)).status,400);assert.equal(kv.size,0);
f=form(0);f.set('delete_1','on');f.delete('visible_2');f.set('title_0','<script>alert(1)</script>');f.set('slide_3',new Blob([fs.readFileSync('public/photos/hero_photo.jpeg')],{type:'image/jpeg'}),'new.jpeg');assert.equal((await request('/save',f)).status,303);
let data=JSON.parse(db.prepare('SELECT data FROM content').get().data);assert.equal(data.carousel.length,3);assert.equal(data.carousel[0].title,'標語3');assert.match(data.carousel[0].image,/^\/media\//);assert.equal(data.carousel[1].visible,false);assert.equal(data.carousel[2].x,25);assert.equal(data.set0_price,defaults.set0_price);assert.equal(data.booking,defaults.booking);
let home=await(await request('/')).text();assert.equal((home.match(/data-index=/g)||[]).length,2);assert.match(home,/&lt;script&gt;alert/);assert.ok(!home.includes('data-title="標語2"'));
assert.equal((await request('/save',f)).status,409);
f=form(1);for(let i=0;i<12;i++)f.set('delete_'+i,'on');assert.equal((await request('/save',f)).status,303);home=await(await request('/')).text();assert.ok(!home.includes('data-index='));assert.match(home,/以好肉相待/);assert.equal(kv.size,1);
console.log('PASS: carousel ordering, hidden/deleted slides, upload, focus, timing validation, escaping, empty state, stale edit and existing content preservation');

assert.match(home,/目前暫無最新公告/);assert.ok(!home.includes('class="news-poster"'));console.log('PASS initial Christmas announcement and intentional announcement removal persists');
