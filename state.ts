export const stages=['Intake','Design','Client review','Permitting','Construction','Closeout']
export const team=['John','Office administrator']
export type Task={text:string,owner:string,due:string,done:boolean}
export type Entry={subject:string,from:string,body:string,decision:string,when:string}
export type Project={origin?:string,finished?:boolean,name:string,type:string,stage:number,status:string,tasks:Task[],log:Entry[]}
export function date(offset=0){const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const seed=[
 ['Alder House','Private residence',2,'Waiting','Approve the drawing set','Client','Drawings sent for approval','The revised ground floor drawings are ready for your sign-off. We incorporated the larger kitchen opening.','John'],
 ['Foundry Studios','Adaptive reuse',3,'Action needed','Submit the permit package','Office administrator','Permit package assembled','The owner has signed the application. Please file the assembled package with the city today.','John'],
 ['Cedar Courtyard','Multi-family housing',4,'Waiting','Confirm the site start date','Contractor','Site start proposed','We have a tentative crew slot. I will confirm the construction schedule once the foreman signs off.','Contractor'],
 ['Westbank Library','Civic renovation',1,'Action needed','Review the reading room layout','John','Reading room layout revised','The board selected the courtyard-facing option. Could you review the revised layout before we issue it?','Office administrator'],
 ['Northline Cabin','Weekend retreat',0,'On track','Prepare the site visit agenda','Office administrator','Site walk agreed','Friday morning works for our site walk. Please bring the survey and a short agenda.','Client'],
 ['Orchard Pavilion','Garden pavilion',5,'Blocked','Issue the final inspection letter','Municipality','Inspection letter outstanding','The site inspection is complete. Our office must issue the signed letter before you can close the project.','Municipality']
] as const
export function initial():Project[]{return seed.map(([name,type,stage,status,text,owner,decision,body,from],i)=>({name,type,stage,status,tasks:[{text,owner,due:date(i===4?1:0),done:false}],log:[{subject:name+' — '+decision,from,decision,body,when:date(-1)}]}))}
export const scenarios=[
 {label:'Client approves drawings',p:0,from:'Client',subject:'Approved • revised drawing set',body:'John, the revised Alder House drawings look great. Please treat this as our formal approval and start the permit submission.',decision:'Client approved the revised drawings.',stage:3,status:'Action needed',next:'Prepare the permit submission',owner:'Office administrator'},
 {label:'Municipality requests revisions',p:1,from:'Permit officer',subject:'Plan review • revisions required',body:'Our preliminary review of Foundry Studios is complete. Please revise the accessible entry dimensions on sheet A-102 before submitting the final package.',decision:'The city requires revised entry dimensions.',stage:3,status:'Blocked',next:'Revise accessible entry dimensions',owner:'John'},
 {label:'Contractor confirms scheduling',p:2,from:'Site contractor',subject:'Construction start confirmed',body:'The Cedar Courtyard crew is booked for next Monday. Please circulate the confirmed start to the client and consultants.',decision:'Contractor confirmed the Monday site start.',stage:4,status:'On track',next:'Circulate the construction schedule',owner:'Office administrator'},
 {label:'Client sends tentative feedback',p:3,from:'Library board',subject:'Reading room • next steps',body:'Most of us like the new reading room. I think we are nearly there, though two members still need to weigh in. Can we move ahead?',decision:'Formal board approval still needs clarification.',stage:1,status:'Action needed',next:'Clarify approval with the library board',owner:'John'}
]
export function apply(projects:Project[],id:number,confirmed=false){const s=scenarios[id];if(!s||(id===3&&!confirmed)||projects[s.p].log.some(e=>e.subject===s.subject))return projects
return projects.map((p,i)=>i!==s.p?p:{...p,stage:s.stage,status:s.status,tasks:[{text:s.next,owner:s.owner,due:date(),done:false},...p.tasks.map(t=>id===3?t:{...t,done:true})],log:[{subject:s.subject,from:s.from,body:s.body,decision:s.decision,when:date()},...p.log]})}
export function toggle(projects:Project[],i:number,j:number){return projects.map((p,k)=>k!==i?p:{...p,tasks:p.tasks.map((t,n)=>j===n?{...t,done:!t.done}:t)})}
export function status(p:Project){return p.tasks.every(t=>t.done)?'On track':p.status}
