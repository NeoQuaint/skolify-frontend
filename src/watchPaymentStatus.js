// Recheck after returning from PayFast, including confirmations delayed beyond
// the checkout's initial five-minute polling window. Never trust browser flags.
export function watchPaymentStatus({ check, onConfirmed, hasPending, intervalMs = 15000 }) {
  let stopped = false;
  let checking = false;
  const refresh = async () => {
    if (stopped || checking || document.visibilityState === 'hidden') return;
    checking = true;
    try {
      if (await check()) {
        if (!stopped) { stop(); onConfirmed(); }
      }
    } catch (_) { /* Keep the pending reference so the next check can recover. */ }
    finally { checking = false; }
  };
  const timer = setInterval(() => { if (hasPending()) refresh(); }, intervalMs);
  function stop() {
    stopped = true;
    clearInterval(timer);
    window.removeEventListener('focus', refresh);
    window.removeEventListener('storage', refresh);
    document.removeEventListener('visibilitychange', refresh);
  }
  window.addEventListener('focus', refresh);
  window.addEventListener('storage', refresh);
  document.addEventListener('visibilitychange', refresh);
  return stop;
}
