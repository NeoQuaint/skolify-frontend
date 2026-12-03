import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getInstallPrompt, subscribeInstall, takeInstallPrompt } from './pwaInstall';
import './InstallPrompt.css';
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const dismissed = () => { try { return sessionStorage.getItem('skolify-install-dismissed') === 'true'; } catch { return false; } };
export default function InstallPrompt() {
 const { pathname } = useLocation();
 const [ready, setReady] = useState(false);
 const [hidden, setHidden] = useState(dismissed);
 const [installed, setInstalled] = useState(standalone);
 const [native, setNative] = useState(() => Boolean(getInstallPrompt()));
 const [help, setHelp] = useState(false);
 const [busy, setBusy] = useState(false);
 const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
 const android = /Android/i.test(navigator.userAgent);
 useEffect(() => {
  const timer = setTimeout(() => setReady(true), 2000);
  const unsubscribe = subscribeInstall(() => setNative(Boolean(getInstallPrompt())));
  const installedHandler = () => setInstalled(true);
  const media = window.matchMedia('(display-mode: standalone)');
  const modeHandler = () => setInstalled(standalone());
  window.addEventListener('appinstalled', installedHandler);
  media.addEventListener?.('change', modeHandler);
  return () => { clearTimeout(timer); unsubscribe(); window.removeEventListener('appinstalled', installedHandler); media.removeEventListener?.('change', modeHandler); };
 }, []);
 const dismiss = () => { setHidden(true); try { sessionStorage.setItem('skolify-install-dismissed', 'true'); } catch {} };
 const install = async () => {
  const event = takeInstallPrompt();
  if (!event) { setHelp(true); return; }
  setBusy(true);
  try { await event.prompt(); const choice = await event.userChoice; if (choice.outcome === 'accepted') setInstalled(true); else dismiss(); }
  catch { setHelp(true); }
  finally { setBusy(false); }
 };
 if (pathname !== '/' || !ready || hidden || installed || (!native && !ios && !android)) return null;
 return <aside className="skolify-install" aria-label="Install Skolify">
  <img src="/skolify-icon-192.png" alt="" />
  <div className="skolify-install-copy"><strong>Keep Skolify on your phone</strong><p>Install the app for easy access.</p>
   {help && <p className="skolify-install-help" role="status">{ios ? 'Open Skolify in Safari. Tap Share, then Add to Home Screen. Keep Open as Web App on if shown, then tap Add.' : 'Open skolify.co.za in Chrome. Tap the three-dot menu, then Install app or Add to Home screen → Install. If you are inside another app, open this page in Chrome first.'}</p>}
   <div className="skolify-install-actions"><button onClick={install} disabled={busy}>{busy ? 'Opening…' : native ? 'Install Skolify' : help ? 'Show install steps' : 'Install Skolify'}</button><button onClick={dismiss}>Not now</button></div>
  </div>
 </aside>;
}
