import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ArrowLeft, Mail, RefreshCw, CheckCircle } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { useToastStore } from '../store/useToastStore';

export const VerifyEmail: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  const addToast = useToastStore((state) => state.addToast);

  const [otp, setOtp] = useState<string[]>(new Array(6).fill(''));
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Resend Timer Countdown (starts at 30s)
  const [resendTimer, setResendTimer] = useState(30);

  const inputRefs = useRef<HTMLInputElement[]>([]);

  useEffect(() => {
    if (!email) {
      setError("No email address specified. Please navigate back to registration.");
    }
  }, [email]);

  // Handle countdown
  useEffect(() => {
    if (resendTimer > 0) {
      const interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [resendTimer]);

  // Focus the first input box on load
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChange = (element: HTMLInputElement, index: number) => {
    const value = element.value;
    if (isNaN(Number(value))) return; // Allow only digits

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1); // Keep only the last character typed
    setOtp(newOtp);

    // Auto-focus next input box
    if (value && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace') {
      const newOtp = [...otp];
      if (!otp[index] && index > 0) {
        // If current box is empty, clear previous box and focus it
        newOtp[index - 1] = '';
        setOtp(newOtp);
        inputRefs.current[index - 1].focus();
      } else {
        // Clear current box
        newOtp[index] = '';
        setOtp(newOtp);
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    if (pastedData.length !== 6 || isNaN(Number(pastedData))) return;

    const newOtp = pastedData.split('');
    setOtp(newOtp);
    
    // Focus last box
    if (inputRefs.current[5]) {
      inputRefs.current[5].focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const verificationCode = otp.join('');
    if (verificationCode.length !== 6) {
      setError("Please enter all 6 digits of the verification code.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email,
        token: verificationCode,
        type: 'signup',
      });

      if (verifyError) throw verifyError;

      setIsSuccess(true);
      addToast("Email verified successfully! You can now sign in.", "success");
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } catch (err: any) {
      console.error(err);
      const msg = err.message || "Email verification failed. Please check the code and try again.";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0 || isResending) return;
    
    setIsResending(true);
    setError(null);

    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: email,
      });

      if (resendError) throw resendError;

      addToast("A new verification code has been sent to your email.", "success");
      setResendTimer(30); // Reset timer
    } catch (err: any) {
      console.error(err);
      const msg = err.message || "Failed to resend code. Please try again.";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-slate-950 text-slate-100 relative overflow-hidden p-4">
      {/* Background Gradients */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-accent-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Verification Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl z-10"
      >
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="p-3 bg-brand-500/10 border border-brand-500/30 text-brand-400 rounded-2xl mb-4">
            {isSuccess ? (
              <CheckCircle className="h-7 w-7 text-accent-500 animate-bounce" />
            ) : (
              <Mail className="h-7 w-7 text-brand-400" />
            )}
          </div>
          <h2 className="font-display font-extrabold text-2xl md:text-3xl bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent uppercase tracking-tight">
            Verify Email
          </h2>
          <p className="text-xs text-slate-400 mt-2">
            We sent a 6-digit verification code to <span className="font-semibold text-brand-400">{email || 'your email'}</span>
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium text-center"
          >
            {error}
          </motion.div>
        )}

        {isSuccess ? (
          <div className="flex flex-col items-center justify-center py-6 gap-2 text-center text-accent-400 font-semibold text-sm">
            <p>Verification successful!</p>
            <p className="text-xs text-slate-500 font-normal">Redirecting to Sign In...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* 6 Digit Inputs */}
            <div className="flex justify-between gap-2.5 my-2">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  type="text"
                  maxLength={1}
                  ref={(el) => {
                    if (el) inputRefs.current[index] = el;
                  }}
                  value={digit}
                  onChange={(e) => handleChange(e.target, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  onPaste={index === 0 ? handlePaste : undefined}
                  className="w-12 h-14 md:w-14 md:h-16 text-center text-xl font-bold bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 text-slate-100 transition-all"
                />
              ))}
            </div>

            {/* Submit Code */}
            <button
              type="submit"
              disabled={isLoading || !email}
              className="w-full py-3 bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-white" />
              ) : (
                <span>Confirm Code</span>
              )}
            </button>
          </form>
        )}

        {/* Resend details & footer */}
        {!isSuccess && (
          <div className="mt-8 pt-6 border-t border-slate-800/60 flex flex-col items-center gap-4">
            <div className="text-xs text-slate-400 text-center">
              Didn't receive the email?{' '}
              {resendTimer > 0 ? (
                <span className="font-semibold text-slate-500">
                  Resend in {resendTimer}s
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={isResending}
                  className="font-bold text-brand-400 hover:text-brand-300 transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  {isResending ? (
                    <RefreshCw className="h-3 w-3 animate-spin" />
                  ) : (
                    "Resend code"
                  )}
                </button>
              )}
            </div>
            
            <Link
              to="/register"
              className="text-xs font-semibold text-slate-500 hover:text-slate-300 transition-colors inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign Up
            </Link>
            <span className="text-[11px] text-slate-600">or</span>
            <Link
              to="/login"
              className="text-xs font-bold text-brand-400 hover:text-brand-300 transition-colors inline-flex items-center gap-1.5"
            >
              Go to Sign In
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default VerifyEmail;
