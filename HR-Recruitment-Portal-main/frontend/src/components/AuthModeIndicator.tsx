import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, KeyRound, Copy, Check } from 'lucide-react';
import { isMockMode, setMockMode, getLatestOtp } from '../supabaseClient';

export const AuthModeIndicator: React.FC = () => {
  const [mock, setMock] = useState(isMockMode());
  const [otp, setOtp] = useState(getLatestOtp());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleOtpUpdate = () => {
      setOtp(getLatestOtp());
    };
    window.addEventListener('mock-otp-updated', handleOtpUpdate);
    return () => window.removeEventListener('mock-otp-updated', handleOtpUpdate);
  }, []);

  const handleToggle = () => {
    const nextMode = !mock;
    setMock(nextMode);
    setMockMode(nextMode);
  };

  const handleCopy = () => {
    if (!otp) return;
    navigator.clipboard.writeText(otp);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed bottom-4 right-4 z-[9999] max-w-sm w-[calc(100vw-2rem)] md:w-80 bg-slate-900/85 backdrop-blur-xl border border-slate-800 hover:border-slate-700 rounded-2xl shadow-2xl p-4 transition-all duration-300">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${mock ? 'bg-amber-500/10 text-amber-500' : 'bg-brand-500/10 text-brand-400'}`}>
            {mock ? <WifiOff className="h-4 w-4" /> : <Wifi className="h-4 w-4" />}
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200 tracking-wide uppercase">Auth Environment</h4>
            <span className={`text-[10px] font-semibold tracking-wider uppercase ${mock ? 'text-amber-500' : 'text-brand-400'}`}>
              {mock ? 'Offline Mock Mode' : 'Supabase Live'}
            </span>
          </div>
        </div>

        <button
          onClick={handleToggle}
          className={`px-3 py-1 text-[10px] font-bold rounded-lg border uppercase tracking-wider transition-all cursor-pointer ${
            mock
              ? 'border-brand-500/30 hover:border-brand-500 bg-brand-500/10 text-brand-400'
              : 'border-amber-500/30 hover:border-amber-500 bg-amber-500/10 text-amber-400'
          }`}
        >
          {mock ? 'Use Live' : 'Use Mock'}
        </button>
      </div>

      {mock && otp && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between bg-slate-950/40 rounded-xl p-2 border border-slate-800/40">
          <div className="flex items-center gap-2 text-slate-300">
            <KeyRound className="h-3.5 w-3.5 text-brand-400" />
            <span className="text-[11px] font-medium text-slate-400">Generated OTP Code:</span>
            <span className="text-sm font-bold font-mono text-brand-400 tracking-wider">{otp}</span>
          </div>

          <button
            onClick={handleCopy}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
            title="Copy Code"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-accent-500" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
      )}

      {mock && !otp && (
        <p className="mt-2 text-[10px] text-slate-500 italic text-center">
          Register or resend OTP to generate code here
        </p>
      )}
    </div>
  );
};
