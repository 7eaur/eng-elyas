import test from 'node:test';
import assert from 'node:assert/strict';
import { workflowProgress, followPosition, layoutChanged, sectionVisible, needsSectionFrame, doorScrollWork } from '../src/section-motion-model.mjs';
test('workflow enters, crosses all four stages and exits without overshoot', () => {
 const values = [-100, 0, 100, 350, 650, 1000, 1400].map(y => workflowProgress(y, 80, 80, 1000));
 assert.deepEqual(values, [0, 0, .1, .35, .65, 1, 1]);
 assert.deepEqual([0,.333,.666,1].map(p => Math.round(p * 3) + 1), [1,2,3,4]);
});
test('motion follows continuously in both directions without crossing its target', () => {
 let x = 0;
 for(let i=0;i<60;i++){ const next=followPosition(x,950,16.67);assert.ok(next>=x&&next<=950);x=next; }
 assert.ok(950-x<.1);
 for(let i=0;i<60;i++){ const next=followPosition(x,0,16.67);assert.ok(next<=x&&next>=0);x=next; }
 assert.ok(x<.1);
});
test('interpolation is independent of frame rate', () => {
 let slow=0,fast=0;
 for(let i=0;i<10;i++)slow=followPosition(slow,500,32);
 for(let i=0;i<20;i++)fast=followPosition(fast,500,16);
 assert.ok(Math.abs(slow-fast)<1e-8);
});
test('browser-toolbar height changes alone do not rebuild the scene', () => {
 const a={width:390,height:700,nav:80,head:140,foot:64,innerHeight:700};
 assert.equal(layoutChanged(a,{...a,innerHeight:780}),false);
 assert.equal(layoutChanged(a,{...a,width:844,height:390}),true);
 assert.equal(layoutChanged(a,{...a,head:165}),true);
});

test('offscreen scenes do not schedule frames, but a workflow exit clears its state', () => {
 const g={reelTop:1000,reelHeight:1800,workTop:3000,workHeight:2000};
 assert.equal(needsSectionFrame(0,700,80,g,true,true,false),false);
 assert.equal(needsSectionFrame(500,700,80,g,true,true,false),true);
 assert.equal(needsSectionFrame(2600,700,80,g,true,true,false),true);
 assert.equal(needsSectionFrame(5100,700,80,g,true,true,true),true);
 assert.equal(needsSectionFrame(5100,700,80,g,true,true,false),false);
 assert.equal(needsSectionFrame(3100,700,80,g,false,false,false),false);
 assert.equal(sectionVisible(2920,700,80,1000,1800),false);
});
test('mobile doors stay at endpoints outside the pin and snap only inside', () => {
 assert.deepEqual(doorScrollWork(100,2200,700,0,-1),{render:false,snap:false});
 assert.deepEqual(doorScrollWork(-1500,600,700,3,-1),{render:false,snap:false});
 assert.deepEqual(doorScrollWork(-1500,600,700,2,-1),{render:true,snap:false});
 assert.deepEqual(doorScrollWork(-400,1700,700,1,-1),{render:true,snap:true});
 assert.deepEqual(doorScrollWork(100,2200,700,0,2),{render:true,snap:false});
});
