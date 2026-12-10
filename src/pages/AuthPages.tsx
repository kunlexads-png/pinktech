
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import {
  Tv,
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  ArrowRight,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

interface AuthPagesProps {
  view: 'login' | 'register' | 'forgot-password' | 'reset-password';
  onNavigate: (page: string) => void;
}

export const AuthPages: React.FC<AuthPagesProps> = ({ view, onNavigate }) => {
  const { login, register, resendVerification } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');

  const handleResendVerification = async () => {
    const targetEmail = verificationEmail || email;

    if (!targetEmail) {
      setError('Please enter your email address.');
      return;
    }

    setError(null);
    setSuccessMsg(null);
    setResending(true);

    try {
      const result = await resendVerification(targetEmail);

      if (!result.success) {
        throw new Error(result.message || 'Could not resend verification email.');
      }

      setSuccessMsg(
        result.message || 'Please check your inbox for your verification email.'
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (view === 'login') {
        const res = await login(email, password);

        if (!res.success) {
          if (
            res.message?.toLowerCase().includes('verify') ||
            res.message?.toLowerCase().includes('not verified') ||
            res.message?.toLowerCase().includes('email_not_verified')
          ) {
            setVerificationEmail(email);
          }

          throw new Error(res.message || 'Login failed');
        }

        onNavigate('home');
      } else if (view === 'register') {
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match');
        }

        const res = await register({
          name,
          email,
          phone,
          password,
          confirmPassword,
        });

        if (!res.success) {
          throw new Error(res.message || 'Registration failed');
        }

        setVerificationEmail(res.email || email);
        setRegistrationComplete(true);
        setSuccessMsg(
          res.emailSent === false
            ? 'Your account has been created, but the verification email could not be sent. Please use the button below to request another email.'
            : 'Your account has been created. Please check your email inbox and click the verification link before signing in.'
        );
      } else if (view === 'forgot-password') {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Could not process password reset request.');
        }

        setSuccessMsg(data.message || 'Password reset instructions have been sent.');
      } else if (view === 'reset-password') {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Password reset failed.');
        }

        setSuccessMsg('Password updated! You can now sign in.');
        setTimeout(() => onNavigate('login'), 2000);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#F8BBD0] p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#E91E63] to-[#F8BBD0] flex items-center justify-center text-white mx-auto shadow-md">
            <Tv className="w-6 h-6" />
          </div>

          <h2 className="text-2xl font-black text-[#29252A] font-heading">
            {registrationComplete && 'Check Your Email'}
            {!registrationComplete && view === 'login' && 'Sign In to PinkTech'}
            {!registrationComplete && view === 'register' && 'Create Customer Account'}
            {!registrationComplete && view === 'forgot-password' && 'Reset Your Password'}
            {!registrationComplete && view === 'reset-password' && 'Set New Password'}
          </h2>

          <p className="text-xs text-gray-500">
            {registrationComplete
              ? `A verification link has been requested for ${verificationEmail}. Verify your email before signing in.`
              : view === 'login'
                ? 'Enter your credentials to manage orders and checkout'
                : view === 'register'
                  ? 'Join PinkTech Electronics to order TVs, soundbars & accessories'
                  : view === 'forgot-password'
                    ? 'Enter your registered email to receive reset instructions'
                    : 'Enter your email and new password to complete reset'}
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-green-50 border border-green-200 text-xs text-green-700 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {registrationComplete ? (
          <div className="space-y-4">
            <div className="text-center py-4">
              <Mail className="w-12 h-12 text-[#E91E63] mx-auto mb-3" />
              <p className="text-sm font-bold text-gray-800">
                Verify your email address
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Open the email from PinkTech Electronics and click the verification link.
                Check your spam or junk folder if you cannot find it.
              </p>
            </div>

            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resending}
              className="w-full py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#E91E63] hover:bg-[#d81557] transition-all shadow-md disabled:opacity-50"
            >
              {resending ? 'Sending...' : 'Resend Verification Email'}
            </button>

            <button
              type="button"
              onClick={() => {
                setRegistrationComplete(false);
                setSuccessMsg(null);
                setError(null);
                onNavigate('login');
              }}
              className="w-full text-xs font-bold text-[#E91E63] hover:underline"
            >
              Return to Sign In
            </button>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="space-y-4">
              {view === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="e.g. Samuel Adeyemi"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full text-xs py-2.5 pl-9 pr-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63] text-[#29252A]"
                    />
                    <UserIcon className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-xs py-2.5 pl-9 pr-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63] text-[#29252A]"
                  />
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {view === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      placeholder="+234 800 123 4567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full text-xs py-2.5 pl-9 pr-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63] text-[#29252A]"
                    />
                    <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              )}

              {view !== 'forgot-password' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-gray-700">
                      {view === 'reset-password' ? 'New Password' : 'Password'}
                    </label>

                    {view === 'login' && (
                      <button
                        type="button"
                        onClick={() => onNavigate('forgot-password')}
                        className="text-[11px] font-semibold text-[#E91E63] hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>

                  <div className="relative">
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full text-xs py-2.5 pl-9 pr-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63] text-[#29252A]"
                    />
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              )}

              {view === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full text-xs py-2.5 pl-9 pr-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63] text-[#29252A]"
                    />
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#E91E63] hover:bg-[#d81557] active:scale-95 transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <span>Processing...</span>
                ) : (
                  <>
                    <span>
                      {view === 'login' && 'Sign In'}
                      {view === 'register' && 'Create Customer Account'}
                      {view === 'forgot-password' && 'Send Reset Link'}
                      {view === 'reset-password' && 'Update Password'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {view === 'login' &&
              (verificationEmail || error?.toLowerCase().includes('verify')) && (
                <div className="space-y-3 rounded-xl border border-[#F8BBD0] bg-[#FFF8FA] p-4">
                  <p className="text-xs text-gray-700">
                    Your email must be verified before you can sign in.
                    Request another verification email below.
                  </p>
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={resending}
                    className="w-full py-3 rounded-xl font-bold text-xs text-[#E91E63] border border-[#E91E63] hover:bg-pink-50 disabled:opacity-50"
                  >
                    {resending ? 'Sending...' : 'Resend Verification Email'}
                  </button>
                </div>
              )}
          </>
        )}

        <div className="pt-4 border-t border-gray-100 text-center text-xs text-gray-600">
          {view === 'login' && !registrationComplete && (
            <p>
              Don't have an account yet?{' '}
              <button
                onClick={() => onNavigate('register')}
                className="font-bold text-[#E91E63] hover:underline"
              >
                Register here
              </button>
            </p>
          )}

          {view === 'register' && !registrationComplete && (
            <p>
              Already have an account?{' '}
              <button
                onClick={() => onNavigate('login')}
                className="font-bold text-[#E91E63] hover:underline"
              >
                Sign in here
              </button>
            </p>
          )}

          {(view === 'forgot-password' || view === 'reset-password') && (
            <p>
              Remembered your credentials?{' '}
              <button
                onClick={() => onNavigate('login')}
                className="font-bold text-[#E91E63] hover:underline"
              >
                Back to Sign In
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
