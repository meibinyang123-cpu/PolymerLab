const test=require('node:test'),assert=require('node:assert/strict')
const {epoxy,synthesis,grade,thermal}=require('./dist/core.js')
test('80 g formulation',()=>assert.deepEqual(epoxy(80,25,15,2),[54.4,13.6,8,4]))
test('mass balance',()=>{for(let i=0;i<100;i++) assert.ok(Math.abs(epoxy(72,25,i,3).reduce((a,b)=>a+b)-72)<1e-9)})
test('invalid loading',()=>assert.throws(()=>epoxy(80,25,100,2)))
test('synthesis',()=>assert.deepEqual(synthesis(80,50,60,1,10,80),[50,60,10,100,1]))
const group=(a,b,c,d=false,e=false)=>Array.from({length:5},()=>[a,b,c,d,e])
for(let [name,data,expect] of [
 ['V0 equality',group(0,10,20),'V-0'],
 ['V1 equality',group(20,30,30),'V-1'],
 ['cotton',group(1,1,0,true),'V-2'],
 ['clamp',group(0,0,0,false,true),'未达 V 级'],
 ['total',group(26,25,1),'未达 V 级'],
 ['glow',group(0,10,51),'未达 V 级'],
 ['single',group(31,1,0),'未达 V 级']
])test(name,()=>assert.equal(grade(data)[0],expect))
test('missing',()=>assert.throws(()=>grade(group('',0,0))))
test('TGA interpolation',()=>assert.deepEqual(thermal('100,100\n200,80',true).values,[125,150,80]))
test('DSC extrema',()=>assert.deepEqual(thermal('10 1\n20 3\n30 -1',false).values,[20,30,3]))
test('reject cooling ramp',()=>assert.throws(()=>thermal('20 1\n10 3',true)))
