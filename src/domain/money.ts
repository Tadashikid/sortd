import type { AmountMap, Currency } from './types';
export const MAX_CENTS=99_999_999_999;
export const sum = (map:AmountMap) => Object.values(map).reduce((a,b)=>a+b,0);
export const fmt = (cents:number, currency:Currency='INR') => new Intl.NumberFormat(currency==='INR'?'en-IN':'en-US',{style:'currency',currency,currencyDisplay:'narrowSymbol',minimumFractionDigits:2,maximumFractionDigits:2}).format(Math.abs(cents)/100);
export const symbol = (currency:Currency) => currency==='USD'?'$':'₹';
export const moneyInput = (cents:number) => (cents/100).toFixed(2);
export function parseMoney(raw:string):number|null {
 const value=raw.trim();
 if(!/^\d+(?:\.\d{0,2})?$/.test(value))return null;
 const [whole,fraction='']=value.split('.');
 const n=Number(whole)*100+Number((fraction+'00').slice(0,2));
 return Number.isSafeInteger(n)&&n>=0&&n<=MAX_CENTS?n:null;
}
export function equal(total:number,ids:string[]):AmountMap {
 if(!ids.length)return {};
 const q=Math.floor(total/ids.length),r=total%ids.length;
 return Object.fromEntries(ids.map((id,i)=>[id,q+(i<r?1:0)]));
}
export function proportional(total:number,ids:string[],weights:AmountMap):AmountMap{
 const w=ids.reduce((a,id)=>a+(weights[id]||0),0);
 if(!w)return equal(total,ids);
 const values:AmountMap={};let used=0;
 for(const id of ids){values[id]=Number(BigInt(total)*BigInt(weights[id]||0)/BigInt(w));used+=values[id]}
 // Deterministic remainder allocation in member order, not floating-point arithmetic.
 for(let i=0;used<total;i=(i+1)%ids.length){const id=ids[i];if((weights[id]||0)>0){values[id]++;used++}}
 return values;
}
export const balanceWords=(n:number)=>n>0?'owes you':n<0?'you owe':'settled up';
export const dateAgo=(days=0)=>{const d=new Date();d.setDate(d.getDate()-days);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
export const dateText=(s:string,short=false)=>{const d=new Date(s+'T12:00:00');return Number.isNaN(d.getTime())?s:d.toLocaleDateString('en-IN',short?{day:'numeric',month:'short'}:{day:'numeric',month:'long',year:'numeric'})};
export const dayHeading=(s:string)=>s===dateAgo()?'Today':s===dateAgo(1)?'Yesterday':dateText(s);
export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2,8);

