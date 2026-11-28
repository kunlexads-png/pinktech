import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useCart } from '../../context/CartContext.js';
import {
  Tv,
  ShoppingBag,
  User as UserIcon,
  Search,
  Menu,
  X,
  ShieldCheck,
  Package,
  LogOut,
  ChevronDown,
  Sparkles,
  Tag
} from 'lucide-react';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string, params?: any) => void;
  onSearchSubmit: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  onSearchSubmit,
}) => {
  const { user, isAuthenticated, isAdmin, isGuest, logout, setShowGuestModal } = useAuth();
  const { totalItems } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearchSubmit(searchQuery.trim());
      onNavigate('shop');
    }
  };

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Shop' },
    { id: 'categories', label: 'Categories' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact Us' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#F8BBD0]/50 shadow-xs">
      {/* Top promotional announcement banner */}
      <div className="bg-gradient-to-r from-[#FCE4EC] via-[#F8BBD0] to-[#FCE4EC] text-[#29252A] py-1.5 px-4 text-xs sm:text-sm font-medium border-b border-[#F8BBD0]/60">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 font-semibold text-[#E91E63]">
              <Sparkles className="w-3.5 h-3.5" /> PinkTech Special:
            </span>
            <span className="hidden sm:inline">Use code <strong className="text-[#E91E63]">WELCOME10</strong> for 10% off your first electronics order!</span>
            <span className="sm:hidden">Code <strong>WELCOME10</strong> for 10% off!</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-700">
            <span className="hidden md:inline"> Nationwide Courier | Free shipping over $300</span>
            {isAdmin && (
              <span className="bg-[#E91E63] text-white px-2 py-0.5 rounded-full font-bold text-[10px] tracking-wide">
                ADMIN ACCESS
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main header row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left group transition-transform active:scale-95"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#E91E63] to-[#F8BBD0] flex items-center justify-center text-white shadow-md shadow-[#F8BBD0]/60 group-hover:shadow-lg transition-all">
            <Tv className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-[#29252A] font-heading">
                Pink<span className="text-[#E91E63]">Tech</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-[#FCE4EC] text-[#E91E63] rounded-md">
                KTech
              </span>
            </div>
            <p className="text-[11px] font-medium text-gray-500 tracking-wide hidden sm:block">
              Smart Technology. Better Living.
            </p>
          </div>
        </button>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search LED TVs, Radios, Speakers, Soundbars..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full py-2.5 pl-10 pr-4 text-sm bg-[#FFF8FA] border border-[#F8BBD0] rounded-full focus:outline-hidden focus:ring-2 focus:ring-[#E91E63] focus:bg-white transition-all text-[#29252A] placeholder-gray-400"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </form>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => onNavigate(link.id)}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                currentPage === link.id
                  ? 'text-[#E91E63] bg-[#FCE4EC]'
                  : 'text-[#29252A] hover:text-[#E91E63] hover:bg-[#FFF8FA]'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Right side actions: Cart & Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Cart Button */}
          <button
            onClick={() => {
              if (isGuest) {
                setShowGuestModal(true);
              } else {
                onNavigate('cart');
              }
            }}
            aria-label="Shopping Cart"
            className="relative p-2.5 rounded-full text-[#29252A] hover:bg-[#FCE4EC] hover:text-[#E91E63] transition-colors"
          >
            <ShoppingBag className="w-6 h-6" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#E91E63] text-white text-[11px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center shadow-xs animate-scale-up">
                {totalItems}
              </span>
            )}
          </button>

          {/* User Account / Auth Buttons */}
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 py-1.5 px-3 rounded-full border border-[#F8BBD0] hover:bg-[#FCE4EC]/50 transition-colors text-sm font-medium text-[#29252A]"
              >
                {/* Admin profile design requirement: plain light pink circular background, initials, simple user icon */}
                <div className="w-7 h-7 rounded-full bg-[#FCE4EC] border border-[#F8BBD0] flex items-center justify-center text-[#E91E63] font-bold text-xs">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="hidden sm:inline max-w-[100px] truncate">{user?.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
              </button>

              {userDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#F8BBD0] py-2 z-50 animate-fade-in"
                  onMouseLeave={() => setUserDropdownOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-xs text-gray-500">Signed in as</p>
                    <p className="text-sm font-bold text-[#29252A] truncate">{user?.email}</p>
                    {isAdmin && (
                      <span className="inline-block mt-1 text-[10px] font-bold text-white bg-[#E91E63] px-2 py-0.5 rounded-md">
                        {user?.adminSlot === 1 ? 'Administrator 1' : 'Administrator 2'}
                      </span>
                    )}
                  </div>

                  {isAdmin && (
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        onNavigate('admin');
                      }}
                      className="w-full px-4 py-2 text-left text-sm font-semibold text-[#E91E63] hover:bg-[#FCE4EC] flex items-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4" /> Admin Dashboard
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onNavigate('dashboard');
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-[#FFF8FA] flex items-center gap-2"
                  >
                    <Package className="w-4 h-4" /> My Orders & Profile
                  </button>

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      logout();
                      onNavigate('home');
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-gray-100"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => onNavigate('login')}
                className="py-2 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-semibold text-[#29252A] hover:text-[#E91E63] hover:bg-[#FCE4EC] transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => onNavigate('register')}
                className="py-2 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#E91E63] hover:bg-[#d81557] shadow-xs hover:shadow-md transition-all active:scale-95"
              >
                Register
              </button>
            </div>
          )}

          {/* Mobile hamburger toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
            className="p-2 rounded-xl text-[#29252A] hover:bg-[#FCE4EC] lg:hidden"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile search bar */}
      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSearch} className="relative w-full">
          <input
            type="text"
            placeholder="Search electronics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full py-2 pl-9 pr-4 text-xs bg-[#FFF8FA] border border-[#F8BBD0] rounded-full focus:outline-hidden focus:ring-2 focus:ring-[#E91E63] text-[#29252A]"
          />
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </form>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#F8BBD0] bg-white px-4 py-4 space-y-2 shadow-lg animate-fade-in">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => {
                onNavigate(link.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left py-2.5 px-3 rounded-xl text-sm font-semibold ${
                currentPage === link.id
                  ? 'text-[#E91E63] bg-[#FCE4EC]'
                  : 'text-[#29252A] hover:bg-[#FFF8FA]'
              }`}
            >
              {link.label}
            </button>
          ))}

          {isAdmin && (
            <button
              onClick={() => {
                onNavigate('admin');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left py-2.5 px-3 rounded-xl text-sm font-bold text-[#E91E63] bg-[#FCE4EC] flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" /> Admin Dashboard (Slot {user?.adminSlot})
            </button>
          )}
        </div>
      )}
    </header>
  );
};
