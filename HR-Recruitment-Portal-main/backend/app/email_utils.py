import os
import json
import urllib.request
import urllib.error
from dotenv import load_dotenv

# Load env variables from backend root
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '..', '.env'))

RESEND_API_KEY = os.getenv("RESEND_API_KEY", "")
EMAIL_FROM = os.getenv("EMAIL_FROM", "onboarding@resend.dev")

def send_verification_email(to_email: str, code: str):
    # Print the code in backend console first for robust local fallback/testing
    print("\n" + "="*80)
    print(f"[RESEND EMAIL MOCK] Verification code for {to_email} is: {code}")
    print("="*80 + "\n")
    
    if not RESEND_API_KEY:
        print("RESEND: API Key not set in .env. Falling back to console logging.")
        return True
        
    try:
        url = "https://api.resend.com/emails"
        headers = {
            "Authorization": f"Bearer {RESEND_API_KEY}",
            "Content-Type": "application/json"
        }
        
        body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px; color: #333; margin: 0;">
            <div style="max-width: 600px; margin: 20px auto; background-color: #ffffff; padding: 40px 30px; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);">
                <div style="text-align: center; margin-bottom: 25px;">
                    <h2 style="color: #006fbf; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">GOODRICH GASKET</h2>
                    <p style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #68bb29; font-weight: bold; margin: 5px 0 0 0;">Careers Portal</p>
                </div>
                <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 25px 0;">
                <p style="font-size: 15px; line-height: 1.6; color: #4a5568;">Hello,</p>
                <p style="font-size: 15px; line-height: 1.6; color: #4a5568;">Thank you for registering at Goodrich Gasket Careers. Please verify your email address to activate your account and complete your profile setup.</p>
                <div style="text-align: center; margin: 35px 0;">
                    <div style="display: inline-block; font-size: 34px; font-weight: 800; letter-spacing: 6px; color: #006fbf; background-color: #f0f7fc; padding: 18px 36px; border-radius: 10px; border: 2px dashed #006fbf; font-family: 'Courier New', Courier, monospace;">
                        {code}
                    </div>
                </div>
                <p style="font-size: 13px; line-height: 1.5; color: #718096;">This OTP verification code is valid for 10 minutes. If you did not request this code, you can safely ignore this email.</p>
                <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 25px 0;">
                <p style="font-size: 12px; color: #a0aec0; text-align: center; margin: 0;">Goodrich Gasket Pvt. Ltd. | Chennai, INDIA</p>
            </div>
        </body>
        </html>
        """
        
        payload = {
            "from": EMAIL_FROM,
            "to": [to_email],
            "subject": "Verify Your Account - Goodrich Gasket Careers",
            "html": body
        }
        
        data = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(url, data=data, headers=headers, method="POST")
        
        with urllib.request.urlopen(req, timeout=10) as response:
            res_body = response.read().decode("utf-8")
            print(f"RESEND API: Successfully sent verification email to {to_email}")
            print(f"RESEND API Response: {res_body}")
            return True
            
    except urllib.error.HTTPError as e:
        print(f"RESEND API HTTP ERROR: {e.code} - {e.read().decode('utf-8')}")
        return False
    except Exception as e:
        print(f"RESEND API CONNECTION ERROR: {e}")
        return False
