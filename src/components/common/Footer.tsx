import React, { useState } from 'react';
import { Tv, ShieldCheck, Truck, Headphones, RotateCcw, Mail, Phone, MapPin, CheckCircle, Send } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string, params?: any) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setSubscribed(true);
      setTimeout(() => {
        setNewsletterEmail('');
      }, 3000);
    }
  };

  return (
    <footer className="bg-white border-t border-[#F8BBD0] pt-12 pb-8 text-[#29252A]">
      {/* Value Proposition Highlights */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 border-b border-gray-100">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3 p-4 rounded-2xl bg-[#FFF8FA] border border-[#FCE4EC]">
            <div className="w-12 h-12 rounded-xl bg-[#FCE4EC] flex items-center justify-center text-[#E91E63] shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#29252A]">Fast Delivery</h4>
              <p className="text-xs text-gray-500">Free courier over $300</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 p-4 rounded-2xl bg-[#FFF8FA] border border-[#FCE4EC]">
            <div className="w-12 h-12 rounded-xl bg-[#FCE4EC] flex items-center justify-center text-[#E91E63] shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#29252A]">2-Year Warranty</h4>
              <p className="text-xs text-gray-500">100% Genuine devices</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 p-4 rounded-2xl bg-[#FFF8FA] border border-[#FCE4EC]">
            <div className="w-12 h-12 rounded-xl bg-[#FCE4EC] flex items-center justify-center text-[#E91E63] shrink-0">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#29252A]">Paystack Secured</h4>
              <p className="text-xs text-gray-500">Encrypted payment gateway</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 p-4 rounded-2xl bg-[#FFF8FA] border border-[#FCE4EC]">
            <div className="w-12 h-12 rounded-xl bg-[#FCE4EC] flex items-center justify-center text-[#E91E63] shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#29252A]">24/7 AI Assistance</h4>
              <p className="text-xs text-gray-500">Instant expert advice</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#E91E63] to-[#F8BBD0] flex items-center justify-center text-white shadow-md">
                <Tv className="w-5 h-5" />
              </div>
              <div>
                <span className="text-2xl font-black tracking-tight text-[#29252A] font-heading">
                  Pink<span className="text-[#E91E63]">Tech</span>
                </span>
                <span className="ml-1 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-[#FCE4EC] text-[#E91E63] rounded-md">
                  Electronics
                </span>
              </div>
            </div>
            <p className="text-sm text-gray-600 max-w-sm leading-relaxed">
              Smart Technology. Better Living. Your premier destination for 4K LED & Smart Televisions, analog & digital radios, Bluetooth boomboxes, and cinematic 7.1 Home Theatre systems.
            </p>
            <div className="space-y-2 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#E91E63] shrink-0" />
                <span>PinkTech Tech Mega Mall, Victoria Island, Lagos</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#E91E63] shrink-0" />
                <span>+234 (0) 800-PINKTECH (Toll-Free)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#E91E63] shrink-0" />
                <span>orders@pinktechelectronics.com</span>
              </div>
            </div>
          </div>

          {/* Quick Categories */}
          <div>
            <h5 className="font-bold text-sm text-[#29252A] mb-3 uppercase tracking-wider font-heading">
              Categories
            </h5>
            <ul className="space-y-2 text-xs text-gray-600">
              {['LED Televisions', 'Smart TVs', 'Android TVs', 'Radios', 'Bluetooth Speakers', 'Home Theatre Systems', 'Soundbars'].map(
                (cat) => (
                  <li key={cat}>
                    <button
                      onClick={() => onNavigate('shop', { categoryName: cat })}
                      className="hover:text-[#E91E63] transition-colors"
                    >
                      {cat}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="font-bold text-sm text-[#29252A] mb-3 uppercase tracking-wider font-heading">
              Quick Links
            </h5>
            <ul className="space-y-2 text-xs text-gray-600">
              <li>
                <button onClick={() => onNavigate('shop')} className="hover:text-[#E91E63] transition-colors">
                  Shop All Electronics
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('categories')} className="hover:text-[#E91E63] transition-colors">
                  All 13 Categories
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-[#E91E63] transition-colors">
                  About PinkTech
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="hover:text-[#E91E63] transition-colors">
                  Showroom & Contact
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-[#E91E63] transition-colors">
                  Order Tracking
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin-login')} className="hover:text-[#E91E63] text-gray-400 transition-colors">
                  Administrator Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter Subscription */}
          <div>
            <h5 className="font-bold text-sm text-[#29252A] mb-3 uppercase tracking-wider font-heading">
              Stay Updated
            </h5>
            <p className="text-xs text-gray-600 mb-3 leading-relaxed">
              Subscribe for flash sales, tech reviews, and VIP coupon drops.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 p-2.5 rounded-xl border border-green-200">
                <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
                <span>Subscribed! Check your inbox for your 10% coupon.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="Enter your email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="w-full text-xs py-2.5 pl-3 pr-9 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63] text-[#29252A]"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to newsletter"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 bg-[#E91E63] text-white rounded-lg flex items-center justify-center hover:bg-[#d81557] transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="text-[10px] text-gray-400 block">
                  We respect your privacy. No spam ever.
                </span>
              </form>
            )}

            <div className="mt-6 pt-4 border-t border-gray-100">
              <span className="text-[11px] font-semibold text-gray-700 block mb-1">
                Accepted Payment Channels:
              </span>
              <div className="flex items-center gap-1.5 text-xs text-gray-500 flex-wrap">
                <span className="px-2 py-0.5 bg-gray-100 rounded text-[10px] font-bold text-gray-700">Paystack</span>
                <span className="px-2 py-0.5 bg-gray-100 rounded text-[10px] font-bold text-gray-700">Mastercard</span>
                <span className="px-2 py-0.5 bg-gray-100 rounded text-[10px] font-bold text-gray-700">Visa</span>
                <span className="px-2 py-0.5 bg-gray-100 rounded text-[10px] font-bold text-gray-700">Verve</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Bottom Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-2">
        <p>© {new Date().getFullYear()} PinkTech Electronics (KTech). All rights reserved.</p>
        <p className="flex items-center gap-3">
          <span>Smart Technology. Better Living.</span>
          <span>•</span>
          <button onClick={() => onNavigate('contact')} className="hover:underline">Support</button>
        </p>
      </div>
    </footer>
  );
};
