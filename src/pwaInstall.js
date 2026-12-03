let pending = null;
const listeners = new Set();
const notify = () => listeners.forEach(fn => fn());
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); pending = event; notify(); });
window.addEventListener('appinstalled', () => { pending = null; notify(); });
export const getInstallPrompt = () => pending;
export const subscribeInstall = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export const takeInstallPrompt = () => { const event = pending; pending = null; notify(); return event; };
