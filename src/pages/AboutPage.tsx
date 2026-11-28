import React from 'react';
import { Tv, ShieldCheck, Award, HeartHandshake, Sparkles, MapPin, Phone, Mail } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE4EC] text-[#E91E63] text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" /> About PinkTech Electronics
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-[#29252A] font-heading tracking-tight">
          Smart Technology. Better Living.
        </h1>
        <p className="text-base text-gray-600 leading-relaxed">
          Founded with a passion for audiovisual brilliance, PinkTech Electronics (KTech) delivers high-end home cinema televisions, retro and digital radios, waterproof Bluetooth speakers, and thunderous 7.1 surround sound systems to homes and offices.
        </p>
      </div>

      {/* Hero image visual */}
      <div className="rounded-3xl overflow-hidden shadow-2xl border border-[#F8BBD0] aspect-21/9 bg-gray-900 relative">
        <img
          src="https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=1600&q=80"
          alt="PinkTech Electronics Showroom"
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-8 sm:p-12 text-white">
          <div className="max-w-xl space-y-2">
            <span className="text-xs uppercase font-bold tracking-wider text-[#F8BBD0]">Excellence In Engineering</span>
            <h3 className="text-2xl sm:text-3xl font-black font-heading">Where Audiophile Craft Meets Visual Elegance</h3>
          </div>
        </div>
      </div>

      {/* Core Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-[#F8BBD0] shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FCE4EC] text-[#E91E63] flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-[#29252A] font-heading">Uncompromising Quality</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            Every television panel and speaker driver undergoes strict laboratory calibration. We partner exclusively with certified component makers.
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-[#F8BBD0] shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FCE4EC] text-[#E91E63] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-[#29252A] font-heading">Genuine 2-Year Warranty</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            We provide peace of mind. All electronics come with warranty certification and direct access to specialized repair centers.
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-[#F8BBD0] shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FCE4EC] text-[#E91E63] flex items-center justify-center">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-[#29252A] font-heading">Customer First Culture</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            From our intelligent AI shopping assistant Pinky to dedicated doorstep delivery, we guide you every step of your home entertainment upgrade.
          </p>
        </div>
      </div>
    </div>
  );
};
