import {useState} from 'react';
import {motion,useReducedMotion} from 'motion/react';
import {useNavigate,useParams} from 'react-router-dom';
import {useStore} from '../store';
import {yourDebts} from '../domain/ledger';
import {displayName} from '../domain/demo';
import {dateAgo,dateText,fmt,moneyInput,parseMoney,symbol,uid,MAX_CENTS} from '../domain/money';
import {YOU} from '../domain/types';
import {Button,BottomActions,Empty,Field,Icon} from '../components/ui';
export default function Settle(){
 const{gid=''}=useParams(),{state,update,toast}=useStore(),nav=useNavigate(),g=state.groups.find(x=>x.id===gid),reduce=useReducedMotion();
 const options=g?yourDebts(state,g):[],[selected,setSelected]=useState(0),[amount,setAmount]=useState(options[0]?moneyInput(Math.min(options[0].amount,MAX_CENTS)):'');
 if(!g)return <Empty text="Group not found." label="Home" action={()=>nav('/home')}/>;
 const receipt=state.ui.receipt?.gid===gid?state.settlements.find(x=>x.id===state.ui.receipt?.sid):undefined;
 if(receipt)return <><div className="screen-heading"><h1>Payment recorded</h1></div><motion.div className="receipt" initial={{scale:reduce?1:.96,opacity:0}} animate={{scale:1,opacity:1}} transition={{type:'spring',stiffness:300,damping:24}}><p className="kicker center">{g.name} · Receipt</p><div className="display center">{fmt(receipt.amount,g.currency)}</div><div className="summary-line"><span>From</span><strong>{displayName(state,receipt.from)}</strong></div><div className="summary-line"><span>To</span><strong>{displayName(state,receipt.to)}</strong></div><div className="summary-line"><span>Date</span><strong>{dateText(receipt.date)}</strong></div><motion.div className="stamp" initial={{opacity:0,scale:reduce?1:1.6,rotate:-7}} animate={{opacity:1,scale:1,rotate:-7}} transition={{delay:.18,type:'spring',stiffness:380,damping:18}}>SORTD</motion.div></motion.div><p className="notice section"><Icon name="check"/>Balances updated. No money was transferred.</p><BottomActions><Button onClick={()=>{update(s=>s.ui.receipt=null);nav('/group/'+gid)}}>Done</Button></BottomActions></>;
 if(!options.length)return <><h1>Settle up</h1><div className="section"><Empty text="You have no outstanding payments." label="Return to group" action={()=>nav('/group/'+gid)}/></div></>;
 const current=options[Math.min(selected,options.length-1)],v=parseMoney(amount),valid=v!==null&&v>0&&v<=current.amount;
 return <><div className="screen-heading"><h1>Settle up</h1></div><form className="form-stack" onSubmit={e=>{e.preventDefault();if(!valid||v===null)return;const id=uid();update(s=>{s.settlements.push({...current,id,gid,amount:v,date:dateAgo()});s.ui.receipt={gid,sid:id}});toast('Payment recorded.')}}><Field label="Who is involved?" id="settle-person"><select id="settle-person" value={selected} onChange={e=>{const i=Number(e.target.value);setSelected(i);setAmount(moneyInput(Math.min(options[i].amount,MAX_CENTS)))}}>{options.map((x,i)=><option key={i} value={i}>{x.from===YOU?'You pay '+displayName(state,x.to):displayName(state,x.from)+' pays you'}</option>)}</select></Field><Field label={'Payment amount · '+g.currency} id="settle-amount" error={valid?undefined:'Enter a positive amount up to '+fmt(current.amount,g.currency)+'.'}><div className="big-input"><span>{symbol(g.currency)}</span><input type="text" inputMode="decimal" id="settle-amount" value={amount} onChange={e=>setAmount(e.target.value)}/></div></Field><p className="muted small">Outstanding: {fmt(current.amount,g.currency)}</p><p className="field-hint">Records the payment locally. No money is transferred.</p><BottomActions><Button type="submit" disabled={!valid}>Mark as paid</Button></BottomActions></form></>
}

