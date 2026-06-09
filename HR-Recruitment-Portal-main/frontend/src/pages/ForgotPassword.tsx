import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, KeyRound, CheckCircle, Loader2, ArrowLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { useToastStore } from '../store/useToastStore';

export const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const addToast = useToastStore((state) => state.addToast);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(''));
  const [newPassword, setNewPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Resend Countdown
  const [resendTimer, setResendTimer] = useState(30);

  const inputRefs = useRef<HTMLInputElement[]>([]);

  useEffect(() => {
    if (step === 2 && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [step]);

  useEffect(() => {
    if (resendTimer > 0 && step === 2) {
      const interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [resendTimer, step]);

  useEffect(() => {
    // Check if user came from a Supabase recovery email link
    const handleHashCheck = () => {
      const hash = window.location.hash;
      const search = window.location.search;
      
      // Parse parameters from either hash or search parameters
      let token: string | null = null;
      let type: string | null = null;
      
      if (hash && hash.includes('access_token')) {
        const params = new URLSearchParams(hash.substring(1));
        token = params.get('access_token');
        type = params.get('type');
      } else if (search) {
        const params = new URLSearchParams(search);
        token = params.get('access_token');
        type = params.get('type');
      }
      
      if (token && (type === 'recovery' || hash.includes('type=recovery') || !type)) {
        localStorage.setItem('token', token);
        addToast("Email recovery link verified. Please set your new password.", "success");
        setStep(3);
        // Clear hash/query from URL
        window.history.replaceState(null, '', window.location.pathname);
      }
    };

    handleHashCheck();
    window.addEventListener('hashchange', handleHashCheck);
    return () => window.removeEventListener('hashchange', handleHashCheck);
  }, [addToast]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'http://localhost:5173/forgot-password',
      });

      if (resetError) throw resetError;

      addToast("Password reset code sent to your email.", "success");
      setStep(2);
      setResendTimer(30);
    } catch (err: any) {
      console.error(err);
      const msg = err.message || "Failed to request password reset. Check email address.";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (element: HTMLInputElement, index: number) => {
    const value = element.value;
    if (isNaN(Number(value))) return;

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    if (value && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace') {
      const newOtp = [...otp];
      if (!otp[index] && index > 0) {
        newOtp[index - 1] = '';
        setOtp(newOtp);
        inputRefs.current[index - 1].focus();
      } else {
        newOtp[index] = '';
        setOtp(newOtp);
      }
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    if (pastedData.length !== 6 || isNaN(Number(pastedData))) return;

    const newOtp = pastedData.split('');
    setOtp(newOtp);
    
    if (inputRefs.current[5]) {
      inputRefs.current[5].focus();
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const verificationCode = otp.join('');
    if (verificationCode.length !== 6) {
      setError("Please enter all 6 digits.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: verifyError } = await supabase.auth.verifyOtp({
        email,
        token: verificationCode,
        type: 'recovery',
      });

      if (verifyError) throw verifyError;

      // Supabase verifyOtp automatically establishes session and logs user in.
      const token = data?.session?.access_token;
      if (token) {
        localStorage.setItem('token', token);
      }

      addToast("Code verified successfully. Set your new password.", "success");
      setStep(3);
    } catch (err: any) {
      console.error(err);
      const msg = err.message || "Invalid code. Please try again.";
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
      const { error: resendError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'http://localhost:5173/forgot-password',
      });

      if (resendError) throw resendError;

      addToast("A new verification code has been sent to your email.", "success");
      setResendTimer(30);
    } catch (err: any) {
      console.error(err);
      const msg = err.message || "Failed to resend code.";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setIsResending(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) throw updateError;

      setIsSuccess(true);
      addToast("Password reset successfully. Redirecting to login...", "success");
      setTimeout(() => {
        // Clear token since password was updated, force user to log in manually
        localStorage.removeItem('token');
        navigate('/login');
      }, 2500);
    } catch (err: any) {
      console.error(err);
      const msg = err.message || "Failed to reset password. Please try again.";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-slate-950 text-slate-100 relative overflow-hidden p-4">
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-accent-500/10 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl z-10"
      >
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="p-3 bg-brand-500/10 border border-brand-500/30 text-brand-400 rounded-2xl mb-4 shadow-inner">
            {isSuccess ? (
              <CheckCircle className="h-8 w-8 text-accent-500 animate-bounce" />
            ) : (
              <KeyRound className="h-8 w-8 text-brand-400" />
            )}
          </div>
          <h2 className="font-display font-extrabold text-2xl md:text-3xl bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent uppercase tracking-tight">
            Reset Password
          </h2>
          <p className="text-xs text-slate-450 mt-2">
            {step === 1 && "Enter your email to receive a recovery code"}
            {step === 2 && `Enter the 6-digit OTP code sent to ${email}`}
            {step === 3 && !isSuccess && "Choose a strong password to secure your account"}
            {isSuccess && "Password updated successfully!"}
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

        <AnimatePresence mode="wait">
          {/* STEP 1: Enter Email */}
          {step === 1 && (
            <motion.form
              key="step1"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleEmailSubmit}
              className="flex flex-col gap-5"
            >
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
                    <Mail className="h-4 w-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-sm text-slate-100 placeholder-slate-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 group transition-all cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                ) : (
                  <>
                    <span>Send Verification Code</span>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </button>
            </motion.form>
          )}

          {/* STEP 2: Verify OTP */}
          {step === 2 && (
            <motion.form
              key="step2"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleOtpSubmit}
              className="flex flex-col gap-6"
            >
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
                    onChange={(e) => handleOtpChange(e.target, index)}
                    onKeyDown={(e) => handleOtpKeyDown(e, index)}
                    onPaste={index === 0 ? handleOtpPaste : undefined}
                    className="w-12 h-14 md:w-14 md:h-16 text-center text-xl font-bold bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 text-slate-100 transition-all"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                ) : (
                  <span>Verify Code</span>
                )}
              </button>

              <div className="text-center text-xs text-slate-400">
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
            </motion.form>
          )}

          {/* STEP 3: New Password */}
          {step === 3 && (
            <motion.form
              key="step3"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handlePasswordSubmit}
              className="flex flex-col gap-5"
            >
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  New Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-sm text-slate-100 placeholder-slate-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || isSuccess}
                className="w-full mt-2 py-3 bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                ) : (
                  <span>Update Password</span>
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Back Link */}
        {!isSuccess && (
          <div className="mt-8 pt-6 border-t border-slate-800/60 text-center">
            <Link
              to="/login"
              className="text-xs font-medium text-slate-450 hover:text-slate-200 transition-colors inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="h-3 w-3" />
              Back to login
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
