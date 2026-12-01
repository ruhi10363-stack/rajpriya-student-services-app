import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Info, Loader2 } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../contexts/AuthContext';
import { DEHRADUN_AREAS, DEHRADUN_COLLEGES } from '../data/demoData';

interface AuthPageProps {
  initialMode: 'signin' | 'signup';
  onBack: () => void;
}

export function AuthPage({ initialMode, onBack }: AuthPageProps) {
  const {
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendResetEmail,
    authError,
    clearAuthError,
  } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(initialMode);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Sign In State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Sign Up State (Customer or Provider only — never Admin)
  const [role, setRole] = useState<'customer' | 'provider'>('customer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [area, setArea] = useState('Prem Nagar');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Forgot Password
  const [resetEmail, setResetEmail] = useState('');

  const switchMode = (next: 'signin' | 'signup' | 'forgot') => {
    setMode(next);
    setLocalError(null);
    setSuccessMessage(null);
    clearAuthError();
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage(null);

    if (!loginEmail.trim() || !loginPassword) {
      setLocalError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmail(loginEmail, loginPassword, rememberMe);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage(null);

    if (fullName.trim().length < 2) {
      setLocalError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 7) {
      setLocalError('Please enter a valid phone number.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setLocalError('Please accept the Terms and Conditions to create an account.');
      return;
    }

    setSubmitting(true);
    try {
      await signUpWithEmail({
        name: fullName,
        email,
        phone,
        password,
        role,
        college: role === 'customer' ? college : '',
        area,
      });
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage(null);

    if (!resetEmail.includes('@')) {
      setLocalError('Enter the email address associated with your account.');
      return;
    }

    setSubmitting(true);
    try {
      await sendResetEmail(resetEmail);
      setSuccessMessage('Password reset instructions have been sent to your email.');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not send reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle(mode === 'signup' ? role : 'customer');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-[#FAF8FF] flex flex-col justify-center py-8 px-4 sm:px-6">
      <div className="max-w-lg w-full mx-auto">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-violet-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Rajpriya
        </button>

        <div className="bg-white border border-violet-200 rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-6">
            <BrandMark className="w-9 h-9" />
            <div>
              <h1 className="font-display text-xl font-extrabold text-violet-950 leading-tight">
                {mode === 'signin'
                  ? 'Welcome back to Rajpriya'
                  : mode === 'signup'
                  ? 'Create your Rajpriya account'
                  : 'Reset your password'}
              </h1>
              <p className="text-xs text-slate-500">
                Local Services. Student-Friendly. Simplified.
              </p>
            </div>
          </div>

          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 gap-1 p-1 bg-violet-50 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                  mode === 'signin'
                    ? 'bg-white text-violet-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                  mode === 'signup'
                    ? 'bg-white text-violet-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          {displayError && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 leading-relaxed"
            >
              {displayError}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 leading-relaxed"
            >
              {successMessage}
            </div>
          )}

          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="student@upes.ac.in"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-violet-300 text-violet-900 focus:ring-violet-700"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="font-semibold text-violet-900 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] py-2.5 rounded-xl bg-violet-900 text-white text-sm font-semibold hover:bg-violet-800 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Sign In
              </button>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  I am joining Rajpriya as
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('customer')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                      role === 'customer'
                        ? 'border-violet-900 bg-violet-50 text-violet-950'
                        : 'border-violet-100 bg-white text-slate-600 hover:border-violet-200'
                    }`}
                  >
                    Student / Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('provider')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                      role === 'provider'
                        ? 'border-violet-900 bg-violet-50 text-violet-950'
                        : 'border-violet-100 bg-white text-slate-600 hover:border-violet-200'
                    }`}
                  >
                    Service Provider
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {role === 'provider' ? 'Owner / Business Name *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={role === 'provider' ? 'Doon Steam & Wash' : 'Aarav Sharma'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {role === 'customer' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      College Name (Optional)
                    </label>
                    <select
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm bg-white focus:outline-none focus:border-violet-700"
                    >
                      <option value="">Select College</option>
                      {DEHRADUN_COLLEGES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className={role === 'provider' ? 'sm:col-span-2' : ''}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {role === 'provider' ? 'Service Area in Dehradun' : 'Hostel / Area (Optional)'}
                  </label>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm bg-white focus:outline-none focus:border-violet-700"
                  >
                    {DEHRADUN_AREAS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password *
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 rounded border-violet-300 text-violet-900 focus:ring-violet-700"
                />
                <span>
                  I accept Rajpriya&apos;s Terms of Service and understand that payments are arranged
                  directly with local service providers.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] py-2.5 rounded-xl bg-violet-900 text-white text-sm font-semibold hover:bg-violet-800 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Create Account
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <p className="text-xs text-slate-600">
                Enter your registered email address and Firebase will send you a password reset link.
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] py-2.5 rounded-xl bg-violet-900 text-white text-sm font-semibold hover:bg-violet-800 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Send Reset Link
              </button>

              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="w-full text-xs font-semibold text-violet-900 hover:underline py-1"
              >
                Back to Sign In
              </button>
            </form>
          )}

          {mode !== 'forgot' && (
            <div className="mt-6 pt-5 border-t border-violet-100">
              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleSignIn}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border border-violet-200 bg-[#FAF8FF] hover:bg-violet-50 text-slate-800 text-xs font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                Continue with Google
              </button>

              <div className="mt-4 flex items-start gap-2 text-[11px] text-slate-500">
                <Info className="w-3.5 h-3.5 text-violet-700 shrink-0 mt-0.5" />
                <span>
                  Email/Password accounts require Email/Password provider enabled in Firebase
                  Authentication settings. Google Sign-In works immediately.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
