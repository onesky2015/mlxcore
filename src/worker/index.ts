import { Hono } from "hono";
import { cors } from "hono/cors";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import { getCookie, setCookie } from "hono/cookie";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { N8NWorkflowManager } from "./n8n-integration";
import { EmailService } from "./email-service";

// Add a global variable for deployment URL
const getDeploymentUrl = () => {
  // In production, this should be the actual domain
  return 'https://wvv5kywzvcckm.mocha.app';
};

// NOTE: This is a simplified hash for demonstration.
// In a real production app, please use a robust library like bcrypt.
const salt = 'mlx-super-secret-salt-key'; // It's better to store this in environment variables
const hashPassword = async (password: string) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + salt);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

const verifyPassword = async (password: string, hash: string) => {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
};

const app = new Hono<{ Bindings: Env }>();

// Initialize services
let n8nManager: N8NWorkflowManager | null = null;
let emailService: EmailService | null = null;

// Email/Password auth schemas
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  captcha: z.string().optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)  // Login allows any password length for validation
});

// Helper functions for auth
function generateToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

async function createEmailAuthSession(userId: number, db: any): Promise<string> {
  const sessionToken = generateToken();
  const expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000); // 60 days
  
  await db.prepare(
    `INSERT INTO auth_sessions (user_id, session_token, expires_at)
     VALUES (?, ?, ?)`
  ).bind(userId, sessionToken, expiresAt.toISOString()).run();
  
  return sessionToken;
}

// Custom auth middleware for email/password auth
const emailAuthMiddleware = async (c: any, next: any) => {
  const sessionToken = getCookie(c, 'email_session_token');
  
  if (!sessionToken) {
    return c.json({ error: 'Not authenticated' }, 401);
  }
  
  const session = await c.env.DB.prepare(
    `SELECT s.*, u.* FROM auth_sessions s 
     JOIN auth_users u ON s.user_id = u.id 
     WHERE s.session_token = ? AND s.expires_at > datetime('now')`
  ).bind(sessionToken).first();
  
  if (!session) {
    return c.json({ error: 'Invalid session' }, 401);
  }
  
  // Set user context for routes
  c.set('user', session);
  await next();
};

// CORS configuration
app.use('/*', cors({
  origin: (origin) => {
    // Allow localhost for development and mocha.app domains for production
    if (!origin || 
        origin.includes('localhost') || 
        origin.includes('127.0.0.1') ||
        origin.includes('.mocha.app') ||
        origin.includes('mocha.app')) {
      return origin;
    }
    return null;
  },
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'Cookie'],
  credentials: true,
}));

// Authentication routes
app.get('/api/oauth/google/redirect_url', async (c) => {
  try {
    // Validate environment variables
    if (!c.env.MOCHA_USERS_SERVICE_API_URL || !c.env.MOCHA_USERS_SERVICE_API_KEY) {
      console.error('Missing authentication service configuration');
      return c.json({ error: "Authentication service not configured" }, 500);
    }

    console.log('Generating OAuth redirect URL...');
    console.log('API URL:', c.env.MOCHA_USERS_SERVICE_API_URL);
    
    const redirectUrl = await Promise.race([
      getOAuthRedirectUrl('google', {
        apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
        apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
      }),
      new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('OAuth URL generation timeout')), 10000)
      )
    ]);

    if (!redirectUrl) {
      throw new Error('Empty redirect URL received');
    }

    console.log('Generated OAuth redirect URL successfully');
    return c.json({ redirectUrl }, 200);
  } catch (error) {
    console.error('Error generating OAuth redirect URL:', error);
    return c.json({ 
      error: "Failed to generate login URL",
      details: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

app.post("/api/sessions", async (c) => {
  try {
    // Validate environment variables first
    if (!c.env.MOCHA_USERS_SERVICE_API_URL || !c.env.MOCHA_USERS_SERVICE_API_KEY) {
      console.error('Missing authentication service configuration');
      return c.json({ error: "Authentication service not configured" }, 500);
    }

    const body = await c.req.json().catch(() => ({}));

    if (!body.code) {
      console.error('No authorization code provided in request body');
      return c.json({ error: "No authorization code provided" }, 400);
    }

    // Validate the code format - be more lenient
    if (typeof body.code !== 'string' || body.code.length < 5) {
      console.error('Invalid authorization code format:', body.code);
      return c.json({ error: "Invalid authorization code format" }, 400);
    }

    console.log('Attempting to exchange code for session token... Code length:', body.code.length);
    
    // Add timeout and retry logic
    let sessionToken;
    let attempts = 0;
    const maxAttempts = 2;
    
    while (attempts < maxAttempts) {
      try {
        sessionToken = await Promise.race([
          exchangeCodeForSessionToken(body.code, {
            apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
            apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
          }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Timeout')), 10000)
          )
        ]);
        break;
      } catch (attemptError) {
        attempts++;
        console.log(`Session exchange attempt ${attempts} failed:`, attemptError);
        
        if (attempts >= maxAttempts) {
          throw attemptError;
        }
        
        // Wait 1 second before retry
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    if (!sessionToken || typeof sessionToken !== 'string') {
      console.error('Invalid session token received from auth service');
      return c.json({ error: "Invalid session token received" }, 500);
    }

    console.log('Successfully obtained session token, length:', sessionToken.length);

    // Test the session token immediately
    try {
      const testResponse = await fetch(`${c.env.MOCHA_USERS_SERVICE_API_URL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${sessionToken}`
        },
        signal: AbortSignal.timeout(5000)
      });

      if (!testResponse.ok) {
        console.error('Session token validation failed:', testResponse.status);
        return c.json({ 
          error: "Session token validation failed",
          details: `API responded with status ${testResponse.status}`
        }, 401);
      }

      console.log('Session token validated successfully');
    } catch (testError) {
      console.error('Session token test failed:', testError);
      return c.json({ 
        error: "Session token test failed",
        details: "Unable to validate session token"
      }, 500);
    }

    // Set cookie with appropriate options
    setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: c.req.url.includes('https://'),
      maxAge: 60 * 24 * 60 * 60, // 60 days
    });

    return c.json({ success: true }, 200);
  } catch (error) {
    console.error('Error in session exchange:', error);
    
    // Return more specific error information
    if (error instanceof Error) {
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      
      if (error.message.includes('Bad Request') || error.message.includes('400')) {
        return c.json({ 
          error: "Invalid or expired authorization code. Please try logging in again.",
          details: "The authorization code may have expired or been used already",
          retry: true
        }, 400);
      } else if (error.message.includes('500') || error.message.includes('Internal Server Error')) {
        return c.json({ 
          error: "Authentication service temporarily unavailable. Please try again later.",
          details: "The authentication service is experiencing issues",
          retry: true
        }, 503);
      } else if (error.message.includes('timeout') || error.message.includes('Timeout')) {
        return c.json({ 
          error: "Authentication request timed out. Please try again.",
          details: "The request to the authentication service timed out",
          retry: true
        }, 504);
      } else if (error.message.includes('network') || error.message.includes('fetch')) {
        return c.json({ 
          error: "Network error during authentication. Please check your connection.",
          details: "Unable to reach the authentication service",
          retry: true
        }, 503);
      }
    }
    
    return c.json({ 
      error: "Authentication failed. Please try logging in again.",
      details: "An unexpected error occurred during authentication",
      retry: true
    }, 500);
  }
});

// Enhanced Email/Password authentication routes
app.post('/api/auth/register', zValidator('json', registerSchema), async (c) => {
  const { email, password, name, captcha } = c.req.valid('json');
  
  // Basic captcha validation (in production, use Google reCAPTCHA)
  if (!captcha || captcha !== 'demo') {
    return c.json({ error: 'Invalid captcha' }, 400);
  }
  
  // Initialize email service if not already done
  if (!emailService) {
    emailService = new EmailService();
  }
  
  try {
    // Check if user already exists
    const existingUser = await c.env.DB.prepare(
      "SELECT id FROM auth_users WHERE email = ?"
    ).bind(email).first();
    
    if (existingUser) {
      return c.json({ error: 'User already exists' }, 400);
    }
    
    // Hash password and create user
    const passwordHash = await hashPassword(password);
    const verificationToken = generateToken();
    
    const result = await c.env.DB.prepare(
      `INSERT INTO auth_users (email, password_hash, role, verification_token, full_name)
       VALUES (?, ?, ?, ?, ?)`
    ).bind(email, passwordHash, 'user', verificationToken, name).run();
    
    // Send verification email
    const emailSent = await emailService.sendVerificationEmail({
      email,
      token: verificationToken,
      userName: name
    });
    
    if (!emailSent) {
      console.warn(`Failed to send verification email to ${email}`);
    }
    
    return c.json({ 
      success: true, 
      message: 'Registration successful. Please check your email for verification.',
      userId: result.meta.last_row_id 
    });
  } catch (error) {
    console.error('Registration error:', error);
    return c.json({ error: 'Registration failed' }, 500);
  }
});

app.post('/api/auth/login', zValidator('json', loginSchema), async (c) => {
  const { email, password } = c.req.valid('json');
  
  try {
    const user = await c.env.DB.prepare(
      "SELECT * FROM auth_users WHERE email = ?"
    ).bind(email).first() as any;
    
    if (!user) {
      return c.json({ error: 'Invalid credentials' }, 401);
    }
    
    // Check for account lockout
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      return c.json({ error: 'Account temporarily locked due to failed login attempts' }, 423);
    }
    
    // Verify password
    if (!await verifyPassword(password, user.password_hash)) {
      // Increment failed attempts
      const newAttempts = (user.failed_login_attempts || 0) + 1;
      let lockedUntil = null;
      
      if (newAttempts >= 5) {
        lockedUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 minutes
      }
      
      await c.env.DB.prepare(
        `UPDATE auth_users SET failed_login_attempts = ?, locked_until = ?, updated_at = CURRENT_TIMESTAMP 
         WHERE id = ?`
      ).bind(newAttempts, lockedUntil, user.id).run();
      
      return c.json({ error: 'Invalid credentials' }, 401);
    }
    
    // Check email verification (skip for admin)
    if (!user.email_verified && user.role !== 'admin') {
      return c.json({ error: 'Please verify your email before logging in' }, 403);
    }
    
    // Reset failed attempts on successful login
    await c.env.DB.prepare(
      `UPDATE auth_users SET failed_login_attempts = 0, locked_until = NULL, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`
    ).bind(user.id).run();
    
    // Create session
    const sessionToken = await createEmailAuthSession(user.id, c.env.DB);
    
    // Set session cookie
    setCookie(c, 'email_session_token', sessionToken, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: c.req.url.includes('https://'),
      maxAge: 60 * 24 * 60 * 60, // 60 days
    });
    
    return c.json({ 
      success: true, 
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        emailVerified: user.email_verified,
        fullName: user.full_name
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return c.json({ error: 'Login failed' }, 500);
  }
});

app.get('/api/auth/verify-email/:token', async (c) => {
  const token = c.req.param('token');
  
  try {
    const user = await c.env.DB.prepare(
      "SELECT id, email, full_name FROM auth_users WHERE verification_token = ?"
    ).bind(token).first() as any;
    
    if (!user) {
      // Return HTML page for better user experience
      return c.html(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>验证失败 - MLXcoreai</title>
          <meta charset="UTF-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; text-align: center; padding: 50px; }
            .container { max-width: 400px; margin: 0 auto; }
            .error { color: #e53e3e; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>验证失败</h1>
            <p class="error">验证链接无效或已过期</p>
            <a href="/login">返回登录页面</a>
          </div>
        </body>
        </html>
      `);
    }
    
    await c.env.DB.prepare(
      `UPDATE auth_users SET email_verified = 1, verification_token = NULL, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`
    ).bind(user.id).run();
    
    // Return success HTML page
    return c.html(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>验证成功 - MLXcoreai</title>
        <meta charset="UTF-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; text-align: center; padding: 50px; }
          .container { max-width: 400px; margin: 0 auto; }
          .success { color: #38a169; }
          .button { display: inline-block; background: linear-gradient(45deg, #7c3aed, #2563eb); color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>邮箱验证成功！</h1>
          <p class="success">您的账户已成功激活</p>
          <p>欢迎加入MLXcoreai，${user.full_name || user.email}！</p>
          <a href="/login" class="button">立即登录</a>
        </div>
      </body>
      </html>
    `);
  } catch (error) {
    console.error('Email verification error:', error);
    return c.html(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>验证错误 - MLXcoreai</title>
        <meta charset="UTF-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; text-align: center; padding: 50px; }
          .container { max-width: 400px; margin: 0 auto; }
          .error { color: #e53e3e; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>验证错误</h1>
          <p class="error">服务器错误，请稍后重试</p>
          <a href="/login">返回登录页面</a>
        </div>
      </body>
      </html>
    `);
  }
});

app.get('/api/auth/me', emailAuthMiddleware, async (c) => {
  const user = c.get('user') as any;
  return c.json({
    id: user.id,
    email: user.email,
    role: user.role,
    emailVerified: user.email_verified,
    createdAt: user.created_at
  });
});

app.post('/api/auth/logout', async (c) => {
  const sessionToken = getCookie(c, 'email_session_token');
  
  if (sessionToken) {
    try {
      await c.env.DB.prepare(
        "DELETE FROM auth_sessions WHERE session_token = ?"
      ).bind(sessionToken).run();
    } catch (error) {
      console.error('Logout error:', error);
    }
  }
  
  setCookie(c, 'email_session_token', '', {
    httpOnly: true,
    path: '/',
    sameSite: "lax",
    secure: c.req.url.includes('https://'),
    maxAge: 0,
  });
  
  return c.json({ success: true });
});

// Enhanced Password Reset API
app.post('/api/auth/forgot-password', async (c) => {
  const body = await c.req.json();
  
  if (!body.email) {
    return c.json({ error: 'Email is required' }, 400);
  }

  // Initialize email service if not already done
  if (!emailService) {
    emailService = new EmailService();
  }
  
  try {
    const user = await c.env.DB.prepare(
      "SELECT id, email, full_name FROM auth_users WHERE email = ?"
    ).bind(body.email).first() as any;
    
    if (!user) {
      // Don't reveal if email exists or not for security
      return c.json({ success: true, message: 'If your email exists in our system, you will receive a password reset link.' });
    }
    
    // Generate reset token
    const resetToken = generateToken();
    const resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour
    
    await c.env.DB.prepare(
      `UPDATE auth_users SET reset_token = ?, reset_token_expires_at = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`
    ).bind(resetToken, resetTokenExpires, user.id).run();
    
    // Send reset email
    const emailSent = await emailService.sendPasswordResetEmail({
      email: user.email,
      token: resetToken,
      userName: user.full_name || user.email
    });
    
    if (!emailSent) {
      console.warn(`Failed to send password reset email to ${user.email}`);
    }
    
    return c.json({ success: true, message: 'If your email exists in our system, you will receive a password reset link.' });
    
  } catch (error) {
    console.error('Password reset error:', error);
    return c.json({ error: 'Failed to process password reset request' }, 500);
  }
});

app.get("/api/users/me", async (c) => {
  try {
    // Check both authentication methods
    const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);
    const emailSessionToken = getCookie(c, 'email_session_token');
    
    let user: any = null;
    let authError: string | null = null;
    
    // Try Mocha auth first
    if (sessionToken) {
      try {
        console.log('Trying Mocha auth with session token... Length:', sessionToken.length);
        
        // Add timeout and better error handling
        const authResponse = await Promise.race([
          fetch(`${c.env.MOCHA_USERS_SERVICE_API_URL}/users/me`, {
            headers: {
              'Authorization': `Bearer ${sessionToken}`,
              'Content-Type': 'application/json'
            }
          }),
          new Promise<Response>((_, reject) => 
            setTimeout(() => reject(new Error('Request timeout')), 8000)
          )
        ]);
        
        console.log('Mocha auth response status:', authResponse.status);
        
        if (authResponse.ok) {
          const userData = await authResponse.json();
          user = userData;
          console.log('Mocha auth successful for user:', user.email || user.id);
        } else {
          const errorText = await authResponse.text().catch(() => 'Unknown error');
          authError = `Mocha auth failed with status ${authResponse.status}: ${errorText}`;
          console.log(authError);
          
          // If it's a 401, the session token might be invalid - clear it
          if (authResponse.status === 401) {
            console.log('Clearing invalid session token');
            setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
              httpOnly: true,
              path: "/",
              sameSite: "lax",
              secure: c.req.url.includes('https://'),
              maxAge: 0,
            });
          }
        }
      } catch (error) {
        authError = `Mocha auth network error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        console.log(authError);
      }
    }
    
    // Try email auth as fallback
    if (!user && emailSessionToken) {
      try {
        console.log('Trying email auth with session token...');
        const session = await c.env.DB.prepare(
          `SELECT s.*, u.* FROM auth_sessions s 
           JOIN auth_users u ON s.user_id = u.id 
           WHERE s.session_token = ? AND s.expires_at > datetime('now')`
        ).bind(emailSessionToken).first();
        
        if (session) {
          user = {
            id: session.user_id,
            email: session.email,
            role: session.role,
            emailVerified: session.email_verified,
            fullName: session.full_name,
            authType: 'email'
          };
          console.log('Email auth successful for user:', user.email);
        } else {
          console.log('Email auth failed: no valid session found');
          
          // Clear invalid email session token
          setCookie(c, 'email_session_token', '', {
            httpOnly: true,
            path: "/",
            sameSite: "lax",
            secure: c.req.url.includes('https://'),
            maxAge: 0,
          });
        }
      } catch (error) {
        console.log('Email auth failed:', error);
      }
    }
    
    if (!user) {
      console.log('No authenticated user found. Auth error:', authError);
      return c.json({ 
        error: "User not authenticated",
        details: authError || "No valid session found",
        sessionToken: sessionToken ? 'present' : 'missing',
        emailSessionToken: emailSessionToken ? 'present' : 'missing'
      }, 401);
    }
    
    console.log('Successfully retrieved user data for:', user.email || user.id);
    return c.json(user);
  } catch (error) {
    console.error('Error fetching user data:', error);
    return c.json({ 
      error: "Failed to fetch user data",
      details: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

app.get('/api/logout', async (c) => {
  try {
    const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);
    const emailSessionToken = getCookie(c, 'email_session_token');

    // Handle Mocha OAuth session
    if (typeof sessionToken === 'string' && sessionToken) {
      try {
        await deleteSession(sessionToken, {
          apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
          apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
        });
      } catch (error) {
        console.error('Error deleting Mocha session:', error);
      }
    }

    // Handle email auth session
    if (emailSessionToken) {
      try {
        await c.env.DB.prepare(
          "DELETE FROM auth_sessions WHERE session_token = ?"
        ).bind(emailSessionToken).run();
      } catch (error) {
        console.error('Error deleting email session:', error);
      }
    }

    // Clear both cookies
    setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: c.req.url.includes('https://'),
      maxAge: 0,
    });

    setCookie(c, 'email_session_token', '', {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: c.req.url.includes('https://'),
      maxAge: 0,
    });

    return c.json({ success: true }, 200);
  } catch (error) {
    console.error('Error during logout:', error);
    return c.json({ error: "Logout failed" }, 500);
  }
});

// Subscription plans API
app.get('/api/subscription-plans', async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM subscription_plans WHERE is_active = 1 ORDER BY price_monthly ASC"
  ).all();

  return c.json(results);
});

// User subscription API
app.get('/api/user-subscription', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }
  
  const subscription = await c.env.DB.prepare(
    `SELECT us.*, sp.name as plan_name, sp.features, sp.max_projects, sp.max_video_minutes, sp.max_storage_gb
     FROM user_subscriptions us 
     JOIN subscription_plans sp ON us.plan_id = sp.id 
     WHERE us.user_id = ? AND us.status = 'active'
     ORDER BY us.created_at DESC LIMIT 1`
  ).bind(user.id).first();

  return c.json(subscription);
});

// User projects API
app.get('/api/projects', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }
  
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM user_projects WHERE user_id = ? ORDER BY updated_at DESC"
  ).bind(user.id).all();

  return c.json(results);
});

app.post('/api/projects', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }
  const body = await c.req.json();

  const result = await c.env.DB.prepare(
    `INSERT INTO user_projects (user_id, title, description, type, status, config)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(
    user.id,
    body.title,
    body.description || '',
    body.type,
    'draft',
    JSON.stringify(body.config || {})
  ).run();

  const project = await c.env.DB.prepare(
    "SELECT * FROM user_projects WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(project);
});

// N8N templates API
app.get('/api/n8n-templates', async (c) => {
  const category = c.req.query('category');
  
  let query = "SELECT * FROM n8n_templates WHERE is_active = 1";
  const params = [];
  
  if (category) {
    query += " AND category = ?";
    params.push(category);
  }
  
  query += " ORDER BY usage_count DESC";
  
  const { results } = await c.env.DB.prepare(query).bind(...params).all();
  return c.json(results);
});

// Update template usage count
app.post('/api/n8n-templates/:id/use', async (c) => {
  const templateId = c.req.param('id');
  
  try {
    await c.env.DB.prepare(
      "UPDATE n8n_templates SET usage_count = usage_count + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).bind(templateId).run();
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error updating template usage:', error);
    return c.json({ error: 'Failed to update usage count' }, 500);
  }
});

// Execute N8N template with input data
app.post('/api/n8n-templates/:id/execute', async (c) => {
  // Check authentication
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);
  const emailSessionToken = getCookie(c, 'email_session_token');
  
  let authUser: any = null;
  
  // Try Mocha auth first
  if (sessionToken) {
    try {
      const authResponse = await fetch(`${c.env.MOCHA_USERS_SERVICE_API_URL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${sessionToken}`
        }
      });
      if (authResponse.ok) {
        authUser = await authResponse.json();
      }
    } catch (error) {
      console.log('Mocha auth failed, trying email auth');
    }
  }
  
  // Try email auth as fallback
  if (!authUser && emailSessionToken) {
    try {
      const session = await c.env.DB.prepare(
        `SELECT s.*, u.* FROM auth_sessions s 
         JOIN auth_users u ON s.user_id = u.id 
         WHERE s.session_token = ? AND s.expires_at > datetime('now')`
      ).bind(emailSessionToken).first();
      
      if (session) {
        authUser = {
          id: session.user_id,
          email: session.email,
          role: session.role
        };
      }
    } catch (error) {
      console.log('Email auth failed');
    }
  }
  
  if (!authUser) {
    return c.json({ error: 'User not authenticated' }, 401);
  }
  
  const templateId = c.req.param('id');
  const body = await c.req.json();
  
  if (!body.input_data || !body.project_id) {
    return c.json({ error: 'Input data and project ID are required' }, 400);
  }
  
  try {
    // Get template details
    const template = await c.env.DB.prepare(
      "SELECT * FROM n8n_templates WHERE id = ? AND is_active = 1"
    ).bind(templateId).first();
    
    if (!template) {
      return c.json({ error: 'Template not found' }, 404);
    }
    
    // Initialize N8N manager if not already done
    if (!n8nManager) {
      n8nManager = new N8NWorkflowManager(c.env.N8N_WEBHOOK_URL || '', c.env.DB);
    }
    
    // Generate execution ID
    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Try to execute real N8N workflow, fallback to simulation
    try {
      if (c.env.N8N_WEBHOOK_URL && template.template_url) {
        // Call the specific N8N workflow for this template
        const response = await fetch(template.template_url as string, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            executionId,
            templateId: template.id,
            inputData: body.input_data,
            projectId: body.project_id,
            userId: authUser.id,
            callbackUrl: `${getDeploymentUrl()}/api/internal/template-execution/callback`
          }),
        });
        
        if (!response.ok) {
          throw new Error(`N8N execution failed: ${response.status}`);
        }
        
        const result = await response.json();
        
        // Store execution record
        await c.env.DB.prepare(
          `INSERT INTO template_executions (user_id, project_id, template_id, execution_id, input_data, status)
           VALUES (?, ?, ?, ?, ?, ?)`
        ).bind(
          authUser.id,
          body.project_id,
          templateId,
          executionId,
          JSON.stringify(body.input_data),
          'running'
        ).run();
        
        return c.json({ 
          success: true, 
          executionId, 
          message: 'Template execution started',
          result: result
        });
        
      } else {
        throw new Error('N8N not configured');
      }
    } catch (n8nError) {
      console.warn(`N8N execution failed, using simulation:`, n8nError);
      
      // Fallback to simulation
      await c.env.DB.prepare(
        `INSERT INTO template_executions (user_id, project_id, template_id, execution_id, input_data, status, output_data)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        authUser.id,
        body.project_id,
        templateId,
        executionId,
        JSON.stringify(body.input_data),
        'completed',
        JSON.stringify({
          message: `模拟执行 ${template.name}`,
          processedData: body.input_data,
          result: `基于输入内容 "${body.input_data}" 的处理结果`,
          timestamp: new Date().toISOString()
        })
      ).run();
      
      return c.json({ 
        success: true, 
        executionId,
        message: 'Template executed successfully (simulated)',
        result: {
          message: `模拟执行 ${template.name}`,
          processedData: body.input_data
        }
      });
    }
    
    // Update template usage count
    await c.env.DB.prepare(
      "UPDATE n8n_templates SET usage_count = usage_count + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).bind(templateId).run();
    
  } catch (error) {
    console.error('Error executing template:', error);
    return c.json({ error: 'Failed to execute template' }, 500);
  }
});

// Enhanced admin access control - Fixed admin authentication
const checkAdminAccess = async (user: any, db: any): Promise<boolean> => {
  console.log('Checking admin access for user:', { email: user.email, role: user.role });
  
  // First priority: Check if user has admin role directly
  if (user.role === 'admin') {
    console.log('User has admin role directly');
    return true;
  }
  
  // Second priority: Check Google OAuth users with email suffix
  if (user.email && user.email.endsWith('@mlxcoreai.com')) {
    console.log('User has @mlxcoreai.com email');
    return true;
  }
  
  // Third priority: Check if user has admin role in database
  const adminUser = await db.prepare(
    "SELECT role FROM auth_users WHERE email = ? AND role = 'admin'"
  ).bind(user.email).first();
  
  if (adminUser) {
    console.log('User found in database with admin role');
    return true;
  }
  
  console.log('User does not have admin access');
  return false;
};

// Admin routes (protected with enhanced role-based access) - Support both auth methods
app.get('/api/admin/users', async (c) => {
  // Check authentication with both methods
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);
  const emailSessionToken = getCookie(c, 'email_session_token');
  
  let user: any = null;
  
  // Try Mocha auth first
  if (sessionToken) {
    try {
      const authResponse = await fetch(`${c.env.MOCHA_USERS_SERVICE_API_URL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${sessionToken}`
        }
      });
      if (authResponse.ok) {
        user = await authResponse.json();
      }
    } catch (error) {
      console.log('Mocha auth failed, trying email auth');
    }
  }
  
  // Try email auth as fallback
  if (!user && emailSessionToken) {
    try {
      const session = await c.env.DB.prepare(
        `SELECT s.*, u.* FROM auth_sessions s 
         JOIN auth_users u ON s.user_id = u.id 
         WHERE s.session_token = ? AND s.expires_at > datetime('now')`
      ).bind(emailSessionToken).first();
      
      if (session) {
        user = {
          id: session.user_id,
          email: session.email,
          role: session.role
        };
      }
    } catch (error) {
      console.log('Email auth failed');
    }
  }
  
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }
  
  const isAdmin = await checkAdminAccess(user, c.env.DB);
  if (!isAdmin) {
    return c.json({ error: 'Unauthorized' }, 403);
  }

  const { results } = await c.env.DB.prepare(
    `SELECT us.user_id, us.status, us.billing_cycle, sp.name as plan_name
     FROM user_subscriptions us
     JOIN subscription_plans sp ON us.plan_id = sp.id
     ORDER BY us.created_at DESC`
  ).all();

  return c.json(results);
});

app.get('/api/admin/stats', async (c) => {
  // Check authentication with both methods
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);
  const emailSessionToken = getCookie(c, 'email_session_token');
  
  let user: any = null;
  
  // Try Mocha auth first
  if (sessionToken) {
    try {
      const authResponse = await fetch(`${c.env.MOCHA_USERS_SERVICE_API_URL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${sessionToken}`
        }
      });
      if (authResponse.ok) {
        user = await authResponse.json();
      }
    } catch (error) {
      console.log('Mocha auth failed, trying email auth');
    }
  }
  
  // Try email auth as fallback
  if (!user && emailSessionToken) {
    try {
      const session = await c.env.DB.prepare(
        `SELECT s.*, u.* FROM auth_sessions s 
         JOIN auth_users u ON s.user_id = u.id 
         WHERE s.session_token = ? AND s.expires_at > datetime('now')`
      ).bind(emailSessionToken).first();
      
      if (session) {
        user = {
          id: session.user_id,
          email: session.email,
          role: session.role
        };
      }
    } catch (error) {
      console.log('Email auth failed');
    }
  }
  
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }
  
  const isAdmin = await checkAdminAccess(user, c.env.DB);
  if (!isAdmin) {
    return c.json({ error: 'Unauthorized' }, 403);
  }

  const totalUsers = await c.env.DB.prepare(
    "SELECT COUNT(DISTINCT user_id) as count FROM user_subscriptions"
  ).first();

  const totalProjects = await c.env.DB.prepare(
    "SELECT COUNT(*) as count FROM user_projects"
  ).first();

  const activeSubscriptions = await c.env.DB.prepare(
    "SELECT COUNT(*) as count FROM user_subscriptions WHERE status = 'active'"
  ).first();

  return c.json({
    totalUsers: totalUsers?.count || 0,
    totalProjects: totalProjects?.count || 0,
    activeSubscriptions: activeSubscriptions?.count || 0
  });
});

app.post('/api/admin/n8n-templates', async (c) => {
  // Check authentication with both methods
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);
  const emailSessionToken = getCookie(c, 'email_session_token');
  
  let user: any = null;
  
  // Try Mocha auth first
  if (sessionToken) {
    try {
      const authResponse = await fetch(`${c.env.MOCHA_USERS_SERVICE_API_URL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${sessionToken}`
        }
      });
      if (authResponse.ok) {
        user = await authResponse.json();
      }
    } catch (error) {
      console.log('Mocha auth failed, trying email auth');
    }
  }
  
  // Try email auth as fallback
  if (!user && emailSessionToken) {
    try {
      const session = await c.env.DB.prepare(
        `SELECT s.*, u.* FROM auth_sessions s 
         JOIN auth_users u ON s.user_id = u.id 
         WHERE s.session_token = ? AND s.expires_at > datetime('now')`
      ).bind(emailSessionToken).first();
      
      if (session) {
        user = {
          id: session.user_id,
          email: session.email,
          role: session.role
        };
      }
    } catch (error) {
      console.log('Email auth failed');
    }
  }
  
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }
  
  const isAdmin = await checkAdminAccess(user, c.env.DB);
  if (!isAdmin) {
    return c.json({ error: 'Unauthorized' }, 403);
  }

  const body = await c.req.json();

  const result = await c.env.DB.prepare(
    `INSERT INTO n8n_templates (name, description, category, template_url, input_schema, price)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(
    body.name,
    body.description,
    body.category,
    body.template_url,
    JSON.stringify(body.input_schema || {}),
    body.price || 0
  ).run();

  const template = await c.env.DB.prepare(
    "SELECT * FROM n8n_templates WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(template);
});

// Studio API v1 - Real N8N Workflow Integration
app.post('/api/studio/v1/run', async (c) => {
  // Check authentication with both methods
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);
  const emailSessionToken = getCookie(c, 'email_session_token');
  
  let authUser: any = null;
  
  // Try Mocha auth first
  if (sessionToken) {
    try {
      const authResponse = await fetch(`${c.env.MOCHA_USERS_SERVICE_API_URL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${sessionToken}`
        }
      });
      if (authResponse.ok) {
        authUser = await authResponse.json();
      }
    } catch (error) {
      console.log('Mocha auth failed, trying email auth');
    }
  }
  
  // Try email auth as fallback
  if (!authUser && emailSessionToken) {
    try {
      const session = await c.env.DB.prepare(
        `SELECT s.*, u.* FROM auth_sessions s 
         JOIN auth_users u ON s.user_id = u.id 
         WHERE s.session_token = ? AND s.expires_at > datetime('now')`
      ).bind(emailSessionToken).first();
      
      if (session) {
        authUser = {
          id: session.user_id,
          email: session.email,
          role: session.role
        };
      }
    } catch (error) {
      console.log('Email auth failed');
    }
  }
  
  if (!authUser) {
    return c.json({ error: 'User not authenticated' }, 401);
  }
  
  const body = await c.req.json();
  
  if (!body.input_content) {
    return c.json({ error: 'Input content is required' }, 400);
  }

  // Initialize N8N manager if not already done
  if (!n8nManager) {
    n8nManager = new N8NWorkflowManager(c.env.N8N_WEBHOOK_URL || '', c.env.DB);
  }

  // Generate unique job ID
  const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  try {
    // Create project if not provided
    let projectId = body.project_id;
    if (!projectId) {
      const projectResult = await c.env.DB.prepare(
        `INSERT INTO user_projects (user_id, title, description, type, status, config)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).bind(
        authUser.id,
        body.input_content.substring(0, 50) + (body.input_content.length > 50 ? '...' : ''),
        body.input_content,
        'video',
        'generating',
        JSON.stringify({ workflow: 'n8n_studio_v1' })
      ).run();
      projectId = projectResult.meta.last_row_id;
    }

    // Create studio job record
    await c.env.DB.prepare(
      `INSERT INTO studio_jobs (user_id, project_id, job_id, status, current_step, input_data)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).bind(
      authUser.id,
      projectId,
      jobId,
      'running',
      'initializing',
      JSON.stringify({
        input_content: body.input_content,
        preferences: body.preferences || {}
      })
    ).run();

    // Try to trigger real N8N workflow, fallback to simulation
    try {
      if (c.env.N8N_WEBHOOK_URL) {
        await n8nManager.triggerVideoGenerationWorkflow(jobId, {
          input_content: body.input_content,
          preferences: body.preferences || {}
        });
        console.log(`Real N8N workflow triggered for job ${jobId}`);
      } else {
        throw new Error('N8N webhook URL not configured');
      }
    } catch (n8nError) {
      console.warn(`N8N workflow failed, using simulation for job ${jobId}:`, n8nError);
      // Fallback to simulation
      n8nManager.simulateWorkflow(jobId, {
        input_content: body.input_content,
        preferences: body.preferences || {}
      });
    }

    return c.json({ jobId, status: 'running' }, 200);
  } catch (error) {
    console.error('Error starting studio job:', error);
    return c.json({ error: 'Failed to start video generation' }, 500);
  }
});

app.get('/api/studio/v1/status/:jobId', async (c) => {
  // Check authentication with both methods
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);
  const emailSessionToken = getCookie(c, 'email_session_token');
  
  let authUser: any = null;
  
  // Try Mocha auth first
  if (sessionToken) {
    try {
      const authResponse = await fetch(`${c.env.MOCHA_USERS_SERVICE_API_URL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${sessionToken}`
        }
      });
      if (authResponse.ok) {
        authUser = await authResponse.json();
      }
    } catch (error) {
      console.log('Mocha auth failed, trying email auth');
    }
  }
  
  // Try email auth as fallback
  if (!authUser && emailSessionToken) {
    try {
      const session = await c.env.DB.prepare(
        `SELECT s.*, u.* FROM auth_sessions s 
         JOIN auth_users u ON s.user_id = u.id 
         WHERE s.session_token = ? AND s.expires_at > datetime('now')`
      ).bind(emailSessionToken).first();
      
      if (session) {
        authUser = {
          id: session.user_id,
          email: session.email,
          role: session.role
        };
      }
    } catch (error) {
      console.log('Email auth failed');
    }
  }
  
  if (!authUser) {
    return c.json({ error: 'User not authenticated' }, 401);
  }
  
  const jobId = c.req.param('jobId');
  
  const job = await c.env.DB.prepare(
    "SELECT * FROM studio_jobs WHERE job_id = ? AND user_id = ?"
  ).bind(jobId, authUser.id).first();

  if (!job) {
    return c.json({ error: 'Job not found' }, 404);
  }

  const response: any = {
    jobId: job.job_id,
    status: job.status,
    currentStep: job.current_step,
    createdAt: job.created_at,
    updatedAt: job.updated_at
  };

  if (job.status === 'paused_for_review' && job.generated_script) {
    response.generatedScript = JSON.parse(job.generated_script as string);
  }

  if (job.timeline_data) {
    response.timeline_data = JSON.parse(job.timeline_data as string);
  }

  if (job.status === 'completed' && job.output_url) {
    response.outputUrl = job.output_url;
  }

  if (job.error_message) {
    response.error = job.error_message;
  }

  return c.json(response);
});

app.post('/api/studio/v1/resume/:jobId', async (c) => {
  // Check authentication with both methods
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);
  const emailSessionToken = getCookie(c, 'email_session_token');
  
  let authUser: any = null;
  
  // Try Mocha auth first
  if (sessionToken) {
    try {
      const authResponse = await fetch(`${c.env.MOCHA_USERS_SERVICE_API_URL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${sessionToken}`
        }
      });
      if (authResponse.ok) {
        authUser = await authResponse.json();
      }
    } catch (error) {
      console.log('Mocha auth failed, trying email auth');
    }
  }
  
  // Try email auth as fallback
  if (!authUser && emailSessionToken) {
    try {
      const session = await c.env.DB.prepare(
        `SELECT s.*, u.* FROM auth_sessions s 
         JOIN auth_users u ON s.user_id = u.id 
         WHERE s.session_token = ? AND s.expires_at > datetime('now')`
      ).bind(emailSessionToken).first();
      
      if (session) {
        authUser = {
          id: session.user_id,
          email: session.email,
          role: session.role
        };
      }
    } catch (error) {
      console.log('Email auth failed');
    }
  }
  
  if (!authUser) {
    return c.json({ error: 'User not authenticated' }, 401);
  }
  
  const jobId = c.req.param('jobId');
  const body = await c.req.json();
  
  if (!body.modifiedScript) {
    return c.json({ error: 'Modified script is required' }, 400);
  }

  const job = await c.env.DB.prepare(
    "SELECT * FROM studio_jobs WHERE job_id = ? AND user_id = ?"
  ).bind(jobId, authUser.id).first();

  if (!job) {
    return c.json({ error: 'Job not found' }, 404);
  }

  if (job.status !== 'paused_for_review') {
    return c.json({ error: 'Job is not in paused state' }, 400);
  }

  // Initialize N8N manager if not already done
  if (!n8nManager) {
    n8nManager = new N8NWorkflowManager(c.env.N8N_WEBHOOK_URL || '', c.env.DB);
  }

  try {
    // Try to resume real N8N workflow, fallback to simulation
    try {
      if (c.env.N8N_WEBHOOK_URL && job.n8n_execution_id) {
        await n8nManager.resumeWorkflow(jobId, body.modifiedScript);
        console.log(`Real N8N workflow resumed for job ${jobId}`);
      } else {
        throw new Error('N8N not available or no execution ID');
      }
    } catch (n8nError) {
      console.warn(`N8N resume failed, using simulation for job ${jobId}:`, n8nError);
      // Update job status first
      await c.env.DB.prepare(
        `UPDATE studio_jobs SET status = ?, current_step = ?, modified_script = ?, updated_at = CURRENT_TIMESTAMP 
         WHERE job_id = ?`
      ).bind(
        'running',
        'asset_generation',
        JSON.stringify(body.modifiedScript),
        jobId
      ).run();
      
      // Fallback to simulation
      n8nManager.simulateResume(jobId, body.modifiedScript);
    }

    return c.json({ success: true, status: 'running' });
  } catch (error) {
    console.error('Error resuming job:', error);
    return c.json({ error: 'Failed to resume job' }, 500);
  }
});

// N8N Workflow Status Update Callback API (for external N8N workflows)
app.post('/api/internal/workflow/update', async (c) => {
  try {
    const body = await c.req.json();
    console.log('Received N8N workflow update:', body);
    
    const { jobId, status, currentStep, data, error } = body;
    
    if (!jobId) {
      return c.json({ error: 'jobId is required' }, 400);
    }
    
    // Verify job exists
    const job = await c.env.DB.prepare(
      "SELECT id FROM studio_jobs WHERE job_id = ?"
    ).bind(jobId).first();
    
    if (!job) {
      return c.json({ error: 'Job not found' }, 404);
    }
    
    // Build update query dynamically
    const updateParts = ['status = ?', 'current_step = ?', 'updated_at = CURRENT_TIMESTAMP'];
    const values = [status || 'running', currentStep || 'processing'];
    
    if (data) {
      if (data.generatedScript) {
        updateParts.push('generated_script = ?');
        values.push(JSON.stringify(data.generatedScript));
      }
      if (data.timelineData) {
        updateParts.push('timeline_data = ?');
        values.push(JSON.stringify(data.timelineData));
      }
      if (data.outputUrl) {
        updateParts.push('output_url = ?');
        values.push(data.outputUrl);
      }
      if (data.assetsData) {
        updateParts.push('assets_data = ?');
        values.push(JSON.stringify(data.assetsData));
      }
    }
    
    if (error) {
      updateParts.push('error_message = ?');
      values.push(error);
    }
    
    values.push(jobId);
    
    const sql = `UPDATE studio_jobs SET ${updateParts.join(', ')} WHERE job_id = ?`;
    await c.env.DB.prepare(sql).bind(...values).run();
    
    console.log(`Successfully updated job ${jobId} with status: ${status}, step: ${currentStep}`);
    
    return c.json({ success: true, jobId, status });
    
  } catch (error) {
    console.error('Error handling workflow update:', error);
    return c.json({ error: 'Failed to process workflow update' }, 500);
  }
});

// Legacy callback endpoint for backwards compatibility
app.post('/api/internal/workflow/callback', async (c) => {
  try {
    const body = await c.req.json();
    
    // Initialize N8N manager if not already done
    if (!n8nManager) {
      n8nManager = new N8NWorkflowManager(c.env.N8N_WEBHOOK_URL || '', c.env.DB);
    }
    
    await n8nManager.handleWorkflowCallback(body);
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error handling N8N callback:', error);
    return c.json({ error: 'Failed to process callback' }, 500);
  }
});

// Video generation workflow API
app.post('/api/video-generation/start', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }
  
  const body = await c.req.json();
  
  if (!body.input_content || !body.project_id) {
    return c.json({ error: 'Missing required fields' }, 400);
  }

  // Simulate AI script generation
  const generatedScript = `# 视频脚本

## 开场 (0-8秒)
大家好，欢迎来到今天的产品介绍！

${body.input_content}

## 主要内容 (8-35秒)
让我为您详细介绍我们产品的核心功能和优势...

## 结语 (35-40秒)
感谢您的观看，期待与您的合作！`;

  const result = await c.env.DB.prepare(
    `INSERT INTO video_generations (user_id, project_id, input_content, generated_script, status, current_step)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(
    user.id,
    body.project_id,
    body.input_content,
    generatedScript,
    'script_review',
    'script_generated'
  ).run();

  const generation = await c.env.DB.prepare(
    "SELECT * FROM video_generations WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(generation);
});

app.get('/api/video-generation/:id', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }
  
  const id = c.req.param('id');
  const generation = await c.env.DB.prepare(
    "SELECT * FROM video_generations WHERE id = ? AND user_id = ?"
  ).bind(id, user.id).first();

  if (!generation) {
    return c.json({ error: 'Generation not found' }, 404);
  }

  return c.json(generation);
});

app.put('/api/video-generation/:id/script', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }
  
  const id = c.req.param('id');
  const body = await c.req.json();
  
  if (!body.script) {
    return c.json({ error: 'Script is required' }, 400);
  }

  await c.env.DB.prepare(
    "UPDATE video_generations SET generated_script = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?"
  ).bind(body.script, id, user.id).run();

  const generation = await c.env.DB.prepare(
    "SELECT * FROM video_generations WHERE id = ?"
  ).bind(id).first();

  return c.json(generation);
});

app.post('/api/video-generation/:id/continue', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }
  
  const id = c.req.param('id');
  await c.req.json();
  
  // Simulate timeline generation
  const timelineData = {
    segments: [
      {
        id: "1",
        title: "开场介绍",
        duration: 8,
        startTime: 0,
        thumbnail: "/api/placeholder/120/60",
        type: "video",
        color: "bg-blue-500"
      },
      {
        id: "2", 
        title: "产品展示",
        duration: 12,
        startTime: 8,
        thumbnail: "/api/placeholder/120/60",
        type: "video",
        color: "bg-purple-500"
      },
      {
        id: "3",
        title: "功能演示",
        duration: 15,
        startTime: 20,
        thumbnail: "/api/placeholder/120/60", 
        type: "video",
        color: "bg-green-500"
      },
      {
        id: "4",
        title: "总结结语", 
        duration: 5,
        startTime: 35,
        thumbnail: "/api/placeholder/120/60",
        type: "video", 
        color: "bg-orange-500"
      }
    ],
    totalDuration: 40
  };

  await c.env.DB.prepare(
    `UPDATE video_generations SET timeline_data = ?, status = ?, current_step = ?, updated_at = CURRENT_TIMESTAMP 
     WHERE id = ? AND user_id = ?`
  ).bind(
    JSON.stringify(timelineData),
    'timeline_generated',
    'timeline_editing',
    id,
    user.id
  ).run();

  const generation = await c.env.DB.prepare(
    "SELECT * FROM video_generations WHERE id = ?"
  ).bind(id).first();

  return c.json(generation);
});

app.put('/api/video-generation/:id/timeline', authMiddleware, async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }
  
  const id = c.req.param('id');
  const body = await c.req.json();
  
  if (!body.timeline_data) {
    return c.json({ error: 'Timeline data is required' }, 400);
  }

  await c.env.DB.prepare(
    "UPDATE video_generations SET timeline_data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?"
  ).bind(JSON.stringify(body.timeline_data), id, user.id).run();

  const generation = await c.env.DB.prepare(
    "SELECT * FROM video_generations WHERE id = ?"
  ).bind(id).first();

  return c.json(generation);
});

export default app;