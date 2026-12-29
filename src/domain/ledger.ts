import {YOU,type AmountMap,type Debt,type Expense,type Group,type State,type ExpenseDraft,type ScanDraft} from './types';
import {equal,proportional,parseMoney,sum,moneyInput,dateAgo,MAX_CENTS} from './money';
export const expensesOf=(s:State,gid:string)=>s.expenses.filter(x=>x.gid===gid);
export const settlementsOf=(s:State,gid:string)=>s.settlements.filter(x=>x.gid===gid);
export const membersIncludingHistory=(s:State,g:Group)=>[...new Set([...g.members,...expensesOf(s,g.id).flatMap(e=>[...Object.keys(e.paid),...Object.keys(e.shares)]),...settlementsOf(s,g.id).flatMap(x=>[x.from,x.to])])];
export function net(s:State,g:Group):AmountMap{
 const values=Object.fromEntries(membersIncludingHistory(s,g).map(id=>[id,0]));
 for(const e of expensesOf(s,g.id)){for(const [id,v] of Object.entries(e.paid))values[id]=(values[id]||0)+v;for(const [id,v] of Object.entries(e.shares))values[id]=(values[id]||0)-v}
 for(const p of settlementsOf(s,g.id)){values[p.from]=(values[p.from]||0)+p.amount;values[p.to]=(values[p.to]||0)-p.amount}
 return values;
}
export function debtsFromNet(values:AmountMap,order=Object.keys(values)):Debt[]{
 const d=order.filter(id=>values[id]<0).map(id=>({id,v:-values[id]})),c=order.filter(id=>values[id]>0).map(id=>({id,v:values[id]}));
 const out:Debt[]=[];let i=0,j=0;
 while(i<d.length&&j<c.length){const a=d[i],b=c[j],amount=Math.min(a.v,b.v);if(amount>0)out.push({from:a.id,to:b.id,amount});a.v-=amount;b.v-=amount;if(!a.v)i++;if(!b.v)j++}return out
}
export function debts(s:State,g:Group):Debt[]{
 const ids=membersIncludingHistory(s,g);
 if(g.simplify)return debtsFromNet(net(s,g),ids);
 const ledger=new Map<string,number>();
 function put(from:string,to:string,amount:number){const[a,b]=[from,to].sort(),k=a+'|'+b;ledger.set(k,(ledger.get(k)||0)+(from===a?amount:-amount))}
 for(const e of expensesOf(s,g.id)){const n=Object.fromEntries(ids.map(id=>[id,(e.paid[id]||0)-(e.shares[id]||0)]));for(const d of debtsFromNet(n,ids))put(d.from,d.to,d.amount)}
 function edges(){return [...ledger.entries()].filter(([,v])=>v!==0).map(([k,v])=>{const[a,b]=k.split('|');return {from:v>0?a:b,to:v>0?b:a,amount:Math.abs(v)}})}
 function pathBetween(from:string,to:string):Debt[]|null{
   const queue:{id:string;path:Debt[]}[]=[{id:from,path:[]}],seen=new Set([from]),lines=edges();
   while(queue.length){const {id,path}=queue.shift()!;if(id===to)return path;for(const edge of lines.filter(x=>x.from===id)){if(!seen.has(edge.to)){seen.add(edge.to);queue.push({id:edge.to,path:[...path,edge]})}}}return null
 }
 for(const p of settlementsOf(s,g.id)){let left=p.amount;while(left>0){const path=pathBetween(p.from,p.to);if(!path?.length)break;const amount=Math.min(left,...path.map(e=>e.amount));for(const e of path)put(e.to,e.from,amount);left-=amount}while(left>0){const lines=edges(),out=lines.find(e=>e.from===p.from),incoming=lines.find(e=>e.to===p.to);if(!out||!incoming)break;const amount=Math.min(left,out.amount,incoming.amount);put(out.to,out.from,amount);put(incoming.to,incoming.from,amount);if(incoming.from!==out.to)put(incoming.from,out.to,amount);left-=amount}if(left)put(p.to,p.from,left)}
 if(settlementsOf(s,g.id).length&&Object.values(net(s,g)).every(v=>v===0))return [];
 return edges();
}
export const yourDebts=(s:State,g:Group)=>debts(s,g).filter(d=>d.from===YOU||d.to===YOU);
export const currencyNets=(s:State)=>s.groups.reduce<Partial<Record<Group['currency'],number>>>((acc,g)=>{acc[g.currency]=(acc[g.currency]||0)+(net(s,g)[YOU]||0);return acc},{});
export const activityOf=(s:State,g?:Group)=>[
 ...(g?expensesOf(s,g.id):s.expenses).map(x=>({...x,type:'expense' as const})),
 ...(g?settlementsOf(s,g.id):s.settlements).map(x=>({...x,type:'settlement' as const}))
].sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
export function makeDraft(s:State,g:Group,e?:Expense):ExpenseDraft{
 const ids=e?membersIncludingHistory(s,g):g.members;
 const paid=e?Object.keys(e.paid):[YOU],included=e?Object.keys(e.shares):[...g.members];
 return {key:e?'edit:'+e.id:'add:'+g.id,gid:g.id,eid:e?.id||null,step:1,amount:e?moneyInput(e.total):'',title:e?.title||'',paid,paidValues:e?Object.fromEntries(Object.entries(e.paid).map(([id,v])=>[id,moneyInput(v)])):{},included,split:e&&e.split!=='Equal'&&!e.splitInputs?'Exact':e?.split||'Equal',exact:e?.splitInputs?.exact||(e?Object.fromEntries(Object.entries(e.shares).map(([id,v])=>[id,moneyInput(v)])):{}),percent:e?.splitInputs?.percent||{},weights:e?.splitInputs?.weights||Object.fromEntries(ids.map(id=>[id,'1'])),category:e?.category||'Food',date:e?.date||dateAgo(),note:e?.note||''};
}
export const allowedDraftIds=(s:State,g:Group,d:ExpenseDraft)=>d.eid?membersIncludingHistory(s,g):g.members;
export function paidFor(d:ExpenseDraft,ids:string[]):AmountMap|null{
 const t=parseMoney(d.amount);if(t===null||t<=0||!d.paid.length||d.paid.some(id=>!ids.includes(id)))return null;
 if(d.paid.length===1)return {[d.paid[0]]:t};
 const out=Object.fromEntries(d.paid.map(id=>[id,parseMoney(d.paidValues[id]||'')]));
 if(Object.values(out).some(v=>v===null||v<=0))return null;
 const values=out as AmountMap;return sum(values)===t?values:null
}
export function splitFor(d:ExpenseDraft,allowed:string[]):AmountMap|null{
 const t=parseMoney(d.amount),ids=allowed.filter(id=>d.included.includes(id));if(t===null||t<=0||!ids.length)return null;
 if(d.split==='Equal')return equal(t,ids);
 if(d.split==='Exact'||d.split==='Percent'){
   const values=Object.fromEntries(ids.map(id=>[id,parseMoney((d.split==='Exact'?d.exact:d.percent)[id]||'')]));
   if(Object.values(values).some(v=>v===null||v<0))return null;
   const m=values as AmountMap;if(d.split==='Exact')return sum(m)===t?m:null;
   return sum(m)===10000?proportional(t,ids,m):null;
 }
 const weights=Object.fromEntries(ids.map(id=>[id,/^\d{1,6}$/.test(d.weights[id]||'')?Number(d.weights[id]):0]));
 if(Object.values(weights).some(v=>v<=0))return null;return proportional(t,ids,weights)
}
export function calculateBill(s:ScanDraft,g:Group){
 const ids=[...new Set([...g.members,...s.items.flatMap(x=>x.members)])],base:AmountMap=Object.fromEntries(ids.map(id=>[id,0]));
 let subtotal=0,valid=s.items.length>0;
 for(const item of s.items){const price=parseMoney(item.price);if(price===null||price<=0||!item.members.length||!item.name.trim()){valid=false;continue}subtotal+=price;for(const[id,v]of Object.entries(equal(price,ids.filter(id=>item.members.includes(id)))))base[id]+=v}
 const tax=parseMoney(s.tax),tip=parseMoney(s.tip);if(tax===null||tip===null)valid=false;
 const t=proportional(tax||0,ids,base),p=proportional(tip||0,ids,base),shares=Object.fromEntries(ids.filter(id=>base[id]>0).map(id=>[id,base[id]+(t[id]||0)+(p[id]||0)]));
 const total=subtotal+(tax||0)+(tip||0);return {subtotal,total,shares,valid:valid&&subtotal>0&&total<=MAX_CENTS&&!!s.title.trim()&&!!s.payer&&sum(shares)===total};
}

