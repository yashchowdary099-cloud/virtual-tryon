import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Smartphone, KeyRound, ArrowRight, ShieldCheck, AlertCircle, RotateCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { sendPhoneOtp, verifyPhoneOtp, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [step, setStep] = useState('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const phoneInputRef = useRef(null);
  const otpInputRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  useEffect(() => {
    if (step === 'otp') {
      otpInputRef.current?.focus();
    } else {
      phoneInputRef.current?.focus();
    }
  }, [step]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    const cleaned = phoneNumber.replace(/\D/g, '');
    if (!/^\d{10}$/.test(cleaned)) {
      setErrorMessage('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await sendPhoneOtp(cleaned);
      setPhoneNumber(cleaned);
      setStatusMessage(res.message || 'Verification code sent.');
      setStep('otp');
    } catch (err) {
      setErrorMessage(err.message || 'Unable to send OTP right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanedOtp = otp.trim();
    if (!/^\d{4}$/.test(cleanedOtp)) {
      setErrorMessage('Please enter the 4-digit verification code.');
      return;
    }

    try {
      setSubmitting(true);
      await verifyPhoneOtp(phoneNumber, cleanedOtp);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMessage(err.message || 'Verification failed. Please check the OTP and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto px-4 py-12"
    >
      <div className="bg-white rounded-3xl border border-[#E8E2D5] p-8 shadow-[0_12px_40px_rgba(0,0,0,0.04)]">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#FAF7F2] border border-[#E8E2D5] flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-6 h-6 text-[#6E5228]" aria-hidden="true" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-[#1A1817]">
            {step === 'phone' ? 'Sign In to Checkout' : 'Verify Your Number'}
          </h1>
          <p className="text-xs text-[#6E675F] mt-2 leading-relaxed">
            {step === 'phone'
              ? 'Enter your 10-digit mobile number to access checkout and your protected order history.'
              : `Enter the 4-digit OTP sent to +91 ${phoneNumber}.`}
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-2xl bg-[#FFF8F6] border border-[#F5C2B8] text-xs text-[#B85C38] font-medium flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {statusMessage && !errorMessage && (
          <div
            role="status"
            aria-live="polite"
            className="mb-5 p-3.5 rounded-2xl bg-[#F4F9F4] border border-[#C2E0C2] text-xs text-[#2E6B2E] font-medium"
          >
            {statusMessage}
          </div>
        )}

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-phone"
                className="block text-[11px] font-extrabold text-[#6E5228] uppercase tracking-wider mb-1.5"
              >
                Mobile Number (+91)
              </label>
              <div className="relative">
                <Smartphone
                  className="w-4 h-4 text-[#6E675F] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  ref={phoneInputRef}
                  id="login-phone"
                  name="phoneNumber"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  placeholder="9876543210"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                  aria-invalid={Boolean(errorMessage)}
                  aria-describedby="phone-hint"
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl pl-10 pr-4 py-3 text-sm text-[#1A1817] placeholder-[#6E675F]"
                  required
                />
              </div>
              <p id="phone-hint" className="text-[11px] text-[#6E675F] mt-1">
                10 digits without country code.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-full bg-[#1A1817] hover:bg-[#2D2A26] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all"
            >
              {submitting ? 'Sending OTP...' : 'Send Verification OTP'}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-otp"
                className="block text-[11px] font-extrabold text-[#6E5228] uppercase tracking-wider mb-1.5"
              >
                4-Digit OTP Code
              </label>
              <div className="relative">
                <KeyRound
                  className="w-4 h-4 text-[#6E675F] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  ref={otpInputRef}
                  id="login-otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={4}
                  placeholder="1234"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  aria-invalid={Boolean(errorMessage)}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl pl-10 pr-4 py-3 text-sm font-mono tracking-widest text-[#1A1817]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-full bg-[#1A1817] hover:bg-[#2D2A26] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all"
            >
              {submitting ? 'Verifying...' : 'Verify & Continue'}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('phone');
                setOtp('');
                setErrorMessage('');
                setStatusMessage('');
              }}
              className="w-full py-2.5 px-4 rounded-full bg-[#FAF7F2] hover:bg-[#F4EFE6] text-[#1A1817] border border-[#E8E2D5] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Change Mobile Number
            </button>
          </form>
        )}
      </div>
    </motion.div>
  );
}
