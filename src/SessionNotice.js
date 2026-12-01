import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { prepareSignIn } from './authFetch';

export default function SessionNotice() {
  const [required, setRequired] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const show = () => setRequired(true);
    const hide = () => setRequired(false);
    window.addEventListener('skolify:signin-required', show);
    window.addEventListener('skolify:signed-in', hide);
    return () => {
      window.removeEventListener('skolify:signin-required', show);
      window.removeEventListener('skolify:signed-in', hide);
    };
  }, []);
  if (!required) return null;
  return <div role="alert" style={{position:'fixed',bottom:20,left:20,right:20,zIndex:10000,background:'#fff',color:'#172554',padding:20,border:'2px solid #2563eb',borderRadius:12,boxShadow:'0 4px 24px #0003'}}>
    <p>Your sign-in needs renewing. Sign in again to continue. Your saved selections and payment records are kept.</p>
    <button onClick={() => {
      sessionStorage.setItem('authReturnTo', window.location.pathname + window.location.search);
      prepareSignIn(); setRequired(false); navigate('/');
    }}>Sign in again</button>
  </div>;
}
