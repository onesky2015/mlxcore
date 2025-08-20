// Email Service for Authentication

export interface EmailVerificationData {
  email: string;
  token: string;
  userName: string;
}

export interface PasswordResetData {
  email: string;
  token: string;
  userName: string;
}

export class EmailService {
  constructor(_apiKey?: string) {
    // API key would be used for real email service integration
  }

  /**
   * Send email verification email
   */
  async sendVerificationEmail(data: EmailVerificationData): Promise<boolean> {
    try {
      const verificationUrl = `https://wvv5kywzvcckm.mocha.app/api/auth/verify-email/${data.token}`;
      
      const emailContent = this.generateVerificationEmailHTML(data.userName, verificationUrl);
      
      // In a real implementation, this would use a service like SendGrid, AWS SES, etc.
      console.log(`
=== EMAIL VERIFICATION ===
To: ${data.email}
Subject: 验证您的MLXcoreai账户
Content: ${emailContent}
Verification URL: ${verificationUrl}
========================
      `);

      // For development, we'll simulate successful email sending
      // In production, replace this with actual email service call
      return await this.simulateEmailSend(data.email, '验证您的MLXcoreai账户', emailContent);
      
    } catch (error) {
      console.error('Failed to send verification email:', error);
      return false;
    }
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(data: PasswordResetData): Promise<boolean> {
    try {
      const resetUrl = `https://wvv5kywzvcckm.mocha.app/reset-password?token=${data.token}`;
      
      const emailContent = this.generatePasswordResetEmailHTML(data.userName, resetUrl);
      
      console.log(`
=== PASSWORD RESET ===
To: ${data.email}
Subject: 重置您的MLXcoreai密码
Content: ${emailContent}
Reset URL: ${resetUrl}
=====================
      `);

      return await this.simulateEmailSend(data.email, '重置您的MLXcoreai密码', emailContent);
      
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      return false;
    }
  }

  private generateVerificationEmailHTML(userName: string, verificationUrl: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>验证您的MLXcoreai账户</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .logo { width: 60px; height: 60px; background: linear-gradient(45deg, #7c3aed, #2563eb); border-radius: 15px; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 24px; }
        .button { display: inline-block; background: linear-gradient(45deg, #7c3aed, #2563eb); color: white; padding: 15px 30px; text-decoration: none; border-radius: 10px; font-weight: bold; margin: 20px 0; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 14px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">M</div>
            <h1>欢迎加入MLXcoreai！</h1>
        </div>
        
        <p>亲爱的 ${userName}，</p>
        
        <p>感谢您注册MLXcoreai账户！为了确保账户安全，请点击下方按钮验证您的邮箱地址：</p>
        
        <div style="text-align: center;">
            <a href="${verificationUrl}" class="button">验证邮箱地址</a>
        </div>
        
        <p>如果按钮无法点击，请复制以下链接到浏览器地址栏：</p>
        <p style="word-break: break-all; color: #7c3aed;">${verificationUrl}</p>
        
        <p>验证链接将在24小时后过期。如果您没有注册MLXcoreai账户，请忽略此邮件。</p>
        
        <div class="footer">
            <p>此邮件由MLXcoreai系统自动发送，请勿回复。</p>
            <p>如有疑问，请联系我们的客服团队。</p>
        </div>
    </div>
</body>
</html>
    `;
  }

  private generatePasswordResetEmailHTML(userName: string, resetUrl: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>重置您的MLXcoreai密码</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .logo { width: 60px; height: 60px; background: linear-gradient(45deg, #7c3aed, #2563eb); border-radius: 15px; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 24px; }
        .button { display: inline-block; background: linear-gradient(45deg, #7c3aed, #2563eb); color: white; padding: 15px 30px; text-decoration: none; border-radius: 10px; font-weight: bold; margin: 20px 0; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 14px; }
        .warning { background: #fef3cd; border: 1px solid #fdbf47; padding: 15px; border-radius: 5px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">M</div>
            <h1>重置您的密码</h1>
        </div>
        
        <p>亲爱的 ${userName}，</p>
        
        <p>我们收到了您的密码重置请求。如果这是您本人操作，请点击下方按钮重置密码：</p>
        
        <div style="text-align: center;">
            <a href="${resetUrl}" class="button">重置密码</a>
        </div>
        
        <p>如果按钮无法点击，请复制以下链接到浏览器地址栏：</p>
        <p style="word-break: break-all; color: #7c3aed;">${resetUrl}</p>
        
        <div class="warning">
            <strong>安全提醒：</strong>
            <ul>
                <li>此链接将在1小时后过期</li>
                <li>如果您没有请求重置密码，请忽略此邮件</li>
                <li>为了账户安全，请选择强密码</li>
            </ul>
        </div>
        
        <div class="footer">
            <p>此邮件由MLXcoreai系统自动发送，请勿回复。</p>
            <p>如有疑问，请联系我们的客服团队。</p>
        </div>
    </div>
</body>
</html>
    `;
  }

  private async simulateEmailSend(to: string, subject: string, _content: string): Promise<boolean> {
    // Simulate email delivery delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // In production, this would be actual email service integration
    // For now, we'll always return success for development
    console.log(`Email simulated successfully to ${to}: ${subject}`);
    return true;
  }

  
}
