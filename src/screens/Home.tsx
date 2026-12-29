import {motion} from 'motion/react';
import {useNavigate} from 'react-router-dom';
import {useStore} from '../store';
import {activityOf,currencyNets,yourDebts} from '../domain/ledger';
import {displayName} from '../domain/demo';
import {fmt,dateText,dateAgo,balanceWords} from '../domain/money';
import type {Currency, Expense,Settlement} from '../domain/types';
import {YOU} from '../domain/types';
import {BalancePanel,BottomActions,Button,GroupRow,SectionTitle,Row,Empty,categoryIcon,Icon} from '../components/ui';
export function ExpenseRow({expense,showGroup=false}:{expense:Expense;showGroup?:boolean}){
 const {state}=useStore(),nav=useNavigate(),g=state.groups.find(x=>x.id===expense.gid);if(!g)return null;
 const mine=(expense.paid[YOU]||0)-(expense.shares[YOU]||0),payers=Object.keys(expense.paid).map(id=>displayName(state,id)).join(', ');
 return <Row title={expense.title} detail={(showGroup?g.name+' · ':'')+payers+' paid'} icon={categoryIcon(expense.category)} end={<span className="row-end"><strong className="amount">{fmt(expense.total,g.currency)}</strong><small className={mine>0?'positive':''}>{mine===0?'No balance':fmt(mine,g.currency)+' '+balanceWords(mine)}</small></span>} onClick={()=>nav('/expense/'+expense.id)}/>
}
export function SettlementRow({payment,showGroup=false}:{payment:Settlement;showGroup?:boolean}){
 const{state}=useStore(),nav=useNavigate(),g=state.groups.find(x=>x.id===payment.gid);if(!g)return null;return <Row title={displayName(state,payment.from)+' paid '+(payment.to===YOU?'you':displayName(state,payment.to))} detail={(showGroup?g.name+' · ':'')+'Settlement'} icon="settle" end={<span className="row-end"><strong className="amount">{fmt(payment.amount,g.currency)}</strong><small className="positive">SORTD</small></span>} onClick={()=>nav('/group/'+g.id)}/>
}
export default function Home(){
 const{state}=useStore(),nav=useNavigate(),balances=currencyNets(state);
 let values=Object.entries(balances) as [Currency,number][];
 values.sort(([a],[b])=>a===state.profile.currency?-1:b===state.profile.currency?1:a.localeCompare(b));if(!values.length)values=[[state.profile.currency,0]];
 const recent=activityOf(state).slice(0,3),unsettled=state.groups.filter(g=>yourDebts(state,g).length>0).length;
 return <><div className="home-intro"><div><p className="kicker">Overview</p><h1>Your balances</h1></div><span className="today">{dateText(dateAgo(),true)}</span></div><BalancePanel values={values} label="Across your groups" pendingCurrencies={state.groups.filter(g=>yourDebts(state,g).length>0).map(g=>g.currency)}/><div className="quick-summary"><span><Icon name="group" size={17}/>{state.groups.length} groups</span><span><Icon name="settle" size={17}/>{unsettled} to settle</span></div>
 <section className="section"><SectionTitle action={<Button variant="text" onClick={()=>nav('/groups')}>See all<Icon name="chevron" size={16}/></Button>}>Your groups</SectionTitle><motion.div layout className="rows">{state.groups.length?state.groups.slice(0,4).map(group=><GroupRow group={group} key={group.id}/>):<Empty text="No groups yet." label="Create one" action={()=>nav('/groups/new')}/>}</motion.div><Button variant="text" className="join-link" icon="link" onClick={()=>nav('/groups/join')}>Join with code</Button></section><section className="section"><SectionTitle>Recent activity</SectionTitle>{recent.length?recent.map(e=>e.type==='expense'?<ExpenseRow key={e.id} expense={e} showGroup/>:<SettlementRow key={e.id} payment={e} showGroup/>):<Empty text="No activity yet." label="Start a group" action={()=>nav('/groups/new')}/>}</section><BottomActions fixed><Button icon="plus" onClick={()=>nav('/groups/new')}>New group</Button></BottomActions></>
}

