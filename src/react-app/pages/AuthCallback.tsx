import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { Loader2 } from "lucide-react";
import { debugCookies, waitForCookie } from "../utils/cookieDebug";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { exchangeCodeForSessionToken } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      // Prevent multiple simultaneous executions
      if (window.authCallbackInProgress) {
        console.log('Auth callback already in progress, skipping...');
        return;
      }
      
      window.authCallbackInProgress = true;
      
      try {
        console.log('Starting authentication callback...');
        
        // Add a small delay to ensure DOM is ready
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Exchange code for session token
        await exchangeCodeForSessionToken();
        console.log('Session token exchange successful');
        
        // Debug cookies immediately after exchange
        debugCookies();
        
        // Wait for session cookie to be available
        console.log('Waiting for session cookie...');
        const sessionCookie = await waitForCookie('mocha_session_token', 3000);
        
        if (!sessionCookie) {
          console.warn('Session cookie not found, checking for alternative authentication...');
          // Check if there's an email session instead
          const emailSession = await waitForCookie('email_session_token', 1000);
          if (!emailSession) {
            throw new Error('No authentication session found after token exchange');
          }
        }
        
        console.log('Session cookie verified, proceeding with user data fetch...');
        
        // Multiple attempts to fetch user data to handle cookie propagation delays
        let userResponse;
        let attempts = 0;
        const maxAttempts = 3;
        
        while (attempts < maxAttempts) {
          attempts++;
          console.log(`Attempting to fetch user data (attempt ${attempts}/${maxAttempts})`);
          
          userResponse = await fetch('/api/users/me', {
            credentials: 'include',
            headers: {
              'Cache-Control': 'no-cache',
              'Accept': 'application/json'
            }
          });
          
          if (userResponse.ok) {
            break;
          } else if (attempts < maxAttempts) {
            console.log(`User fetch failed, waiting before retry...`);
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
        
        if (userResponse.ok) {
          const userData = await userResponse.json();
          console.log('User data retrieved successfully:', userData);
          
          // Redirect based on user role
          if (userData.role === 'admin' || userData.email?.endsWith('@mlxcoreai.com')) {
            console.log('Redirecting admin user to admin panel');
            navigate('/admin');
          } else {
            console.log('Redirecting regular user to dashboard');
            navigate('/dashboard');
          }
        } else {
          console.warn('Failed to fetch user data, redirecting to dashboard anyway');
          navigate('/dashboard');
        }
        
      } catch (error) {
        console.error('Authentication callback failed:', error);
        
        // Provide specific error feedback
        let errorParam = 'auth_failed';
        if (error instanceof Error) {
          const errorMessage = error.message.toLowerCase();
          if (errorMessage.includes('bad request') || errorMessage.includes('400')) {
            errorParam = 'invalid_code';
          } else if (errorMessage.includes('unauthorized') || errorMessage.includes('401')) {
            errorParam = 'session_expired';
          } else if (errorMessage.includes('500')) {
            errorParam = 'server_error';
          } else if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
            errorParam = 'network_error';
          }
        }
        
        navigate(`/?error=${errorParam}`);
        
      } finally {
        window.authCallbackInProgress = false;
      }
    };

    handleCallback();
  }, [exchangeCodeForSessionToken, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-8 shadow-xl max-w-md w-full mx-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">正在登录...</h1>
          <p className="text-gray-600">请稍候，我们正在为您完成登录流程</p>
        </div>
      </div>
    </div>
  );
}
