import {useState} from 'react';
import {motion,AnimatePresence} from 'motion/react';
import {useNavigate,useSearchParams} from 'react-router-dom';
import {useStore} from '../store';
import {handleProblem,normalizeHandle} from '../domain/demo';
import {Button,Field,Icon} from '../components/ui';
export default function Auth(){
 const {state,update,toast}=useStore(),nav=useNavigate(),[params]=useSearchParams();
 const [mode,setMode]=useState<'welcome'|'signup'|'login'>('welcome'),[display,setDisplay]=useState(''),[username,setUsername]=useState(''),[password,setPassword]=useState(''),[shown,setShown]=useState(false),[submitted,setSubmitted]=useState(false);
 const userError=username?handleProblem(state,username):submitted?'Enter your username.':'';
 function finish(name?:string,h?:string){update(s=>{s.auth=true;if(name)s.profile.name=name;if(h)s.profile.username=h;const me=s.people.find(x=>x.id==='you');if(me){me.name=s.profile.name;me.username=s.profile.username}});const invite=params.get('code')||state.ui.pendingJoin;nav(invite?'/groups/join?code='+encodeURIComponent(invite):'/home',{replace:true});toast('Demo sign-in successful.')}
 return <div className="auth-layout"><AnimatePresence mode="wait"><motion.div key={mode} initial={{opacity:0,x:8}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-8}} transition={{duration:.2}} className="auth-inner">
 {mode==='welcome'?<><div className="auth-brand"><h1 className="wordmark">Sortd</h1><p>Split it. Settle it. Sortd.</p></div><div className="auth-actions"><Button onClick={()=>finish()}>Continue with Google</Button><Button variant="outline" onClick={()=>{setSubmitted(false);setMode('signup')}}>Sign up</Button><Button variant="text" onClick={()=>{setSubmitted(false);setUsername(state.profile.username);setMode('login')}}>Log in</Button><p className="small muted center">Local demo. No real account or payments.</p></div></>:
 <><div className="auth-top"><h1>{mode==='signup'?'Create an account':'Welcome back'}</h1></div><form className="form-stack" onSubmit={e=>{e.preventDefault();setSubmitted(true);if((mode==='signup'&&!display.trim())||!username.trim()||userError||!password)return;finish(mode==='signup'?display.trim():undefined,normalizeHandle(username))}} noValidate>
 {mode==='signup'&&<Field label="Display name" id="auth-name" error={submitted&&!display.trim()?'Enter a name.':undefined}><input id="auth-name" value={display} maxLength={50} onChange={e=>setDisplay(e.target.value)} autoComplete="name"/></Field>}
 <Field label="Username" id="auth-username" error={userError} hint="Unique handle to find and add you."><div className="prefix-input"><span>@</span><input id="auth-username" value={username} maxLength={25} onChange={e=>setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false}/></div></Field>
 <Field label="Password" id="auth-password" error={submitted&&!password?'Enter a password.':undefined}><div className="password-wrap"><input id="auth-password" value={password} onChange={e=>setPassword(e.target.value)} type={shown?'text':'password'} autoComplete={mode==='signup'?'new-password':'current-password'}/><button type="button" className="icon-button" aria-label={shown?'Hide password':'Show password'} onClick={()=>setShown(v=>!v)}><Icon name={shown?'eyeoff':'eye'}/></button></div></Field>
 <p className="notice">Demo passwords are not stored. No password reset.</p><Button type="submit">{mode==='signup'?'Create account':'Log in'}</Button><Button variant="text" onClick={()=>{setMode('welcome');setPassword('')}}>Back</Button></form></>}
 </motion.div></AnimatePresence></div>
}

