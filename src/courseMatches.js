import authFetch from './authFetch';
import API_URL from './config';

export async function fetchQualifiedInstitutions(courseNames, subjects, signal) {
  if (!subjects?.length) throw new Error('Please enter your marks before checking courses.');
  const response = await authFetch(`${API_URL}/api/institutions-by-courses`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
    body: JSON.stringify({ course_names: courseNames, subjects })
  });
  const data = await response.json();
  if (!response.ok || data.status !== 'success' || !Array.isArray(data.institutions)) throw new Error(data.error || 'We could not verify your course requirements. Please try again.');
  return data.institutions;
}

export function invalidSelections(selections, institutions, codeForInstitution) {
  return Object.entries(selections).flatMap(([code, names]) => {
    const institution = institutions.find(i => codeForInstitution(i.name) === code);
    const eligible = new Set((institution?.courses || []).map(c => c.name));
    return names.filter(name => !eligible.has(name)).map(name => ({ code, name }));
  });
}
