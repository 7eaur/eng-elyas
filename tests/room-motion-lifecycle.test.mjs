import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const slugs = ['web-developer','app-developer','ui-ux-designer','backend-engineer'];
for (const slug of slugs) test(slug + ': room RAF sleeps when hidden and restarts on enter', () => {
 const html = readFileSync(new URL('../public/'+slug+'/index.html',import.meta.url),'utf8');
 const code = html.slice(html.indexOf('let lastT = 0, roomRaf = 0;'),html.indexOf('// play only what\'s on screen'));
 const queue = new Map(); let next=0, paints=0, visibility;
 const shot = { held:false, covered:false, dist:500, pos:0, dir:1, wait:0, c:{classList:{contains:()=>true}} };
 const ctx = vm.createContext({window:{__live:false},document:{hidden:false,addEventListener:(_,fn)=>visibility=fn},reduced:false,shots:[shot],SPEED:230,REST:1100,paint:()=>paints++,checkHidden:()=>{},requestAnimationFrame:fn=>{queue.set(++next,fn);return next},cancelAnimationFrame:id=>queue.delete(id)});
 vm.runInContext(code,ctx);assert.equal(queue.size,0);
 ctx.window.__live=true;vm.runInContext('startRoomMotion();startRoomMotion()',ctx);assert.equal(queue.size,1);
 const step=t=>{const [id,fn]=queue.entries().next().value;queue.delete(id);fn(t)};
 // The initial frame starts the original 1100 ms endpoint rest; advance beyond it.
 step(1000);for(let i=1;i<=80;i++) step(1000+i*16);assert.ok(shot.pos>0);assert.equal(queue.size,1);assert.ok(paints>0);
 ctx.window.__live=false;vm.runInContext('stopRoomMotion()',ctx);assert.equal(queue.size,0);
 ctx.window.__live=true;vm.runInContext('startRoomMotion()',ctx);assert.equal(queue.size,1);
 ctx.document.hidden=true;visibility();assert.equal(queue.size,0);ctx.document.hidden=false;visibility();assert.equal(queue.size,1);
 assert.match(html,/window\.__live = true; checkHidden\(\); startRoomMotion\(\)/);assert.match(html,/window\.__live = false; stopRoomMotion\(\)/);
});
