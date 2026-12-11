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
import {seedStudio,extract,approve,convert,complete,schedule,followups} from './lifecycle.ts'
test('extraction preserves source and requires review before publication',()=>{
 const st=seedStudio(),draft=extract(st,0);assert.equal(draft.buildings,st.buildings);assert.equal(extract(draft,0),draft)
 const saved=approve(draft,'franklin-roof'),f=saved.buildings[0].findings[0];assert.equal(f.sources[0].body,draft.pending[0].source.body);assert.equal(f.cost,undefined);assert.equal(f.contact,'Next spring');assert.equal(saved.pending.length,0)
})
test('reinspection retains both observations',()=>{const st=seedStudio(),draft=extract(st,1),saved=approve(draft,'survey-3');assert.deepEqual(saved.buildings[3].findings[0].sources[1],st.buildings[3].findings[0].sources[0])})
test('follow-up can be scheduled independently of intervention',()=>{const st=approve(extract(seedStudio(),0),'franklin-roof'),saved=schedule(st,'franklin-roof',st.buildings[0].next);assert.equal(saved.buildings[0].findings[0].window,'24–36 months');assert.equal(followups(saved).find(r=>r.id==='franklin-roof')?.when,st.buildings[0].next)})
test('approved work creates one linked project and closure schedules inspection',()=>{const st=seedStudio(),b=st.buildings[0],f=b.findings[0],saved=convert(st,b,f);assert.equal(convert(saved,b,f),saved);assert.equal(saved.projects.at(-1)?.origin,f.id);const closed=complete(saved,f.id,'2099-03-01');assert.equal(closed.buildings[0].findings[0].status,'Resolved');assert.equal(closed.buildings[0].next,'2099-03-01');assert.equal(closed.projects.at(-1)?.finished,true);assert.equal(closed.buildings[0].history.length,2)})
