import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source = readFileSync(new URL('../src/experience.js',import.meta.url),'utf8');
const code = source.slice(source.indexOf('function openLayer('),source.indexOf('// nav menu'));
function fixture(){
 let locks=0, closed=0;const frames=[],timers=[],classes=new Set(), listeners=new Set();
 const el={hidden:true,classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x)}};
 const c=vm.createContext({el,stopScroll:()=>locks++,startScroll:()=>locks--,requestAnimationFrame:f=>frames.push(f),setTimeout:f=>timers.push(f),addEventListener:(_,f)=>listeners.add(f),removeEventListener:(_,f)=>listeners.delete(f),after:()=>closed++});
 vm.runInContext(code,c);const open=()=>vm.runInContext('openLayer(el,()=>{})',c),close=()=>vm.runInContext('closeLayer(el,after)',c);
 return {el,open,close,classes,listeners,flushFrames:()=>{while(frames.length)frames.shift()()},flushTimers:()=>{while(timers.length)timers.shift()()},locks:()=>locks,closed:()=>closed};
}
test('repeated open/close does not leak scroll locks or keyboard handlers',()=>{const f=fixture();assert.equal(f.open(),true);assert.equal(f.open(),false);assert.equal(f.locks(),1);f.flushFrames();f.close();f.close();assert.equal(f.open(),false);assert.equal(f.listeners.size,0);f.flushTimers();assert.equal(f.locks(),0);assert.equal(f.closed(),1);assert.equal(f.el.hidden,true);assert.equal(f.open(),true);f.close();f.flushTimers();assert.equal(f.locks(),0)});
test('closing before the entrance frame does not re-open the overlay',()=>{const f=fixture();f.open();f.close();f.flushFrames();assert.equal(f.classes.has('open'),false);f.flushTimers();assert.equal(f.el.hidden,true);assert.equal(f.locks(),0)});
