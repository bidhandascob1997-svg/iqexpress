/**
 * IQ Express — Authentication Modal Component
 * Supports Student Login / Registration (with Phone OTP Verification) and Dedicated Admin Login.
 * Phone number is mandatory for student registration; email is optional.
 * When registering, an OTP verification code is generated & received on their phone number.
 */

import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../lib/api';
import {
  X,
  LogIn,
  UserPlus,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Sparkles,
  Lock,
  Mail,
  User as UserIcon,
  Phone,
  MessageSquare,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  KeyRound,
  Copy,
  Check
} from 'lucide-react';

export interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register' | 'admin';
  initialPortal?: 'student' | 'admin';
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  initialPortal = 'student',
  onClose,
  onSuccess,
}) => {
  const [portal, setPortal] = useState<'student' | 'admin'>(() => {
    if (initialMode === 'admin' || initialPortal === 'admin') return 'admin';
    return 'student';
  });

  const [studentMode, setStudentMode] = useState<'login' | 'register'>(() => {
    if (initialMode === 'register') return 'register';
    return 'login';
  });

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [password, setPassword] = useState('');
  
  // OTP States for Student Registration
  const [regStep, setRegStep] = useState<'form' | 'otp'>('form');
  const [otpCode, setOtpCode] = useState('');
  const [receivedOtp, setReceivedOtp] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState<number>(0);
  const [copiedOtp, setCopiedOtp] = useState(false);

  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Synchronize initial portal and modes when modal opens
  useEffect(() => {
    if (isOpen) {
      if (initialMode === 'admin' || initialPortal === 'admin') {
        setPortal('admin');
        setStudentMode('login');
      } else {
        setPortal('student');
        setStudentMode(initialMode === 'register' ? 'register' : 'login');
      }
      setRegStep('form');
      setOtpCode('');
      setReceivedOtp(null);
      setError('');
      setSuccessMessage('');
    }
  }, [isOpen, initialMode, initialPortal]);

  // Resend OTP Countdown Timer
  useEffect(() => {
    let interval: any = null;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendTimer]);

  if (!isOpen) return null;

  // Step 1: Send OTP for Student Registration
  const handleSendOtp = async () => {
    setError('');
    setSuccessMessage('');

    if (!name.trim()) {
      setError('Full Name is required.');
      return;
    }
    if (!phone.trim()) {
      setError('Phone Number is mandatory for registration.');
      return;
    }
    if (phone.trim().length < 6) {
      setError('Please enter a valid Phone Number (at least 6-10 digits).');
      return;
    }
    if (!password.trim() || password.trim().length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.sendOtp(phone.trim());
      if (res.otp) {
        setReceivedOtp(res.otp);
      }
      setRegStep('otp');
      setResendTimer(60);
      setSuccessMessage(`OTP code has been sent to +${phone.trim().replace(/^\+/, '')}`);
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP to this phone number.');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (resendTimer > 0 || loading) return;
    setError('');
    setLoading(true);
    try {
      const res = await api.sendOtp(phone.trim());
      if (res.otp) {
        setReceivedOtp(res.otp);
      }
      setResendTimer(60);
      setSuccessMessage('A fresh OTP code has been sent to your phone.');
    } catch (err: any) {
      setError(err.message || 'Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Copy or Auto-Fill OTP helper
  const handleCopyAndFillOtp = () => {
    if (receivedOtp) {
      setOtpCode(receivedOtp);
      navigator.clipboard?.writeText?.(receivedOtp);
      setCopiedOtp(true);
      setTimeout(() => setCopiedOtp(false), 2500);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    // If student registration in form step, initiate OTP first
    if (portal === 'student' && studentMode === 'register' && regStep === 'form') {
      await handleSendOtp();
      return;
    }

    setLoading(true);

    try {
      if (portal === 'admin') {
        // Admin Login Only
        const identifier = loginIdentifier.trim() || email.trim() || phone.trim();
        if (!identifier) {
          setError('Please enter Admin Email or Phone.');
          setLoading(false);
          return;
        }

        const res = await api.login({ identifier, password: password.trim() });
        if (res.user.role !== 'admin') {
          setError('This account does not have Admin privileges.');
          setLoading(false);
          return;
        }
        onSuccess(res.user);
        onClose();
      } else if (studentMode === 'login') {
        // Student Login with Email or Phone
        const identifier = loginIdentifier.trim() || phone.trim() || email.trim();
        if (!identifier) {
          setError('Please enter your Phone Number or Email.');
          setLoading(false);
          return;
        }

        const res = await api.login({ identifier, password: password.trim() });
        onSuccess(res.user);
        onClose();
      } else {
        // Student Registration Step 2: Verify OTP and create account
        if (!otpCode.trim()) {
          setError('Please enter the 6-digit OTP received on your phone.');
          setLoading(false);
          return;
        }

        const res = await api.register({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          password: password.trim(),
          otp: otpCode.trim(),
          role: 'student',
        });
        onSuccess(res.user);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs transition-opacity animate-fade-in">
      <div className="bg-[#161618] w-full max-w-md rounded-3xl shadow-2xl border border-white/10 overflow-hidden relative">
        {/* Header */}
        <div className="p-6 bg-[#111112] text-white border-b border-white/10 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-1.5 text-amber-400 font-bold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>IQ Express Authentication</span>
          </div>

          <h2 className="text-2xl font-black text-white">
            {portal === 'admin'
              ? 'Admin Login'
              : studentMode === 'login'
              ? 'Student Login'
              : regStep === 'otp'
              ? 'Verify Phone OTP'
              : 'Student Registration'}
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            {portal === 'admin'
              ? 'Enter your credentials to access Admin Control Panel'
              : studentMode === 'login'
              ? 'Sign in to practice math quizzes and track your IQ rank'
              : regStep === 'otp'
              ? `Enter the 6-digit code received on ${phone}`
              : 'Register with your phone number to receive a verification OTP'}
          </p>

          {/* Portal Switcher Tabs (Only if not in active OTP verification step) */}
          {regStep === 'form' && (
            <div className="grid grid-cols-2 gap-2 mt-4 p-1 bg-zinc-900/90 rounded-2xl border border-white/5">
              <button
                id="tab-auth-student"
                type="button"
                onClick={() => {
                  setPortal('student');
                  setError('');
                  setSuccessMessage('');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  portal === 'student'
                    ? 'bg-white/10 text-white shadow-xs border border-white/10'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <UserCheck className="w-4 h-4 text-amber-400" />
                <span>Student</span>
              </button>

              <button
                id="tab-auth-admin"
                type="button"
                onClick={() => {
                  setPortal('admin');
                  setError('');
                  setSuccessMessage('');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  portal === 'admin'
                    ? 'bg-amber-500 text-black shadow-md font-extrabold'
                    : 'text-zinc-400 hover:text-amber-400'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin</span>
              </button>
            </div>
          )}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Admin Info Shield Header */}
          {portal === 'admin' && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-[12px] text-amber-300/90 flex items-center gap-2 font-bold text-amber-400">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Administrator Secure Gateway</span>
            </div>
          )}

          {/* ========================================================================= */}
          {/* STEP 1: REGISTRATION FORM (Full Name, Mandatory Phone, Optional Email, Password) */}
          {/* ========================================================================= */}
          {portal === 'student' && studentMode === 'register' && regStep === 'form' && (
            <>
              {/* 1. Full Name */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1 flex items-center gap-1.5">
                  <UserIcon className="w-3.5 h-3.5 text-amber-500" />
                  <span>Full Name *</span>
                </label>
                <input
                  id="input-auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Das"
                  className="w-full px-3.5 py-2.5 text-sm bg-zinc-900 border border-white/10 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all font-semibold"
                />
              </div>

              {/* 2. Mandatory Mobile Phone Number */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-amber-500" />
                    <span>Phone Number (Mobile) *</span>
                  </span>
                  <span className="text-[10px] text-amber-400 font-bold bg-amber-400/10 px-2 py-0.5 rounded-md border border-amber-400/20">
                    OTP will be sent
                  </span>
                </label>
                <div className="relative">
                  <input
                    id="input-auth-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full px-3.5 py-2.5 text-sm bg-zinc-900 border border-white/10 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all font-mono"
                  />
                </div>
              </div>

              {/* 3. Optional Email */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Email Address (Optional)</span>
                </label>
                <input
                  id="input-auth-email-optional"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. student@gmail.com (Optional)"
                  className="w-full px-3.5 py-2.5 text-sm bg-zinc-900 border border-white/10 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all font-mono text-xs sm:text-sm"
                />
              </div>

              {/* 4. Password */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-500" />
                  <span>Create Password *</span>
                </label>
                <input
                  id="input-auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm bg-zinc-900 border border-white/10 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all font-mono"
                />
              </div>
            </>
          )}

          {/* ========================================================================= */}
          {/* STEP 2: OTP VERIFICATION SCREEN */}
          {/* ========================================================================= */}
          {portal === 'student' && studentMode === 'register' && regStep === 'otp' && (
            <div className="space-y-4 animate-fade-in">
              {/* Received OTP Notification Card */}
              {receivedOtp && (
                <div className="bg-gradient-to-r from-amber-500/15 to-orange-500/10 border border-amber-500/30 rounded-2xl p-3.5 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                      <MessageSquare className="w-4 h-4 text-amber-400" />
                      <span>SMS Received on {phone}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyAndFillOtp}
                      className="px-2 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1"
                    >
                      {copiedOtp ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>Filled!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Fill Code</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-between bg-black/40 px-3 py-2 rounded-xl border border-white/5">
                    <span className="text-xs text-zinc-300">Verification Code:</span>
                    <span className="font-mono text-lg font-black text-amber-400 tracking-widest">
                      {receivedOtp}
                    </span>
                  </div>
                </div>
              )}

              {/* OTP Code Input */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                    <span>Enter 6-Digit OTP Code *</span>
                  </span>
                  <span className="text-xs text-zinc-400 font-mono">
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Ready to resend'}
                  </span>
                </label>

                <input
                  id="input-auth-otp"
                  type="text"
                  maxLength={6}
                  required
                  autoFocus
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                  placeholder="• • • • • •"
                  className="w-full text-center tracking-[0.4em] text-2xl font-mono font-black py-3 bg-zinc-900 border border-white/20 rounded-2xl text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all shadow-inner"
                />
              </div>

              {/* Resend OTP & Edit Number Controls */}
              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setRegStep('form');
                    setError('');
                    setSuccessMessage('');
                  }}
                  className="text-zinc-400 hover:text-white transition-colors cursor-pointer flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change Number</span>
                </button>

                <button
                  type="button"
                  disabled={resendTimer > 0 || loading}
                  onClick={handleResendOtp}
                  className={`font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    resendTimer > 0 || loading
                      ? 'text-zinc-600 cursor-not-allowed'
                      : 'text-amber-400 hover:text-amber-300 hover:underline'
                  }`}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{resendTimer > 0 ? `Resend (${resendTimer}s)` : 'Resend OTP'}</span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* LOGIN IDENTIFIER & PASSWORD (For Admin Login OR Student Login) */}
          {/* ========================================================================= */}
          {(portal === 'admin' || (portal === 'student' && studentMode === 'login')) && (
            <>
              {/* Identifier Field */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1 flex items-center gap-1.5">
                  {portal === 'admin' ? (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                      <span>Admin Username / Email / Phone *</span>
                    </>
                  ) : (
                    <>
                      <Phone className="w-3.5 h-3.5 text-amber-500" />
                      <span>Phone Number or Email *</span>
                    </>
                  )}
                </label>
                <input
                  id="input-auth-login-identifier"
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder={portal === 'admin' ? 'Enter Admin Email or Phone' : 'Enter Phone Number or Email'}
                  className="w-full px-3.5 py-2.5 text-sm bg-zinc-900 border border-white/10 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all font-mono text-xs sm:text-sm"
                />
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-500" />
                  <span>Password *</span>
                </label>
                <input
                  id="input-auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm bg-zinc-900 border border-white/10 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all font-mono"
                />
              </div>
            </>
          )}

          {/* Main Action Submit Button */}
          <button
            id="btn-auth-submit"
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-black font-extrabold text-sm rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98]"
          >
            {loading ? (
              <span>Processing...</span>
            ) : portal === 'admin' ? (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Login to Admin Panel</span>
              </>
            ) : studentMode === 'login' ? (
              <>
                <LogIn className="w-4 h-4" />
                <span>Login as Student</span>
              </>
            ) : regStep === 'form' ? (
              <>
                <MessageSquare className="w-4 h-4" />
                <span>Receive OTP & Continue</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Verify OTP & Complete Registration</span>
              </>
            )}
          </button>

          {/* Student Mode Switcher (Strictly ONLY shown for student portal - NEVER for Admin) */}
          {portal === 'student' && regStep === 'form' && (
            <div className="text-center pt-2 border-t border-white/5">
              {studentMode === 'login' ? (
                <p className="text-xs text-zinc-400">
                  New Student?{' '}
                  <button
                    id="btn-switch-to-register"
                    type="button"
                    onClick={() => {
                      setStudentMode('register');
                      setRegStep('form');
                      setError('');
                      setSuccessMessage('');
                    }}
                    className="font-bold text-amber-400 hover:underline cursor-pointer"
                  >
                    Register with Phone OTP
                  </button>
                </p>
              ) : (
                <p className="text-xs text-zinc-400">
                  Already have a student account?{' '}
                  <button
                    id="btn-switch-to-login"
                    type="button"
                    onClick={() => {
                      setStudentMode('login');
                      setRegStep('form');
                      setError('');
                      setSuccessMessage('');
                    }}
                    className="font-bold text-amber-400 hover:underline cursor-pointer"
                  >
                    Login here
                  </button>
                </p>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
