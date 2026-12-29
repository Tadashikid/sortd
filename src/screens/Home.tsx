import {motion} from 'motion/react';
import {useNavigate} from 'react-router-dom';
import {useStore} from '../store';
import {activityOf,currencyNets,yourDebts} from '../domain/ledger';
import {displayName} from '../domain/demo';
import {fmt,balanceWords} from '../domain/money';
import type {Currency, Expense,Settlement} from '../domain/types';
import {YOU} from '../domain/types';
import {BalancePanel,Button,GroupRow,SectionTitle,Row,Empty,categoryIcon,Icon} from '../components/ui';
export function ExpenseRow({expense,showGroup=false}:{expense:Expense;showGroup?:boolean}){
 const {state}=useStore(),nav=useNavigate(),g=state.groups.find(x=>x.id===expense.gid);if(!g)return null;
 const mine=(expense.paid[YOU]||0)-(expense.shares[YOU]||0),payers=Object.keys(expense.paid).map(id=>displayName(state,id)).join(', ');
 return <Row title={expense.title} detail={(showGroup?g.name+' · ':'')+payers+' paid'} icon={categoryIcon(expense.category)} end={<span className="row-end"><strong className="amount">{fmt(expense.total,g.currency)}</strong><small className={mine>0?'positive':mine<0?'owed':''}>{mine===0?'No balance':fmt(mine,g.currency)+' '+balanceWords(mine)}</small></span>} onClick={()=>nav('/expense/'+expense.id)}/>
}
export function SettlementRow({payment,showGroup=false}:{payment:Settlement;showGroup?:boolean}){
 const{state}=useStore(),nav=useNavigate(),g=state.groups.find(x=>x.id===payment.gid);if(!g)return null;return <Row title={displayName(state,payment.from)+' paid '+(payment.to===YOU?'you':displayName(state,payment.to))} detail={(showGroup?g.name+' · ':'')+'Settlement'} icon="settle" end={<span className="row-end"><strong className="amount">{fmt(payment.amount,g.currency)}</strong><small className="positive">SORTD</small></span>} onClick={()=>nav('/group/'+g.id)}/>
}
export default function Home(){
 const{state,showModal,closeModal}=useStore(),nav=useNavigate(),balances=currencyNets(state);
 let values=Object.entries(balances) as [Currency,number][];
 values.sort(([a],[b])=>a===state.profile.currency?-1:b===state.profile.currency?1:a.localeCompare(b));if(!values.length)values=[[state.profile.currency,0]];
 const recent=activityOf(state).slice(0,3);
 function addExpense(){
  if(!state.groups.length){nav('/groups/new');return}
  showModal({title:'Add expense',content:<div className="group-picker"><p className="small muted">Choose a group</p>{state.groups.map(g=><Row key={g.id} title={g.name} detail={g.members.length+(g.members.length===1?' member':' members')} initial={g.name} onClick={()=>{closeModal();nav('/group/'+g.id+'/add')}}/>)}<Button variant="text" icon="plus" onClick={()=>{closeModal();nav('/groups/new')}}>New group</Button></div>})
 }
 return <><div className="screen-heading home-heading"><h1 className="wordmark">Sortd</h1></div><BalancePanel values={values} label="Your balance" pendingCurrencies={state.groups.filter(g=>yourDebts(state,g).length>0).map(g=>g.currency)}/><Button className="home-add" icon="plus" onClick={addExpense}>Add expense</Button>
 <section className="section"><SectionTitle action={<Button variant="text" onClick={()=>nav('/groups')}>See all<Icon name="chevron" size={16}/></Button>}>Your groups</SectionTitle><motion.div layout className="inset-list home-groups">{state.groups.length?state.groups.slice(0,4).map(group=><GroupRow group={group} key={group.id}/>):<Empty text="No groups yet." label="Create one" action={()=>nav('/groups/new')}/>}</motion.div></section><section className="section"><SectionTitle>Recent activity</SectionTitle><div className="inset-list home-activity">{recent.length?recent.map(e=>e.type==='expense'?<ExpenseRow key={e.id} expense={e} showGroup/>:<SettlementRow key={e.id} payment={e} showGroup/>):<Empty text="No activity yet." label="Start a group" action={()=>nav('/groups/new')}/>}</div></section></>
}

