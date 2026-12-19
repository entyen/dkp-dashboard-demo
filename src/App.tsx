import { useState } from "react";
import { award, credited, memberName, raid, rankMembers, roster, seed } from "./ledger";
import { Bastion } from "./Illustration";

type Glyph = "rank" | "log" | "plus" | "arrow" | "search" | "tank" | "healer" | "damage" | "tick" | "reset" | "crystal";
const shapes: Record<Glyph, React.ReactNode> = {
  rank:<><path d="M3 19v-6h3v6m3 0V6h3v13m3 0V9h3v10"/></>, log:<><rect x="4" y="4" width="15" height="15" rx="2"/><path d="M8 8h7m-7 4h7m-7 4h4"/></>,
  plus:<path d="M11 5v12m-6-6h12"/>,arrow:<path d="M4 11h13m-5-5 5 5-5 5"/>,search:<><circle cx="9.5" cy="9.5" r="5.5"/><path d="m14 14 4 4"/></>, tank:<path d="m11 3 7 3v5c0 4-4 7-7 9-3-2-7-5-7-9V6z"/>, healer:<><path d="M8.5 3.5h5v5H19v5h-5.5V19h-5v-5.5H3.5v-5h5z"/></>,damage:<><path d="m4 18 4-4m-2-2 4 4m-2-4 7-8 4-1-1 4-8 7z"/></>, tick:<path d="m4 11 5 5 10-10"/>,reset:<><path d="M4 10a7 7 0 1 1 1 6M4 4v6h6"/></>,crystal:<><path d="M11 2 19 10l-8 11L3 10zM3 10h16M11 2l3 8-3 11-3-11z"/></>
};
function Icon({name, size=18}:{name:Glyph;size?:number}) {return <svg width={size} height={size} viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name]}</svg>}
function Badge({role}:{role:string}){return <span className={"role "+role.toLowerCase()}><Icon name={role.toLowerCase() as Glyph} size={14}/>{role}</span>}
const initialSelection = ["aster","mica","wren"];

export function App() {
  const [ledger,setLedger] = useState(seed);
  const [picked, setPicked] = useState<string[]>(initialSelection);
  const [view, setView] = useState<"roster"|"journal">("roster");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("All roles");
  const [order, setOrder] = useState("balance");
  const [openings,setOpenings] = useState(false);
  const [message,setMessage] = useState("");
  const granted=credited(ledger);
  const members=rankMembers(ledger).filter(p=>(role==="All roles"||p.role===role)&&p.name.toLowerCase().includes(query.trim().toLowerCase()));
  if(order==="name") members.sort((a,b)=>a.name.localeCompare(b.name));
  const chosen = roster.filter(p=>picked.includes(p.id)&&!granted.has(p.id)), total=chosen.length*raid.reward;
  const records=ledger.filter(e=>openings||e.kind!=="Opening");
  const selected=(id:string)=>setPicked(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);
  const submit=()=>{const next=award(ledger,picked); if(next===ledger)return;setLedger(next);setPicked([]);setMessage("Recorded "+next[0].members.length+" "+(next[0].members.length===1?"participant":"participants")+" · +"+next[0].members.length*raid.reward+" DKP total.");};
  const reset=()=>{setLedger(seed);setPicked(initialSelection);setQuery("");setRole("All roles");setOrder("balance");setView("roster");setOpenings(false);setMessage("Demo reset to its starting point.");};
  return <>
    <a className="skip" href="#workspace">Skip to workspace</a>
    <header className="mast"><div className="wrap mast-in"><div className="brand"><img src="./mark.svg" width="37" height="37" alt=""/><strong>Tallykeep</strong><span className="brand-div">/</span><span className="brand-sub">Raid operations</span></div><span className="demo-label"><i/> Portfolio demo</span></div></header>
    <main className="wrap">
      <section className="hero"><div className="hero-copy"><p className="overline"><span className="shortline"/> Officer workspace</p><h1>Raid ledger<span>.</span></h1><p>Track who showed up, award raid points, and see exactly where every point went.</p></div>
         <div className="map-panel"><span className="map-code">FIELD ATLAS &nbsp;/&nbsp; 04</span><Bastion/><span className="map-caption">Fig. 04 &nbsp;·&nbsp; The Glass Bastion</span><i className="corner tl"/><i className="corner br"/></div>
      </section>
      <div className="workspace" id="workspace">
        <section className="panel roster-panel" aria-label="Roster and transaction journal">
         <div className="tabs"><button type="button" aria-pressed={view==="roster"} className={view==="roster"?"active":""} onClick={()=>setView("roster")}><Icon name="rank"/> Roster <span>{roster.length}</span></button><button type="button" aria-pressed={view==="journal"} className={view==="journal"?"active":""} onClick={()=>setView("journal")}><Icon name="log"/> Journal</button></div>
         {view==="roster"?<>
           <div className="panel-intro"><p className="overline">01 / Field roster</p><h2>Guild standings</h2><p>Check the raiders who attended. Ranks follow each member’s point balance.</p></div>
           <a href="#award-panel" className="mobile-jump">Review award ({chosen.length}) ↓</a><div className="filters"><label className="search"><Icon name="search" size={16}/><input type="search" aria-label="Search raiders" placeholder="Search raiders" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Filter by role" value={role} onChange={e=>setRole(e.target.value)}>{["All roles","Tank","Healer","Damage"].map(v=><option key={v}>{v}</option>)}</select><select aria-label="Sort raiders" value={order} onChange={e=>setOrder(e.target.value)}><option value="balance">By balance</option><option value="name">By name</option></select></div>
           <div className="table-head table-line" aria-hidden="true"><span></span><span>#</span><span>Raider</span><span className="role-col">Role</span><span>Balance</span></div>
           <ul className="roster">{members.map(p=><li key={p.id} className={"table-line raider"+(chosen.some(c=>c.id===p.id)?" marked":"")}>
             <input type="checkbox" className="pick" checked={granted.has(p.id)||picked.includes(p.id)} disabled={granted.has(p.id)} aria-label={p.name+(granted.has(p.id)?", already awarded":" attendance")} onChange={()=>selected(p.id)}/>
             <span className="rank">{String(p.rank).padStart(2,"0")}</span><span className="name-cell"><b>{p.name}</b>{granted.has(p.id)&&<small>Credited</small>}</span><span className="role-col"><Badge role={p.role}/></span><strong className="balance">{p.balance.toLocaleString("en-US")} <small>DKP</small></strong>
           </li>)}</ul>
           {!members.length&&<div className="no-results">No raiders match these filters. <button className="text-button" onClick={()=>{setQuery("");setRole("All roles")}}>Clear filters</button></div>}
           <div className="list-foot">{members.length} of {roster.length} raiders shown <span>DKP = raid points</span></div>
         </>:<>
           <div className="panel-intro"><p className="overline">02 / Audit trail</p><h2>Point journal</h2><p>Every credit and deduction has a reason and a list of affected raiders.</p></div>
           <label className="opening"><input type="checkbox" checked={openings} onChange={e=>setOpenings(e.target.checked)}/> Include opening balances</label>
           <ul className="journal">{records.map(e=><li key={e.id}><span className={"event-icon "+(e.delta<0?"spent":"")}><Icon name={e.delta<0?"crystal":e.kind==="Opening"?"log":"plus"} size={18}/></span><div className="event-text"><small>{e.kind} · {e.when}</small><b>{e.title}</b><p>{e.members.map(memberName).join(", ")}</p></div><div className={"delta "+(e.delta<0?"negative":"")}>{e.delta>0?"+":""}{e.delta}<small>DKP each</small></div></li>)}</ul>
         </>}
        </section>
        <aside id="award-panel" className="panel attendance" aria-label="Active raid attendance">
          <div className="attendance-in"><p className="overline"><span className="signal"/> Active raid</p><h2>{raid.name}</h2><p className="subcopy">Attendance reward for the current expedition.</p>
           <div className="reward"><span className="reward-icon"><Icon name="crystal" size={25}/></span><div><strong>+{raid.reward} <small>DKP</small></strong><span>per participant</span></div></div>
           <a className="mobile-back" href="#workspace" onClick={()=>setView("roster")}>↑ Choose raiders</a><div className="selection"><div className="selection-head"><span>Selected raiders</span><b>{chosen.length} / {roster.length}</b></div>
           <p className="selected-names">{chosen.length?chosen.map(c=>c.name).join(" · "):granted.size===roster.length?"All raiders have been credited.":"Check a raider in the roster to add them here."}</p>
           <div className="meter" aria-hidden="true">{roster.map((p,i)=><i key={p.id} className={i<chosen.length?"on":""}/>)}</div></div>
           <div className="sum"><span>Total to award</span><strong>{total} DKP</strong></div>
           <button className="primary" disabled={!chosen.length} onClick={submit}>Award attendance <Icon name="arrow" size={18}/></button>
           <div aria-live="polite" role="status" className={message?"receipt":"receipt empty"}>{message}</div>
           {ledger!==seed&&view!=="journal"&&<button className="text-button receipt-link" onClick={()=>setView("journal")}>View journal <Icon name="arrow" size={14}/></button>}
           </div><p className="sandbox-note"><span>◇</span> Fictional roster. No account or live bot is connected.</p>
         </aside>
      </div>
      <footer><span><strong>Tallykeep</strong> <span className="foot-dot">/</span> Independent portfolio demo</span><button className="text-button reset" onClick={reset}><Icon name="reset" size={14}/> Reset demo</button></footer>
    </main>
  </>;
}
