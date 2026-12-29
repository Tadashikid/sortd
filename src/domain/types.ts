export type Currency = 'INR' | 'USD';
export type Palette = 'pine' | 'graphite' | 'riviera' | 'blue' | 'forest' | 'copper';
export type Theme = 'light' | 'dark';
export type Split = 'Equal' | 'Exact' | 'Percent' | 'Shares';
export type AmountMap = Record<string, number>;
export type TextMap = Record<string, string>;
export const YOU = 'you';
export const categories = ['Food','Transport','Stay','Groceries','Utilities','Entertainment','Shopping','Other'] as const;
export type Category = typeof categories[number];
export interface Person { id: string; name: string; username: string }
export interface Profile { name: string; username: string; currency: Currency; theme: Theme; palette: Palette; paletteRevision?: number }
export interface Group { id: string; name: string; currency: Currency; members: string[]; simplify: boolean; code: string; icon: string }
export interface Expense { id: string; gid: string; title: string; total: number; paid: AmountMap; shares: AmountMap; split: Split; splitInputs?: {exact:TextMap;percent:TextMap;weights:TextMap}; category: Category; date: string; note: string; history: {label:string;by:string;at:string}[] }
export interface Debt { from: string; to: string; amount: number }
export interface Settlement extends Debt { id: string; gid: string; date: string }
export interface ExpenseDraft {key:string;gid:string;eid:string|null;step:1|2|3|4;amount:string;title:string;paid:string[];paidValues:TextMap;included:string[];split:Split;exact:TextMap;percent:TextMap;weights:TextMap;category:Category;date:string;note:string}
export interface BillItem {id:string;name:string;price:string;members:string[]}
export interface ScanDraft {gid:string;phase:'choose'|'scanning'|'result';photo:string;description:string;items:BillItem[];tax:string;tip:string;payer:string;title:string}
export interface UIState { groupTabs: Record<string,'expenses'|'balances'>; draft:ExpenseDraft|null; scan:ScanDraft|null; receipt:{gid:string;sid:string}|null; pendingJoin?:string|null }
export interface State { version:number; people:Person[]; groups:Group[]; expenses:Expense[]; settlements:Settlement[]; profile:Profile; auth:boolean; ui:UIState }

