import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import worker from './worker.js';
import defaults from './defaults.js';
const sqlite=new DatabaseSync(':memory:');sqlite.exec(fs.readFileSync('schema.sql','utf8'));
const DB={prepare(sql){let args=[];return{bind(...a){args=a;return this},async first(){return sqlite.prepare(sql).get(...args)},async run(){return {meta:sqlite.prepare(sql).run(...args)}}}}};
const kv=new Map();const PHOTOS={async put(k,v,o){kv.set(k,{value:v,metadata:o.metadata})},async getWithMetadata(k){return kv.get(k)||{value:null}}};
const env={DB,PHOTOS,ADMIN_PASSWORD:'test-only-password',SESSION_SECRET:'test-only-secret-012345678901234567890123456789'};const origin='https://test.example';
const request=(path,body,cookie,orig=origin)=>worker.fetch(new Request(origin+path,{method:body?'POST':'GET',headers:{...(body?{Origin:orig}:{}),...(cookie?{Cookie:cookie}:{})},body}),env);
let r=await request('/');assert.equal(r.status,200);let html=await r.text();assert.match(html,/法式焦糖烤布蕾/);const menu=html.split('<section id="sides">')[1].split('</section>')[0];assert.equal((menu.match(/class="dish"/g)||[]).length,17);assert.match(menu,/功夫起司炒泡麵<\/span><span>\$150/);assert.match(menu,/黃金泡菜<\/span><span>\$50/);assert.match(menu,/招牌毛豆<\/span><span>\$70/);assert.match(html,/booking\.menushop\.tw/);assert.ok(!html.includes('@@'));assert.match(await (await request('/admin')).text(),/管理員登入/);
assert.equal((await request('/save',new URLSearchParams())).status,403);assert.equal((await request('/login',new URLSearchParams({password:'wrong'}))).status,403);assert.equal((await request('/login',new URLSearchParams({password:env.ADMIN_PASSWORD}),null,'https://evil.example')).status,403);
r=await request('/login',new URLSearchParams({password:env.ADMIN_PASSWORD}));assert.equal(r.status,303);const cookie=r.headers.get('set-cookie').split(';')[0];assert.match(r.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Strict/);html=await (await request('/admin',null,cookie)).text();const csrf=html.match(/name="csrf" value="([^"]+)"/)[1];assert.match(html,/網站內容管理/);assert.match(html,/name="sides5_rows"/);
// Simulate a previously saved four-category menu and preserve other fields.
const legacy={headline:'保留舊標語',sides0_name:'主食與湯',sides0_rows:'白飯|$30',sides1_name:'下酒菜',sides1_rows:'招牌毛豆|$50'};
sqlite.prepare('INSERT INTO content(id,data,rev) VALUES(1,?,0)').run(JSON.stringify(legacy));
const migrated=await (await request('/')).text();assert.match(migrated,/保留舊標語/);assert.match(migrated,/招牌毛豆<\/span><span>\$70/);assert.match(migrated,/梅酒海鮮燒<\/span><span>\$250/);
const f=new FormData();for(const [k,v] of Object.entries(defaults))if(!['hero_photo','photo0','photo1'].includes(k))f.set(k,v);f.set('headline','測試<script>');f.set('sides5_rows','北海道乳源手工冰淇淋|$55\n法式焦糖烤布蕾|$60');f.set('csrf',csrf);f.set('rev','0');f.set('hero_photo',new Blob([fs.readFileSync('public'+defaults.hero_photo)],{type:'image/jpeg'}),'photo.jpeg');r=await request('/save',f,cookie);assert.equal(r.status,303);html=await (await request('/')).text();assert.match(html,/測試&lt;script&gt;/);assert.match(html,/北海道乳源手工冰淇淋<\/span><span>\$55/);const image=html.match(/\/media\/[a-f0-9-]+\.jpeg/)[0];assert.equal((await request(image)).status,200);assert.equal((await request('/save',f,cookie)).status,409);assert.equal((await request('/logout',new URLSearchParams({csrf}),cookie)).status,303);console.log('PASS: rendering, booking, auth, CSRF, save, escaping, upload, stale revision, logout response');
