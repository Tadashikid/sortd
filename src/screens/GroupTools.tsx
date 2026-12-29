import {useMemo,useState} from 'react';
import {motion} from 'motion/react';
import {useNavigate,useParams} from 'react-router-dom';
import {useStore} from '../store';
import {displayName,handle,newCode,normalizeHandle} from '../domain/demo';
import {expensesOf,settlementsOf,net} from '../domain/ledger';
import {fmt} from '../domain/money';
import {YOU,type Group,type State} from '../domain/types';
import {Avatar,BottomActions,Button,Empty,Field,Icon,IconButton,Row,SectionTitle,Switch} from '../components/ui';
import {ExpenseRow} from './Home';
export async function copyText(value:string){
 try{await navigator.clipboard.writeText(value);return true}catch{
 const a=document.createElement('textarea');a.value=value;a.style.position='fixed';a.style.opacity='0';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();return ok
 }
}
export function inviteLink(g:Group){const u=new URL(location.href);u.hash='/groups/join?code='+g.code;return u.href}
export function exportCSV(s:State,g:Group){
 const quote=(v:unknown)=>'"'+String(v??'').replace(/"/g,'""').replace(/^\s*[-=+@]/,"'$&")+'"';
 const rows:unknown[][]=[['Type','Date','Title','Currency','Total','Paid by','Shares / recipient','Category','Note']];
 for(const e of expensesOf(s,g.id))rows.push(['Expense',e.date,e.title,g.currency,(e.total/100).toFixed(2),Object.entries(e.paid).map(([id,v])=>displayName(s,id)+': '+(v/100).toFixed(2)).join('; '),Object.entries(e.shares).map(([id,v])=>displayName(s,id)+': '+(v/100).toFixed(2)).join('; '),e.category,e.note]);
 for(const p of settlementsOf(s,g.id))rows.push(['Settlement',p.date,'Payment',g.currency,(p.amount/100).toFixed(2),displayName(s,p.from),displayName(s,p.to),'','']);
 const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=g.name.replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'-expenses.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
export function Invite(){
 const{gid=''}=useParams(),{state,update,toast,showModal,closeModal}=useStore(),nav=useNavigate(),g=state.groups.find(x=>x.id===gid);
 const[query,setQuery]=useState(''),[selected,setSelected]=useState('');
 if(!g)return <Empty text="Group not found." label="Home" action={()=>nav('/home')}/>;
 const q=normalizeHandle(query),matches=q?state.people.filter(p=>p.id!==YOU&&(p.username.includes(q)||p.name.toLowerCase().includes(q))).sort((a,b)=>Number(b.username===q)-Number(a.username===q)||Number(b.username.startsWith(q))-Number(a.username.startsWith(q))):state.people.filter(p=>p.id!==YOU&&!g.members.includes(p.id)).slice(0,5);
 const exact=matches.find(p=>p.username===q&&!g.members.includes(p.id)),person=matches.find(p=>p.id===selected&&!g.members.includes(p.id))||exact;
 async function copy(value:string,message:string){if(await copyText(value))toast(message);else showModal({title:'Copy this text',content:<><textarea className="control" readOnly value={value}/><Button onClick={closeModal}>Close</Button></>})}
 return <><div className="screen-heading"><h1>Invite to {g.name}</h1><p className="muted">Find friends by username or share a code.</p></div><section><SectionTitle>Add a person</SectionTitle><div className="search-field"><Icon name="search"/><input aria-label="Search username" type="search" placeholder="e.g. @tara.s" value={query} onChange={e=>{setQuery(e.target.value);setSelected('')}} autoCapitalize="none" spellCheck={false}/></div><p className="field-hint">Local demo directory · Results update as you type.</p><p className="kicker section">{q?'Matching users':'Suggested people'}</p><div className="directory-list">{matches.length?matches.map(p=><Row key={p.id} avatar={p.id} title={p.name} detail={'@'+p.username} end={g.members.includes(p.id)?<small className="muted">In group</small>:<Icon name={person?.id===p.id?'check':'plus'}/>} onClick={g.members.includes(p.id)?undefined:()=>{setSelected(p.id);setQuery('@'+p.username)}}/>):<Empty text="No matching demo users." label="Copy invite link" action={()=>void copy(inviteLink(g),'Invite link copied.')}/>}</div><Button disabled={!person} className="section" onClick={()=>{if(!person)return;update(s=>{const x=s.groups.find(x=>x.id===gid)!;if(!x.members.includes(person.id))x.members.push(person.id)});setQuery('');setSelected('');toast(person.name+' added.')}}>{person?'Add '+person.name:'Add person'}</Button></section>
 <section className="section"><SectionTitle>Members</SectionTitle>{g.members.map(id=><Row key={id} avatar={id} title={displayName(state,id)} detail={'@'+handle(state,id)} end={id===YOU?<small className="muted">You</small>:undefined}/>)}</section>
 <section className="section"><SectionTitle>Invite code</SectionTitle><div className="invite-code"><span>{g.code}</span><IconButton icon="copy" label="Copy invite code" onClick={()=>void copy(g.code,'Invite code copied.')}/></div><Button variant="text" icon="reset" onClick={()=>{update(s=>s.groups.find(x=>x.id===gid)!.code=newCode(s));toast('New code created.')}}>Make new code</Button><p className="field-hint">Codes are local to this prototype.</p></section><section className="section"><SectionTitle>Share invite</SectionTitle><div className="button-stack"><Button variant="outline" icon="link" onClick={()=>void copy(inviteLink(g),'Invite link copied.')}>Copy link</Button><a className="button outline" href={'https://wa.me/?text='+encodeURIComponent('Join '+g.name+' on Sortd. Code: '+g.code+'\n'+inviteLink(g))} target="_blank" rel="noopener noreferrer"><Icon name="chat"/>Share on WhatsApp</a></div></section></>
}
export function GroupSettings(){
 const{gid=''}=useParams(),{state,update,confirm,toast}=useStore(),nav=useNavigate(),g=state.groups.find(x=>x.id===gid),[name,setName]=useState(g?.name||''),[error,setError]=useState('');
 if(!g)return <Empty text="Group not found." label="Groups" action={()=>nav('/groups')}/>;
 return <><div className="screen-heading"><h1>Group settings</h1><p className="muted">{g.name} · {g.currency}</p></div><form className="form-stack" onSubmit={e=>{e.preventDefault();if(!name.trim()){setError('Enter a group name.');return}update(s=>s.groups.find(x=>x.id===gid)!.name=name.trim());toast('Group renamed.')}}><Field label="Group name" id="group-name" error={error}><input id="group-name" maxLength={50} value={name} onChange={e=>{setName(e.target.value);setError('')}}/></Field><Button type="submit">Save name</Button></form><section className="section"><SectionTitle>Balances</SectionTitle><Switch label="Simplify debts" detail="Combine balances to reduce the number of payments." checked={g.simplify} onChange={v=>{update(s=>s.groups.find(x=>x.id===gid)!.simplify=v);toast(v?'Debts simplified.':'Original debts restored.')}}/></section><section className="section"><SectionTitle action={<Button variant="text" onClick={()=>nav('/group/'+gid+'/invite')}>Invite</Button>}>Members</SectionTitle>{g.members.map(id=>{const n=net(state,g)[id]||0;return <Row key={id} avatar={id} title={displayName(state,id)} detail={fmt(n,g.currency)+(n>0?' is owed':n<0?' owes':' settled')} end={id===YOU?<small>You</small>:<IconButton label={'Remove '+displayName(state,id)} icon="trash" onClick={()=>confirm('Remove '+displayName(state,id)+'?',n?displayName(state,id)+' has an outstanding balance of '+fmt(n,g.currency)+'. Past expenses and balances will be retained.':'They will no longer appear in new expenses.','Remove member',()=>{update(s=>{const x=s.groups.find(x=>x.id===gid)!;x.members=x.members.filter(m=>m!==id)});toast('Member removed.')})}/>}/>})}</section><section className="section"><Button variant="outline" icon="trash" onClick={()=>confirm('Delete group?','All expenses and payments in '+g.name+' will be deleted from this browser.','Delete group',()=>{update(s=>{s.groups=s.groups.filter(x=>x.id!==gid);s.expenses=s.expenses.filter(x=>x.gid!==gid);s.settlements=s.settlements.filter(x=>x.gid!==gid);if(s.ui.draft?.gid===gid)s.ui.draft=null;if(s.ui.scan?.gid===gid)s.ui.scan=null;if(s.ui.receipt?.gid===gid)s.ui.receipt=null});nav('/groups');toast('Group deleted.')})}>Delete group</Button></section></>
}
export function SearchExpenses(){
 const{gid=''}=useParams(),{state}=useStore(),nav=useNavigate(),[q,setQ]=useState(''),g=state.groups.find(x=>x.id===gid);
 if(!g)return <Empty text="Group not found." label="Home" action={()=>nav('/home')}/>;
 const matches=expensesOf(state,gid).filter(e=>[e.title,e.category,...Object.keys(e.paid).map(id=>displayName(state,id))].join(' ').toLowerCase().includes(q.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date));
 return <><div className="screen-heading"><h1>Search expenses</h1><p className="muted">{g.name}</p></div><div className="search-field"><Icon name="search"/><input type="search" aria-label="Search expenses" value={q} onChange={e=>setQ(e.target.value)} placeholder="Title, payer or category"/></div><div className="section">{matches.length?matches.map(e=><ExpenseRow expense={e} key={e.id}/>):<Empty text="No matching expenses." label="Clear search" action={()=>setQ('')}/>}</div></>
}
function Bars({values,currency}:{values:[string,number][];currency:Group['currency']}){
 const max=Math.max(1,...values.map(([,v])=>v)),tones=['coral','gold','sky','mint','ink'];
 return <div className="chart-list">{values.map(([k,v],i)=><div className="chart-row" data-tone={tones[i%tones.length]} key={k}><div><span>{k}</span><strong>{fmt(v,currency)}</strong></div><svg viewBox="0 0 300 13" preserveAspectRatio="none" role="img" aria-label={k+' '+fmt(v,currency)}><rect className="bar-track" width="300" height="13" rx="4"/><motion.rect className="bar-value" initial={{width:0}} animate={{width:v/max*300}} transition={{duration:.65,delay:i*.04,ease:'easeOut'}} height="13" rx="4"/></svg></div>)}</div>
}
export function Charts(){
 const{gid=''}=useParams(),{state,toast}=useStore(),nav=useNavigate(),g=state.groups.find(x=>x.id===gid);
 if(!g)return <Empty text="Group not found." label="Home" action={()=>nav('/home')}/>;
 const expenses=expensesOf(state,gid),byCategory:Record<string,number>={},byMonth:Record<string,number>={};
 for(const e of expenses){byCategory[e.category]=(byCategory[e.category]||0)+e.total;const m=e.date.slice(0,7);byMonth[m]=(byMonth[m]||0)+e.total}
 return <><div className="screen-heading"><p className="kicker">{g.name}</p><h1>Spending breakdown</h1></div><div className="review-total"><span>Total expenses</span><strong className="display">{fmt(expenses.reduce((n,e)=>n+e.total,0),g.currency)}</strong><small>{expenses.length} expenses</small></div><section className="section"><SectionTitle>By category</SectionTitle>{expenses.length?<Bars values={Object.entries(byCategory).sort((a,b)=>b[1]-a[1])} currency={g.currency}/>:<Empty text="No expenses yet." label="Add expense" action={()=>nav('/group/'+gid+'/add')}/>}</section><section className="section"><SectionTitle>By month</SectionTitle><Bars values={Object.entries(byMonth).sort().map(([m,v])=>[new Date(m+'-01T12:00:00').toLocaleDateString('en-IN',{month:'short',year:'numeric'}),v])} currency={g.currency}/></section><BottomActions><Button icon="export" onClick={()=>{exportCSV(state,g);toast('CSV exported.')}}>Export CSV</Button></BottomActions></>
}

