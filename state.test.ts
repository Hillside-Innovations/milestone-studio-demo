import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,initial,scenarios,toggle,status} from './state.ts'
for(const [i,s] of scenarios.entries())test(s.label,()=>{
 const before=initial(),after=apply(before,i,true),p=after[s.p]
 assert.equal(p.stage,s.stage);assert.equal(p.status,s.status);assert.equal(p.tasks[0].owner,s.owner);assert.equal(p.tasks[0].text,s.next);assert.equal(p.log[0].body,s.body);assert.equal(p.tasks[1].done,i!==3)
 assert.equal(apply(after,i,true),after);assert.equal(before[s.p].log.length,1);assert.equal(after.filter((p,j)=>p!==before[j]).length,1)
})
test('tentative feedback requires confirmation',()=>{const p=initial();assert.equal(apply(p,3),p)})
test('completing and reopening work updates status',()=>{const p=initial(),next=toggle(p,1,0);assert.equal(status(next[1]),'On track');assert.deepEqual(toggle(next,1,0),p)})
