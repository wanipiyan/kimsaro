import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import worker from './worker.js';
import defaults from './defaults.js';
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));
const kv=new Map();const env={DB:{prepare(sql){let args=[];return{bind(...a){args=a;return this},async first(){return db.prepare(sql).get(...args)},async run(){return{meta:db.prepare(sql).run(...args)}}}}},PHOTOS:{async put(k,v,o){kv.set(k,{value:v,metadata:o.metadata})},async getWithMetadata(k){return kv.get(k)||{value:null}}},ADMIN_PASSWORD:crypto.randomUUID(),SESSION_SECRET:crypto.randomUUID()+crypto.randomUUID()};
const origin='https://test.example';let cookie;
const request=(path,body)=>worker.fetch(new Request(origin+path,{method:body?'POST':'GET',headers:{Origin:origin,...(cookie?{Cookie:cookie}:{})},body}),env);
let r=await request('/login',new URLSearchParams({password:env.ADMIN_PASSWORD}));cookie=r.headers.get('set-cookie').split(';')[0];
const admin=await(await request('/admin')).text(),csrf=admin.match(/name="csrf" value="([^"]+)"/)[1];assert.match(admin,/news_title_0/);assert.match(admin,/把聖誕穿上身/);assert.ok(!admin.includes('name="event_title"'));
function form(rev){const f=new FormData();for(const[k,v]of Object.entries(defaults))if(!['hero_photo','photo0','photo1','event_title','event_text'].includes(k))f.set(k,v);f.set('csrf',csrf);f.set('rev',String(rev));f.set('news_edit','1');for(let i=0;i<12;i++){f.set('news_title_'+i,'');f.set('news_text_'+i,'');f.set('news_order_'+i,String(i+1));}return f;}
let f=form(0);assert.equal((await request('/save',f)).status,400);assert.equal(kv.size,0); // Existing poster requires a title, no silent removal.
f=form(0);f.set('news_title_0','聖誕活動');f.set('news_text_0','每桌限兌換一份');f.set('news_visible_0','on');f.set('news_order_0','2');f.set('news_title_1','第二則<script>');f.set('news_text_1','活動內容\n下一行');f.set('news_visible_1','on');f.set('news_order_1','1');f.set('news_photo_1',new Blob([fs.readFileSync('public/photos/christmas-2026.jpg')],{type:'image/jpeg'}),'poster.jpg');f.set('news_title_2','尚未公開活動');f.set('news_text_2','草稿');
assert.equal((await request('/save',f)).status,303);let d=JSON.parse(db.prepare('SELECT data FROM content').get().data);assert.equal(d.news.length,3);assert.equal(d.news[0].title,'第二則<script>');assert.match(d.news[0].image,/^\/media\//);assert.equal(d.news[1].image,'/photos/christmas-2026.jpg');assert.equal(d.news[2].visible,false);assert.equal(d.booking,defaults.booking);assert.equal(d.set0_price,defaults.set0_price);assert.ok(!('slot' in d.news[0]));
let html=await(await request('/')).text();assert.equal((html.match(/data-news-index=/g)||[]).length,2);assert.match(html,/第二則&lt;script&gt;/);assert.ok(!html.includes('尚未公開活動'));assert.equal((await request('/save',f)).status,409);
f=form(1);f.set('news_title_0','第二則更新');f.set('news_text_0','修改後的文字');f.set('news_visible_0','on');f.set('news_remove_photo_0','on');f.set('news_delete_1','on');f.set('news_delete_2','on');assert.equal((await request('/save',f)).status,303);d=JSON.parse(db.prepare('SELECT data FROM content').get().data);assert.equal(d.news.length,1);assert.equal(d.news[0].image,'');assert.equal(d.news[0].text,'修改後的文字');assert.equal(kv.size,1);
f=form(2);f.set('news_delete_0','on');assert.equal((await request('/save',f)).status,303);html=await(await request('/')).text();assert.match(html,/目前暫無最新公告/);assert.ok(!html.includes('class="news-track"'));assert.ok(!html.includes('把聖誕穿上身'));assert.equal(kv.size,1);
console.log('PASS news legacy migration, multiple items, upload, ordering, hiding, editing, poster removal, delete, escaping, stale revision and existing data preservation');
