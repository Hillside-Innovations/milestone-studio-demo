import {date,initial,type Project,type Entry} from './state.ts'
export const horizons=['Immediate attention','Within 12 months','1–3 years','3–5 years','5–10 years']
export const statuses=['Monitoring','Planned','Follow-up due','Client decision needed','Scheduled','In progress','Resolved'] as const
export type Status=typeof statuses[number]
export type Finding={id:string,component:string,condition:string,action:string,risk:string,horizon:number,window:string,contact:string,contactDate?:string,start?:string,priority?:string,cost?:string,owner:string,status:Status,reason:string,review:string,sources:Entry[],project?:string}
export type Building={name:string,address:string,type:string,built:number,client:string,last:string,next:string,active:string[],history:string[],findings:Finding[]}
export type Studio={projects:Project[],buildings:Building[],pending:Proposal[]}
export type Proposal={building:string,finding:Finding,source:Entry}
const records=[
 ['Franklin Street Building','Franklin Street, Tribeca, Manhattan','Loft building with cellar cabaret',1928,'Franklin Street Partners','Franklin Street Supper Club','2021 · West stair restored'],
 ['The Velvet Cue','Grove Street, West Village, Manhattan','Mixed-use cabaret building',1910,'Grove Street Holdings','The Velvet Cue','2022 · Cellar entrance landing repaired'],
 ['The Brass Coda','Lenox Avenue, Harlem, Manhattan','Neighborhood music hall',1964,'Brass Coda Music Group','The Brass Coda','2023 · Courtyard paving renewed'],
 ['The Lantern Room','West 46th Street, Hell’s Kitchen, Manhattan','Cabaret theater',1912,'Lantern Room Productions','The Lantern Room','2020 · Dressing room windows restored'],
 ['Riverside Court','West End Avenue, Upper West Side, Manhattan','Residential co-op',1956,'Riverside Court Cooperative','Riverside Co-op','2024 · East entrance upgraded']
] as const
const observations=[
 ['Masonry','Open mortar joints at the upper west elevation','Repoint west elevation','Moisture penetration',1,'High','Client decision needed','Confirm the repointing scope','$18,000–26,000'],
 ['Drainage','Runoff pools beside the basement steps','Improve grading at basement steps','Basement flooding',0,'High','Follow-up due','Review drainage before winter rains','$4,000–7,000'],
 ['HVAC','Original fan coils need frequent repairs','Plan fan coil replacement','Unplanned loss of heating',3,'Moderate','Planned','Begin equipment budgeting','$65,000–90,000'],
 ['Facade','Hairline cracks remain visible above the north lintel','Reassess the north lintel','Undetected movement',1,'High','Monitoring','Reassess crack widths',''],
 ['Windows','South-facing sealant shows early splitting','Renew perimeter sealant','Water and air infiltration',2,'Moderate','Monitoring','Discuss sealant renewal','$8,000–12,000']
] as const
export function seedStudio(projects=initial()):Studio{return {projects,pending:[],buildings:records.map(([name,address,type,built,client,active,history],i)=>{
 const [component,condition,action,risk,horizon,priority,status,reason,cost]=observations[i]
 const last=date(-350+i*20),contactDate=date(i*4),review=last
 const f:Finding={id:'survey-'+i,component,condition,action,risk,horizon,window:horizons[horizon],priority,status,reason,cost,review,contactDate,contact:contactDate,start:date([40,0,1100,65,400][i]),owner:i===2?'Office administrator':'John',sources:[{from:'John Ellis',when:last,subject:name+' · condition survey',decision:action,body:condition+'. '+action+'. Risk of deferral: '+risk+'.'}]}
 return {name,address,type,built,client,active:[active],history:[history],last,next:date(15+i*20),findings:[f]}
})}}
export const simulations=['Inspection email · Franklin roof','Follow-up report · Lantern Room facade']
export function extract(st:Studio,index:number):Studio{
 const b=st.buildings[index===0?0:3],prior=b.findings.find(f=>f.id==='survey-'+(index===0?0:3))!,id=index===0?'franklin-roof':prior.id,subject=simulations[index]
 if(st.pending.some(p=>p.source.subject===subject)||b.findings.some(f=>f.sources.some(s=>s.subject===subject))||prior.status==='Resolved'&&index===1)return st
 const body=index===0?"During yesterday's inspection of the Franklin Street Building, we observed deterioration of the roof membrane near the eastern parapet. Recommend replacement within 24–36 months. Continued deterioration could lead to water infiltration. Follow up with the owner next spring to discuss budgeting.":"At The Lantern Room the north lintel cracks have widened since our last survey. Replace the failed joint within 12 months. Deferral could allow moisture behind the facade. Contact the venue producer this month to discuss scope."
 const source={subject,from:'John Ellis',when:date(),body,decision:'Extracted for John’s review'}
 const finding:Finding=index===0?{id,component:'Roof',condition:'Membrane deterioration near the eastern parapet',action:'Replace roof membrane',risk:'Water infiltration',horizon:2,window:'24–36 months',contact:'Next spring',owner:'John',reason:'Discuss roof replacement budgeting',status:'Monitoring',review:'',sources:[]}:{...prior,condition:'Widening cracks at the north lintel',action:'Replace the failed joint',window:'Within 12 months',risk:'Moisture behind the facade',contact:'This month',contactDate:undefined,start:undefined,reason:'Discuss joint replacement scope'}
 return {...st,pending:[...st.pending,{building:b.name,finding,source}]}
}
export function approve(st:Studio,id:string):Studio{const p=st.pending.find(p=>p.finding.id===id);if(!p)return st
 const current=st.buildings.find(b=>b.name===p.building)?.findings.find(f=>f.id===id)
 if(current?.status==='Resolved')return {...st,pending:st.pending.filter(x=>x!==p)}
 const f={...p.finding,status:current?.status??p.finding.status,project:current?.project,review:date(),sources:[{...p.source,decision:'Extraction approved by John · '+date()},...(current?.sources??[])]}
 return {...st,pending:st.pending.filter(x=>x!==p),buildings:st.buildings.map(b=>b.name!==p.building?b:{...b,findings:[f,...b.findings.filter(x=>x.id!==id)]})}}
export function updateFinding(st:Studio,id:string,change:Partial<Finding>):Studio{return {...st,buildings:st.buildings.map(b=>({...b,findings:b.findings.map(f=>f.id===id?{...f,...change}:f)}))}}
export function schedule(st:Studio,id:string,day:string){return day?updateFinding(st,id,{contact:day,contactDate:day}):st}
export function convert(st:Studio,b:Building,f:Finding):Studio{
 if(st.projects.some(p=>p.origin===f.id)||f.status==='Resolved')return st
 const name=b.name+' · '+f.action,entry={subject:'Client approval recorded',from:'John Ellis',when:date(),decision:'Client approved '+f.action,body:b.client+' approved the intervention. Scope: '+f.action+'. Intervention: '+f.window+'. Follow-up: '+f.contact+'.'}
 const project:Project={name,type:'Building intervention',stage:0,status:'Action needed',origin:f.id,tasks:[{text:'Confirm intervention scope with '+b.client,owner:'John',due:date(),done:false}],log:[entry,...f.sources]}
 return {...updateFinding(st,f.id,{project:name,status:'Scheduled',sources:[entry,...f.sources]}),projects:[...st.projects,project]}
}
export function complete(st:Studio,id:string,next:string):Studio{
 const p=st.projects.find(p=>p.origin===id);if(!next||next<=date()||!p||p.finished)return st
 const entry={subject:'Intervention completed',when:date(),from:'John Ellis',body:'Next assessment scheduled for '+next,decision:'Work completed · '+p.name}
 return {...st,projects:st.projects.map(x=>x!==p?x:{...x,stage:5,finished:true,status:'On track',tasks:x.tasks.map(t=>({...t,done:true})),log:[entry,...x.log]}),buildings:st.buildings.map(b=>!b.findings.some(f=>f.id===id)?b:{...b,next,history:[date()+' · '+p.name,...b.history],findings:b.findings.map(f=>f.id===id?{...f,status:'Resolved',sources:[entry,...f.sources]}:f)})}
}
export function followups(st:Studio){return st.buildings.flatMap(b=>{
 const rows=b.findings.filter(f=>f.status!=='Resolved'&&f.status!=='In progress'&&(f.status==='Client decision needed'||f.status==='Follow-up due'||(f.contactDate?f.contactDate<=date(90):true)||Boolean(f.start&&f.start<=date(90)))).map(f=>({b,id:f.id,owner:f.owner,when:f.contact,reason:f.reason+(f.start&&f.start<=date(90)?' · intervention window approaching':'')}))
 if(b.next<=date(90))rows.push({b,id:'',owner:'Office administrator',when:b.next,reason:'Arrange assessment anniversary'})
 return rows.sort((a,c)=>a.when.localeCompare(c.when))
}).sort((a,b)=>a.when.localeCompare(b.when))}
