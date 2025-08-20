// Cookie debugging utilities

export function debugCookies() {
  console.log('=== COOKIE DEBUG ===');
  console.log('All cookies:', document.cookie);
  
  const cookies = document.cookie.split(';').reduce((acc: Record<string, string>, cookie) => {
    const [name, value] = cookie.trim().split('=');
    if (name && value) {
      acc[name] = value;
    }
    return acc;
  }, {});
  
  console.log('Parsed cookies:', cookies);
  console.log('Session token present:', !!cookies['mocha_session_token']);
  console.log('Email session present:', !!cookies['email_session_token']);
  console.log('Session status:', cookies['session_status']);
  console.log('===================');
  
  return cookies;
}

export function waitForCookie(cookieName: string, maxWaitMs: number = 5000): Promise<string | null> {
  return new Promise((resolve) => {
    const startTime = Date.now();
    
    const checkCookie = () => {
      const cookies = document.cookie.split(';').reduce((acc: Record<string, string>, cookie) => {
        const [name, value] = cookie.trim().split('=');
        if (name && value) {
          acc[name] = value;
        }
        return acc;
      }, {});
      
      const cookieValue = cookies[cookieName];
      
      if (cookieValue) {
        console.log(`Cookie ${cookieName} found after ${Date.now() - startTime}ms`);
        resolve(cookieValue);
        return;
      }
      
      if (Date.now() - startTime >= maxWaitMs) {
        console.log(`Cookie ${cookieName} not found after ${maxWaitMs}ms timeout`);
        resolve(null);
        return;
      }
      
      // Check again in 100ms
      setTimeout(checkCookie, 100);
    };
    
    checkCookie();
  });
}
