import React from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { LogIn, UserPlus, ArrowLeft, ShieldAlert } from 'lucide-react';

interface GuestAuthModalProps {
  onNavigateToLogin: () => void;
  onNavigateToRegister: () => void;
}

export const GuestAuthModal: React.FC<GuestAuthModalProps> = ({
  onNavigateToLogin,
  onNavigateToRegister,
}) => {
  const { showGuestModal, setShowGuestModal } = useAuth();

  if (!showGuestModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity animate-fade-in">
      <div 
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#F8BBD0] p-6 sm:p-8 text-center animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Soft pink highlight ring */}
        <div className="mx-auto w-16 h-16 rounded-full bg-[#FCE4EC] flex items-center justify-center mb-5 text-[#E91E63] shadow-inner">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h3 className="text-xl sm:text-2xl font-bold text-[#29252A] mb-2 font-heading">
          Account Required
        </h3>

        {/* Prompt specific quote */}
        <p className="text-base text-gray-700 font-medium mb-6 px-2 leading-relaxed">
          Please sign in or create an account to continue shopping.
        </p>

        <div className="space-y-3">
          <button
            onClick={() => {
              setShowGuestModal(false);
              onNavigateToLogin();
            }}
            className="w-full py-3.5 px-4 rounded-xl font-semibold text-white bg-[#E91E63] hover:bg-[#d81557] active:scale-[0.98] transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
          >
            <LogIn className="w-5 h-5" />
            <span>Sign In</span>
          </button>

          <button
            onClick={() => {
              setShowGuestModal(false);
              onNavigateToRegister();
            }}
            className="w-full py-3.5 px-4 rounded-xl font-semibold text-[#E91E63] bg-[#FCE4EC] hover:bg-[#F8BBD0] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <UserPlus className="w-5 h-5" />
            <span>Create Account</span>
          </button>

          <button
            onClick={() => setShowGuestModal(false)}
            className="w-full py-3 px-4 rounded-xl font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors flex items-center justify-center gap-1.5 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Continue Browsing</span>
          </button>
        </div>

        <p className="text-xs text-gray-400 mt-5">
          Guests can freely browse and compare all electronics, but orders require a verified customer account.
        </p>
      </div>
    </div>
  );
};
