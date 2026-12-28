/**
 * Make a request to the backend to get or modify data
 * 
 * @param endpoint The endpoint which the function will call
 * @param method HTTP method for function to use
 * @param body Information to pass to backend
 * @param Prefix for the URL
 * @returns What the API request returns
 */
export async function request(
  endpoint: string,
  method: string,
  body?: string | object,
  urlPrefix: string = '/api/v1'
) {
  const options: Record<string, string | object> = { method: method };
  const headers: Record<string, string> = {};
    
  if (body !== undefined) {
    const bodyIsString = typeof body == 'string';
    
    headers['Content-Type'] = bodyIsString ? 'text/plain' : 'application/json';
    options.body = bodyIsString ? body : JSON.stringify(body);
  }
  
  const cookie = await getCookie('csrf_access_token');
  if (cookie != null) {
    headers['X-CSRF-TOKEN'] = cookie;
  }
  if (Object.keys(headers).length != 0) {
    options.headers = headers;
  }
  console.log(endpoint, options);
  
  const response = await fetch(`${urlPrefix}${endpoint}`, options);

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }
  
  if (response.headers.get('content-type') == 'application/json') {
    return await response.json();
  }
  else {
    return await response.text();
  }
}

/**
 * Get the value of a cookie by its name
 * 
 * @param name Name of cookie
 * @returns The Value of the cookie
 */
async function getCookie(name: string) {
  const cookie = await cookieStore.get(name);
  return cookie ? cookie.value : undefined;
}

export default request;