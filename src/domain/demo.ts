import {type State,type Group,type Person,type Expense,type Category,type Currency,type Palette,YOU} from './types';
import {dateAgo,equal} from './money';
export const STORAGE_KEY='sortd.v1';
export const directory:Person[]=[
 {id:YOU,name:'You',username:'you'},{id:'raj',name:'Raj',username:'raj'},{id:'priya',name:'Priya',username:'priya'},{id:'neha',name:'Neha',username:'neha'},{id:'arjun',name:'Arjun',username:'arjun'},{id:'meera',name:'Meera',username:'meera'},
 {id:'demo-tara',name:'Tara',username:'tara.s'},{id:'demo-dev',name:'Dev',username:'devk'},{id:'demo-aditi',name:'Aditi',username:'aditi'},{id:'demo-raj',name:'Raj',username:'raj.m'},{id:'demo-vikram',name:'Vikram',username:'vikram'}
];
export function seed():State{
 const groups:Group[]=[
 {id:'goa',name:'Goa Trip',currency:'INR',members:['you','raj','priya','neha','arjun','meera'],simplify:true,code:'482913',icon:'plane'},
 {id:'flat',name:'Flat 302',currency:'INR',members:['you','raj','neha'],simplify:false,code:'395814',icon:'flat'},
 {id:'friday',name:'Friday Dinners',currency:'INR',members:['you','priya','arjun'],simplify:true,code:'628407',icon:'dinner'},
 {id:'bali',name:'Bali 2027',currency:'USD',members:['you','meera'],simplify:true,code:'739105',icon:'globe'}];
 const rows:[string,string,number,string,number,Category][]=[
 ['goa','Airbnb deposit',720000,'you',12,'Stay'],['goa','Airport cab',168000,'raj',9,'Transport'],['goa','Beach cafe lunch',234000,'priya',8,'Food'],['goa','Scooter rentals',180000,'arjun',8,'Transport'],['goa','Seafood dinner',316500,'you',7,'Food'],['goa','Groceries for villa',94500,'neha',6,'Groceries'],['goa','Sunset boat ride',270000,'meera',5,'Entertainment'],['goa','Breakfast at Anjuna',112000,'you',4,'Food'],['goa','Return cab',144000,'raj',2,'Transport'],
 ['flat','November electricity',186400,'raj',48,'Utilities'],['flat','Wi-Fi subscription',99900,'you',34,'Utilities'],['flat','Kitchen groceries',243800,'neha',27,'Groceries'],['flat','Cleaning supplies',58800,'you',15,'Groceries'],['flat','Water bill',72000,'raj',11,'Utilities'],['flat','Gas cylinder',89200,'you',3,'Utilities'],
 ['friday','Burgers & fries',145000,'you',40,'Food'],['friday','Cinema tickets',112500,'arjun',32,'Entertainment'],['friday','Pizza night',186000,'priya',23,'Food'],['friday','Coffee & dessert',87500,'you',16,'Food'],['friday','Dinner at Church Street',210800,'priya',1,'Food'],
 ['bali','Villa reservation',18500,'you',52,'Stay'],['bali','Airport transfer deposit',4200,'meera',35,'Transport'],['bali','Surf lesson deposit',6400,'you',21,'Entertainment'],['bali','Travel SIM reservation',1800,'meera',10,'Other'],['bali','Temple tour deposit',3800,'you',0,'Entertainment']];
 const expenses:Expense[]=rows.map(([gid,title,total,payer,days,category],i)=>({id:'e'+(i+1),gid,title,total,paid:{[payer]:total},shares:equal(total,groups.find(g=>g.id===gid)!.members),split:'Equal',category,date:dateAgo(days),note:i===0?'Deposit for six people.':'',history:[{label:'Expense added',by:payer,at:dateAgo(days)}]}));
 return {version:1,people:directory.map(x=>({...x})),groups,expenses,settlements:[],profile:{name:'You',username:'you',currency:'INR',theme:'light',palette:'riviera',paletteRevision:3},auth:false,ui:{groupTabs:{},draft:null,scan:null,receipt:null}}
}
export const normalizeHandle=(x:string)=>x.trim().replace(/^@/,'').toLowerCase();
export const validHandle=(x:string)=>/^[a-z0-9][a-z0-9._]{2,23}$/.test(x);
export function handleProblem(s:State,x:string){const h=normalizeHandle(x);return !validHandle(h)?'Use 3–24 letters, numbers, periods or underscores.':s.people.some(p=>p.id!==YOU&&p.username===h)?'That username is already taken.':''}
export function newCode(s:State){let c:string;do{c=String(Math.floor(100000+Math.random()*900000))}while(s.groups.some(g=>g.code===c));return c}
export function displayName(s:State,id:string){return id===YOU?'You':s.people.find(p=>p.id===id)?.name||'Former member'}
export const handle=(s:State,id:string)=>id===YOU?s.profile.username:s.people.find(p=>p.id===id)?.username||'';
export const currencies:Currency[]=['INR','USD'];
export const palettes:Palette[]=['riviera','blue','forest','copper'];
export function load():State{
 try{
 const r=localStorage.getItem(STORAGE_KEY);if(!r)return seed();
 const s=JSON.parse(r) as State;if(!s||s.version!==1||!Array.isArray(s.expenses)||!Array.isArray(s.groups)||!s.profile||!s.ui)return seed();
 s.people??=[];s.settlements??=[];s.ui.groupTabs??={};s.ui.draft??=null;s.ui.scan??=null;s.ui.receipt??=null;
 for(const person of directory)if(!s.people.some(x=>x.id===person.id))s.people.push({...person});
 const assigned=new Set<string>();
 for(const p of s.people.filter(p=>p.id!==YOU)){let base=normalizeHandle(p.username||directory.find(d=>d.id===p.id)?.username||p.name).replace(/[^a-z0-9._]/g,'').slice(0,20);if(!validHandle(base))base='friend';let h=base,i=2;while(assigned.has(h))h=base+i++;assigned.add(h);p.username=h}
 let h=normalizeHandle(s.profile.username||'you');if(!validHandle(h))h='you';const b=h;let i=2;while(assigned.has(h))h=b.slice(0,20)+i++;s.profile.username=h;
 const own=s.people.find(p=>p.id===YOU);if(own){own.name=s.profile.name;own.username=h}
 if(!palettes.includes(s.profile.palette))s.profile.palette='riviera';
 return s
 }catch{return seed()}
}
export function save(s:State){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(s))}catch{/* local storage can be unavailable */}}

