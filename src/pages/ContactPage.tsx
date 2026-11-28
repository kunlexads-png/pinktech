import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2, AlertCircle } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);
      setSuccess(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-[#29252A] font-heading">
          Get in Touch with PinkTech
        </h1>
        <p className="text-xs sm:text-sm text-gray-600">
          Have inquiries regarding television wall-mount installations, bulk orders, or warranty claims? Our specialized team is here to assist.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Contact Info */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-[#F8BBD0] shadow-xs space-y-6">
          <h3 className="font-bold text-lg text-[#29252A] font-heading">
            Showroom & Support Center
          </h3>

          <div className="space-y-4 text-xs sm:text-sm text-gray-600">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#E91E63] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#29252A] block font-semibold">Flagship Showroom:</strong>
                <span>PinkTech Tech Mega Mall, Victoria Island, Lagos, Nigeria</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#E91E63] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#29252A] block font-semibold">Toll-Free Phone:</strong>
                <span>+234 (0) 800-PINKTECH / +234 1 829 4000</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#E91E63] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#29252A] block font-semibold">Customer Care Email:</strong>
                <span>support@pinktechelectronics.com</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#E91E63] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#29252A] block font-semibold">Business Hours:</strong>
                <span>Monday – Saturday: 8:00 AM – 7:00 PM<br />Sunday: 12:00 PM – 5:00 PM</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-[#F8BBD0] shadow-xs space-y-4">
          <h3 className="font-bold text-lg text-[#29252A] font-heading">Send Us a Direct Message</h3>

          {success && (
            <div className="p-4 rounded-2xl bg-green-50 border border-green-200 text-xs text-green-700 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
              <span>Thank you! Your message has been routed to our customer support team.</span>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Phone Number (Optional)</label>
                <input
                  type="tel"
                  placeholder="+234..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="Product inquiry, TV installation, warranty..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Your Message</label>
              <textarea
                required
                rows={4}
                placeholder="How can PinkTech assist you today?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="py-3 px-6 rounded-xl font-bold text-white bg-[#E91E63] hover:bg-[#d81557] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? 'Sending Message...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
