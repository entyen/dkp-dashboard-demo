export type Role = "Tank" | "Healer" | "Damage";
export type Entry = { id: string; kind: "Opening" | "Attendance" | "Loot"; title: string; delta: number; members: string[]; session: string | null; when: string };
export type Member = { id: string; name: string; role: Role };
export const roster: Member[] = [
  {id:"aster",name:"Aster Vale",role:"Tank"}, {id:"mica",name:"Mica Fern",role:"Healer"},
  {id:"rook",name:"Rook Ember",role:"Damage"}, {id:"wren",name:"Wren Hollow",role:"Damage"},
  {id:"lumen",name:"Lumen Moss",role:"Healer"}, {id:"brass",name:"Brass Finch",role:"Tank"},
  {id:"sable",name:"Sable Drift",role:"Damage"}, {id:"thorn",name:"Thorn Reed",role:"Damage"}
];
export const raid = { id: "glass-bastion", name: "The Glass Bastion", reward: 20 };
const balances = [105,88,118,80,96,60,72,65];
export const seed: Entry[] = [
  {id:"history-3",kind:"Loot",title:"Prism mantle",delta:-30,members:["rook"],session:null,when:"Previous raid"},
  {id:"history-2",kind:"Attendance",title:"Lantern Vault",delta:15,members:["aster","mica","rook","wren","brass","sable"],session:"lantern-vault",when:"Previous raid"},
  {id:"history-1",kind:"Attendance",title:"The Reed Crossing",delta:10,members:["mica","lumen","thorn","brass"],session:"reed-crossing",when:"Earlier raid"},
  ...roster.map((p,i):Entry=>({ id:"opening-"+p.id,kind:"Opening",title:"Season opening balance",delta:balances[i],members:[p.id],session:null,when:"Season start" }))
];
export const memberName = (id: string) => roster.find(p=>p.id===id)?.name ?? id;
export function balanceOf(id: string, ledger: Entry[]): number {
  return ledger.reduce((total,e)=>total+(e.members.includes(id)? e.delta:0),0);
}
export function credited(ledger: Entry[]): Set<string> {
  return new Set(ledger.filter(e=>e.session===raid.id && e.kind==="Attendance").flatMap(e=>e.members));
}
export function award(ledger: Entry[], requested: string[]): Entry[] {
  const done = credited(ledger);
  const members = roster.filter(p=>requested.includes(p.id) && !done.has(p.id)).map(p=>p.id);
  if (!members.length) return ledger;
  return [{id:raid.id+"-"+members.join("-"),kind:"Attendance",title:raid.name,delta:raid.reward,members,session:raid.id,when:"This session"},...ledger];
}
export function rankMembers(ledger: Entry[]) {
  return roster.map(p=>({...p,balance:balanceOf(p.id,ledger)})).sort((a,b)=>b.balance-a.balance || a.name.localeCompare(b.name))
    .map((p,i)=>({...p,rank:i+1}));
}
