import {useEffect,useRef} from 'react';
import {HashRouter,Routes,Route,Navigate,useLocation,useNavigate} from 'react-router-dom';
import {motion,AnimatePresence,MotionConfig,useReducedMotion} from 'motion/react';
import {StoreProvider,useStore} from './store';
import {Button,IconButton,Navigation,ModalAndToast,Empty,AskScreen} from './components/ui';
import Home from './screens/Home';
import Auth from './screens/Auth';
import {Groups,NewGroup,JoinGroup,GroupScreen} from './screens/Groups';
import {ExpenseWizard,ExpenseDetail} from './screens/Expense';
import Scan from './screens/Scan';
import Settle from './screens/Settle';
import {Invite,GroupSettings,SearchExpenses,Charts} from './screens/GroupTools';
import Account from './screens/Account';
function Frame(){
 const{state,update,closeModal,confirm}=useStore(),loc=useLocation(),nav=useNavigate(),reduce=useReducedMotion();
 const path=loc.pathname,parts=path.split('/').filter(Boolean),isLogin=path==='/login',home=path==='/home',account=path==='/account',ask=path==='/ask',allGroups=path==='/groups';
 const group=parts[0]==='group'?state.groups.find(g=>g.id===parts[1]):parts[0]==='expense'?state.groups.find(g=>g.id===state.expenses.find(e=>e.id===parts[1])?.gid):undefined;
 const expense=parts[0]==='expense'?state.expenses.find(e=>e.id===parts[1]):undefined;
 const wizard=parts[2]==='add'||parts[2]==='edit',groupRoot=parts[0]==='group'&&parts.length===2,navVisible=state.auth&&!isLogin,rootScreen=home||account||ask||allGroups;
 const title=home?'Sortd':account?'Profile':ask?'Ask':allGroups?'Groups':parts[1]==='new'?'New group':parts[1]==='join'?'Join group':parts[2]==='edit'?'Edit expense':parts[2]==='add'?'Add expense':parts[2]==='scan'?'Scan bill':parts[2]==='settle'?'Settle up':parts[2]==='invite'?'Invite':parts[2]==='settings'?'Group settings':parts[2]==='charts'?'Charts':parts[2]==='search'?'Search':expense?'Expense':group?.name||'Sortd';
 const last=useRef(path);const direction=path.split('/').length<last.current.split('/').length?-1:1;useEffect(()=>{last.current=path;window.scrollTo(0,0);closeModal();const timer=setTimeout(()=>{const heading=document.querySelector<HTMLElement>('main h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}},220);return()=>clearTimeout(timer)},[path]);
 useEffect(()=>{if(!state.auth&&path==='/groups/join'){const code=new URLSearchParams(loc.search).get('code');if(code)update(s=>s.ui.pendingJoin=code)}},[state.auth,path,loc.search]);
 function goBack(){if(wizard&&state.ui.draft&&state.ui.draft.step>1){update(s=>{if(s.ui.draft)s.ui.draft.step=(s.ui.draft.step-1) as 1|2|3|4});return}if(parts[0]==='expense'&&parts[2]==='edit'&&expense){nav('/expense/'+expense.id);return}if(group&& !groupRoot){nav('/group/'+group.id);return}if(groupRoot||parts[0]==='groups'){nav('/groups');return}nav('/home')}
 function discardDraft(){
 confirm('Discard expense draft?','Unsaved changes will be lost.','Discard draft',()=>{update(s=>s.ui.draft=null);nav(expense?'/expense/'+expense.id:group?'/group/'+group.id:'/home')})
 }
 if(!state.auth&&!isLogin){const code=new URLSearchParams(loc.search).get('code');return <Navigate to={'/login'+(code?'?code='+encodeURIComponent(code):'')} replace/>}
 if(state.auth&&isLogin)return <Navigate to="/home" replace/>;
 return <div className={'app-shell '+(navVisible?'with-nav':'without-nav')}>{!isLogin&&!rootScreen&&<header className={'topbar '+(groupRoot?'group-topbar':'')}><IconButton icon="back" label="Go back" onClick={goBack}/><span className="header-title">{groupRoot?'':title}</span>{wizard?<Button variant="text" className="cancel-draft" onClick={discardDraft}>Cancel</Button>:<span/>}</header>}
 <AnimatePresence mode="wait" initial={false}><motion.main key={loc.pathname} className={(navVisible?'main with-nav-content ':'main ')+(isLogin?'auth-main ':'')+((rootScreen&&!isLogin)?'root-screen':'')} initial={{opacity:reduce?1:.7,x:reduce?0:direction*9}} animate={{opacity:1,x:0}} exit={{opacity:reduce?1:.85,x:reduce?0:direction*-7}} transition={{duration:reduce?0:.21,ease:[.2,.75,.25,1]}}><Routes location={loc}>
 <Route path="/" element={<Navigate to={state.auth?'/home':'/login'} replace/>}/><Route path="/login" element={<Auth/>}/><Route path="/home" element={<Home/>}/><Route path="/groups" element={<Groups/>}/><Route path="/groups/new" element={<NewGroup/>}/><Route path="/groups/join" element={<JoinGroup/>}/><Route path="/group/:gid" element={<GroupScreen/>}/><Route path="/group/:gid/add" element={<ExpenseWizard/>}/><Route path="/expense/:id" element={<ExpenseDetail/>}/><Route path="/expense/:id/edit" element={<ExpenseWizard/>}/><Route path="/group/:gid/scan" element={<Scan/>}/><Route path="/group/:gid/settle" element={<Settle/>}/><Route path="/group/:gid/invite" element={<Invite/>}/><Route path="/group/:gid/settings" element={<GroupSettings/>}/><Route path="/group/:gid/search" element={<SearchExpenses/>}/><Route path="/group/:gid/charts" element={<Charts/>}/><Route path="/ask" element={<AskScreen/>}/><Route path="/account" element={<Account/>}/><Route path="*" element={<Empty text="That page is no longer here." label="Go home" action={()=>nav('/home')}/>}/></Routes></motion.main></AnimatePresence>
 {navVisible&&<Navigation/>}<ModalAndToast/></div>
}
export default function App(){return <StoreProvider><HashRouter><MotionConfig reducedMotion="user"><Frame/></MotionConfig></HashRouter></StoreProvider>}

