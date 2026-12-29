import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {load,save,seed} from './domain/demo';
import type {State} from './domain/types';
export type Notice={id:number;text:string;undo?:()=>void};
export type ModalSpec={title:string;content:ReactNode;onClose?:()=>void};
type Store={state:State;update:(fn:(s:State)=>void)=>void;replace:(s:State)=>void;toast:(text:string,undo?:()=>void)=>void;notice:Notice|null;dismissToast:()=>void;modal:ModalSpec|null;showModal:(m:ModalSpec)=>void;closeModal:()=>void;confirm:(title:string,message:string,label:string,run:()=>void)=>void;reset:()=>void};
const Context=createContext<Store|null>(null);
export function StoreProvider({children}:{children:ReactNode}){
 const[state,setState]=useState(load),[notice,setNotice]=useState<Notice|null>(null),[modal,setModal]=useState<ModalSpec|null>(null);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 function update(fn:(s:State)=>void){setState(old=>{const copy=structuredClone(old);fn(copy);return copy})}
 function replace(s:State){setState(s)}
 useEffect(()=>{save(state);document.documentElement.dataset.theme=state.profile.theme;document.documentElement.dataset.palette=state.profile.palette;document.querySelector('meta[name=theme-color]')?.setAttribute('content',getComputedStyle(document.documentElement).getPropertyValue('--bg').trim())},[state]);
 function dismissToast(){if(timer.current)clearTimeout(timer.current);timer.current=null;setNotice(null)}
 function toast(text:string,undo?:()=>void){dismissToast();setNotice({id:Date.now(),text,undo});timer.current=setTimeout(()=>setNotice(null),undo?6500:3000)}
 function closeModal(){setModal(null)}
 function confirm(title:string,message:string,label:string,run:()=>void){setModal({title,content:<><p className="muted">{message}</p><div className="sheet-actions"><button className="button outline" type="button" onClick={()=>{closeModal();run()}}>{label}</button><button className="button primary" type="button" onClick={closeModal}>Cancel</button></div></>})}
 function reset(){const next=seed();next.auth=true;next.profile.theme=state.profile.theme;next.profile.palette=state.profile.palette;replace(next)}
 return <Context.Provider value={{state,update,replace,toast,notice,dismissToast,modal,showModal:setModal,closeModal,confirm,reset}}>{children}</Context.Provider>
}
export function useStore(){const value=useContext(Context);if(!value)throw new Error('StoreProvider is missing');return value}

