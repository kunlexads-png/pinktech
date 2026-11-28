import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { ShieldCheck, Lock, Mail, Eye, EyeOff, AlertCircle, ArrowRight, KeyRound } from 'lucide-react';

interface AdminAuthPagesProps {
  onNavigate: (page: string) => void;
}

export const AdminAuthPages: React.FC<AdminAuthPagesProps> = ({ onNavigate }) => {
  const { adminLogin, changePassword } = useAuth();

  const [emailOrUsername, setEmailOrUsername] = useState('admin@pinktech.com');
  const [password, setPassword] = useState('419222');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // First-login password change state
  const [requiresPasswordChange, setRequiresPasswordChange] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changeLoading, setChangeLoading] = useState(false);
  const [changeError, setChangeError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await adminLogin(emailOrUsername.trim(), password);
      if (!res.success) {
        throw new Error(res.message || 'Invalid administrator credentials. Please try again.');
      }

      // Check if logged in with default password '419222' to prompt password update
      if (password === '419222') {
        setRequiresPasswordChange(true);
      } else {
        onNavigate('admin');
      }
    } catch (err) {
      setError((err as Error).message || 'Invalid administrator credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangeError(null);
    if (!newPassword || newPassword.length < 6) {
      setChangeError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setChangeError('Passwords do not match.');
      return;
    }
    if (newPassword === '419222') {
      setChangeError('Please choose a new password different from the initial default.');
      return;
    }

    setChangeLoading(true);
    try {
      const res = await changePassword('419222', newPassword, confirmNewPassword);
      if (!res.success) throw new Error(res.message || 'Failed to update password');
      onNavigate('admin');
    } catch (err) {
      setChangeError((err as Error).message);
    } finally {
      setChangeLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-linear-to-b from-[#FFF8FA] to-white">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border-2 border-[#F8BBD0] p-6 sm:p-8 space-y-6">
        {/* Administrator Header */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-[#FCE4EC] border-2 border-[#F8BBD0] flex items-center justify-center text-[#E91E63] mx-auto shadow-inner">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div className="inline-block px-3 py-1 bg-[#FCE4EC] text-[#E91E63] text-[11px] font-bold rounded-full uppercase tracking-wider">
            Restricted System Access • Max 2 Administrators
          </div>

          <h2 className="text-2xl font-black text-[#29252A] font-heading">
            PinkTech Electronics – Administrator Login
          </h2>
          <p className="text-xs text-gray-500">
            Sign in with authorized administrator credentials to manage the platform.
          </p>
        </div>

        {/* Error notification */}
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* First Login Password Change Modal */}
        {requiresPasswordChange ? (
          <div className="space-y-4 bg-[#FFF8FA] p-5 rounded-2xl border border-[#F8BBD0]">
            <div className="flex items-center gap-2 text-[#E91E63]">
              <KeyRound className="w-5 h-5 shrink-0" />
              <h4 className="font-bold text-sm text-[#29252A]">Security Update: Change Default Password</h4>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              You have authenticated using the initial system password (419222). To protect customer orders, payments, and store operations, please establish a new private administrator password.
            </p>

            {changeError && (
              <div className="p-2.5 rounded-lg bg-red-100 text-red-800 text-xs font-semibold">
                {changeError}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">New Administrator Password</label>
                <input
                  type="password"
                  required
                  placeholder="Min 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  placeholder="Re-enter new password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  disabled={changeLoading}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#E91E63] hover:bg-[#d81557] cursor-pointer disabled:opacity-50"
                >
                  {changeLoading ? 'Updating Password...' : 'Save & Enter Dashboard'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="py-2.5 px-3 rounded-xl text-xs font-medium text-gray-600 bg-white border border-gray-200 hover:bg-gray-50"
                >
                  Skip for Now
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Dedicated Login Form */
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Email or Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="admin@pinktech.com"
                  value={emailOrUsername}
                  onChange={(e) => setEmailOrUsername(e.target.value)}
                  className="w-full text-xs py-3 pl-10 pr-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63] text-[#29252A]"
                />
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter administrator password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs py-3 pl-10 pr-10 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63] text-[#29252A]"
                />
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#E91E63] focus:outline-hidden"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#E91E63] hover:bg-[#d81557] active:scale-95 transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span>Verifying Administrator Access...</span>
              ) : (
                <>
                  <span>Sign In to Administrator Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Note: Public Administrator Registration is prohibited */}
        <div className="pt-4 border-t border-gray-100 text-center space-y-3">
          <p className="text-[11px] text-gray-400">
            Initial Administrator Password: <span className="font-mono font-bold text-gray-600">419222</span>
          </p>

          <p>
            <button
              onClick={() => onNavigate('home')}
              className="text-xs text-gray-500 hover:text-[#E91E63] transition-colors"
            >
              &larr; Return to Public Electronics Store
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
