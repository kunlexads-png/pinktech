import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { Tv, Mail, Lock, User as UserIcon, Phone, ArrowRight, ShieldCheck, AlertCircle, CheckCircle } from 'lucide-react';

interface AuthPagesProps {
  view: 'login' | 'register' | 'forgot-password' | 'reset-password';
  onNavigate: (page: string) => void;
}

export const AuthPages: React.FC<AuthPagesProps> = ({ view, onNavigate }) => {
  const { login, register } = useAuth();

  // Registration & Login states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (view === 'login') {
        const res = await login(email, password);
        if (!res.success) {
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
        onNavigate('home');
      } else if (view === 'forgot-password') {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        setSuccessMsg(data.message || 'Password reset link sent to your email.');
      } else if (view === 'reset-password') {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message);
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
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#E91E63] to-[#F8BBD0] flex items-center justify-center text-white mx-auto shadow-md">
            <Tv className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-[#29252A] font-heading">
            {view === 'login' && 'Sign In to PinkTech'}
            {view === 'register' && 'Create Customer Account'}
            {view === 'forgot-password' && 'Reset Your Password'}
            {view === 'reset-password' && 'Set New Password'}
          </h2>
          <p className="text-xs text-gray-500">
            {view === 'login' && 'Enter your credentials to manage orders and checkout'}
            {view === 'register' && 'Join PinkTech Electronics to order TVs, soundbars & accessories'}
            {view === 'forgot-password' && 'Enter your registered email to receive reset instructions'}
            {view === 'reset-password' && 'Enter your email and new password to complete reset'}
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

        <form onSubmit={handleSubmit} className="space-y-4">
          {view === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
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
            <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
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
              <label className="block text-xs font-semibold text-gray-700 mb-1">Phone Number</label>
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
              <label className="block text-xs font-semibold text-gray-700 mb-1">Confirm Password</label>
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

        {/* Footer Navigation */}
        <div className="pt-4 border-t border-gray-100 text-center text-xs text-gray-600">
          {view === 'login' && (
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

          {view === 'register' && (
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
