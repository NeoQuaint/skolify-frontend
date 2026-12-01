import authFetch, {clearAuth, renewSession, prepareSignIn, storeSession, signInDestination} from './authFetch';
import API_URL from './config';
const response=(status,data={})=>({status,ok:status>=200&&status<300,json:async()=>data});
const opts={headers:{Authorization:'Bearer stale'},method:'POST',body:'{"value":1}'};
beforeEach(()=>{clearAuth();localStorage.clear();sessionStorage.clear();localStorage.setItem('authToken','old');localStorage.setItem('refreshToken','refresh-old');global.fetch=jest.fn();});
afterEach(()=>{delete global.fetch;});
test('simultaneous expired requests share one refresh and retry with the new Authorization',async()=>{
  global.fetch.mockImplementation(async(url,options)=>{
    if(url.endsWith('/auth/refresh'))return response(200,{success:true,token:'new',refreshToken:'refresh-new'});
    return response(new Headers(options.headers).get('Authorization')==='Bearer new'?200:401);
  });
  const results=await Promise.all([authFetch(`${API_URL}/api/profile`,opts),authFetch(`${API_URL}/api/payment/check-r19-status`,opts)]);
  expect(results.map(r=>r.status)).toEqual([200,200]);
  expect(global.fetch.mock.calls.filter(([url])=>url.endsWith('/auth/refresh'))).toHaveLength(1);
  expect(localStorage.getItem('refreshToken')).toBe('refresh-new');
  expect(global.fetch.mock.calls.at(-1)[1].body).toBe(opts.body);
});
test('network and service errors preserve credentials and saved work',async()=>{
  localStorage.setItem('selectedUniversityCourses','saved');
  global.fetch.mockRejectedValueOnce(new Error('offline'));
  await expect(renewSession()).rejects.toThrow('offline');
  global.fetch.mockResolvedValueOnce(response(503));
  await expect(renewSession()).rejects.toThrow('session has been kept');
  expect(localStorage.getItem('refreshToken')).toBe('refresh-old');
  expect(localStorage.getItem('selectedUniversityCourses')).toBe('saved');
});
test('a rejected refresh prompts reauthentication without deleting draft data',async()=>{
  const expired=jest.fn();window.addEventListener('skolify:signin-required',expired);
  localStorage.setItem('selectedUniversityCourses','saved');global.fetch.mockResolvedValue(response(401));
  expect(await renewSession()).toBeNull();expect(expired).toHaveBeenCalledTimes(1);
  expect(localStorage.getItem('selectedUniversityCourses')).toBe('saved');
  window.removeEventListener('skolify:signin-required',expired);
});
test('refresh completion cannot restore a session after sign-out',async()=>{
  let finish;global.fetch.mockImplementation(()=>new Promise(resolve=>{finish=resolve;}));
  const request=renewSession();clearAuth();finish(response(200,{success:true,token:'new',refreshToken:'next'}));
  await request;expect(localStorage.getItem('authToken')).toBeNull();
});
test('does not attach stored credentials to external URLs or retry non-auth failures',async()=>{
  global.fetch.mockResolvedValue(response(403));
  await authFetch('https://example.com/file',{});
  expect(global.fetch.mock.calls[0][1]).toEqual({});
  await authFetch(`${API_URL}/api/profile`,opts);
  expect(global.fetch).toHaveBeenCalledTimes(2);
});
test('renews an expired access token before submitting an authenticated operation',async()=>{
  localStorage.setItem('authToken','header.'+btoa(JSON.stringify({userId:7,exp:1}))+'.signature');
  global.fetch.mockResolvedValueOnce(response(200,{success:true,token:'new',refreshToken:'next'})).mockResolvedValueOnce(response(200));
  await authFetch(`${API_URL}/api/profile`,opts);
  expect(global.fetch.mock.calls[0][0]).toBe(`${API_URL}/api/auth/refresh`);
  expect(new Headers(global.fetch.mock.calls[1][1].headers).get('Authorization')).toBe('Bearer new');
});
test('reauthentication keeps saved work and returns to the previous page',()=>{
  localStorage.setItem('user',JSON.stringify({id:7}));localStorage.setItem('selectedUniversityCourses','saved');
  sessionStorage.setItem('authReturnTo','/payment');prepareSignIn();
  storeSession({token:'new',refreshToken:'next',user:{id:7}});
  expect(localStorage.getItem('selectedUniversityCourses')).toBe('saved');expect(signInDestination()).toBe('/payment');
});
test('signing in as a different account does not inherit saved student data',()=>{
  localStorage.setItem('user',JSON.stringify({id:7}));localStorage.setItem('selectedUniversityCourses','private');
  sessionStorage.setItem('authReturnTo','/payment');prepareSignIn();
  storeSession({token:'new',refreshToken:'next',user:{id:8}});
  expect(localStorage.getItem('selectedUniversityCourses')).toBeNull();expect(signInDestination()).toBe('/dashboard');
});
test('an in-flight refresh cannot replay a write after another account signs in',async()=>{
  const token=id=>'header.'+btoa(JSON.stringify({userId:id,exp:9999999999}))+'.signature';
  localStorage.setItem('authToken',token(7));
  global.fetch.mockResolvedValueOnce(response(401)).mockImplementationOnce(async()=>{
    storeSession({token:token(8),refreshToken:'other',user:{id:8}});
    return response(200,{success:true,token:token(7),refreshToken:'old-account-new'});
  });
  await expect(authFetch(`${API_URL}/api/profile`,{...opts,headers:{Authorization:'Bearer '+token(7)}})).rejects.toThrow('account changed');
  expect(global.fetch).toHaveBeenCalledTimes(2);
});
