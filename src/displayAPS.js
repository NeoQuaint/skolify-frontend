// A consistent display score, never an institution's admission decision.
export function displayAPSPoint(mark) {
  if (mark === '' || mark == null || !Number.isFinite(Number(mark))) return 0;
  const n = Number(mark);
  if (n <= 0 || n > 100) return 0;
  return n >= 80 ? 7 : n >= 70 ? 6 : n >= 60 ? 5 : n >= 50 ? 4 : n >= 40 ? 3 : n >= 30 ? 2 : 1;
}
export function displayAPS(subjects = []) {
  return subjects.filter(s => String(s.subject_name ?? s.subject ?? '').trim().toLowerCase() !== 'life orientation')
    .map(s => displayAPSPoint(s.mark)).sort((a,b) => b-a).slice(0,6).reduce((sum,n) => sum+n,0);
}
