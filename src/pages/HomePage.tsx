import React, { useState, useEffect } from 'react';
import { Product, Category } from '../types.js';
import { useCart } from '../context/CartContext.js';
import {
  Sparkles,
  ArrowRight,
  Star,
  ShoppingBag,
  Tv,
  Radio,
  Speaker,
  Headphones,
  CheckCircle,
  ShieldCheck,
  Truck,
  RotateCcw,
  Zap,
  TrendingUp,
  Percent,
} from 'lucide-react';
import heroElectronicsBg from '../assets/images/electronics_hero_bg_1794302041059.jpg';
import homeTheatreBanner from '../assets/images/home_theatre_banner_1794302077458.jpg';

interface HomePageProps {
  products: Product[];
  categories: Category[];
  onNavigate: (page: string, params?: any) => void;
  onSelectProduct: (productId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  categories,
  onNavigate,
  onSelectProduct,
}) => {
  const { addToCart, buyNow } = useCart();
  const [cmsContent, setCmsContent] = useState<any>(null);

  useEffect(() => {
    fetch('/api/website-content')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.content) {
          setCmsContent(data.content);
        }
      })
      .catch(() => {});
  }, []);

  const featured = products.filter((p) => p.isFeatured).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const specialOffers = products.filter((p) => p.discountPrice !== undefined).slice(0, 4);

  return (
    <div className="space-y-16 pb-16">
      {/* 1. HERO SECTION WITH ELECTRONIC DEVICE BACKGROUND PHOTOGRAPHY */}
      <section className="relative overflow-hidden bg-[#FFF8FA] pt-12 pb-20 lg:pt-16 lg:pb-28 border-b border-[#F8BBD0]">
        {/* Full-bleed electronics background photography layer */}
        <div className="absolute inset-0 z-0">
          <img
            src={cmsContent?.heroImageUrl || heroElectronicsBg}
            alt="PinkTech TV, Radio and Audio Electronics Background"
            className="w-full h-full object-cover object-center"
          />
          {/* Subtle gradient overlays to keep branding readable and luminous pink */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FFF8FA] via-[#FFF8FA]/92 to-[#FFF8FA]/70 sm:to-[#FFF8FA]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FFF8FA] via-transparent to-transparent" />
        </div>

        {/* Ambient electronic glow circles */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#F8BBD0]/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-72 h-72 bg-[#FCE4EC]/50 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left text column */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-xs border border-[#F8BBD0] shadow-xs text-xs font-bold text-[#E91E63]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Next-Gen Home Entertainment & Sound</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#29252A] tracking-tight leading-[1.1] font-heading">
                {cmsContent?.heroHeadline ? (
                  cmsContent.heroHeadline
                ) : (
                  <>
                    Discover the <span className="text-[#E91E63] underline decoration-[#F8BBD0] decoration-wavy">Future</span> of Electronics.
                  </>
                )}
              </h1>

              <p className="text-lg sm:text-xl text-gray-700 font-medium max-w-xl mx-auto lg:mx-0 leading-relaxed">
                {cmsContent?.heroSubtitle ||
                  'Explore quality televisions, radios, speakers, and smart electronic devices at amazing prices.'}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <button
                  onClick={() => onNavigate('shop')}
                  className="py-3.5 px-7 rounded-2xl font-bold text-white bg-[#E91E63] hover:bg-[#d81557] active:scale-95 transition-all shadow-lg shadow-[#E91E63]/25 flex items-center gap-2 cursor-pointer"
                >
                  <span>Explore Products</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigate('shop', { filter: 'special' })}
                  className="py-3.5 px-7 rounded-2xl font-bold text-[#29252A] bg-white/90 hover:bg-white border border-[#F8BBD0] active:scale-95 transition-all shadow-xs cursor-pointer"
                >
                  <span>Shop Now</span>
                </button>
              </div>

              {/* Quick Trust Pillars */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-200/80 text-left max-w-lg mx-auto lg:mx-0 bg-white/70 backdrop-blur-xs p-4 rounded-2xl border border-white">
                <div>
                  <span className="text-xl font-black text-[#29252A]">100%</span>
                  <p className="text-xs text-gray-600 font-medium">Genuine Brands</p>
                </div>
                <div>
                  <span className="text-xl font-black text-[#29252A]">2-Year</span>
                  <p className="text-xs text-gray-600 font-medium">Store Warranty</p>
                </div>
                <div>
                  <span className="text-xl font-black text-[#29252A]">Paystack</span>
                  <p className="text-xs text-gray-600 font-medium">Secured Checkout</p>
                </div>
              </div>
            </div>

            {/* Right electronic device photography hero banner showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Main TV / Home Theatre showcase frame */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-black aspect-16/10 sm:aspect-4/3 group">
                  <img
                    src={heroElectronicsBg}
                    alt="PinkTech 4K OLED Smart Television and Audio Suite"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent flex flex-col justify-end p-5 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-[#E91E63] px-2.5 py-0.5 rounded-full w-fit mb-1 shadow-xs">
                      Master Cinema Series
                    </span>
                    <h3 className="font-bold text-lg leading-snug">Quantum 4K OLED & Surround Audio</h3>
                    <p className="text-xs text-[#F8BBD0] font-medium">Dolby Atmos • Vintage Woodcraft Radio • Hi-Fi Soundbar</p>
                  </div>
                </div>

                {/* Floating secondary device 1: Vintage Radio */}
                <div className="absolute -bottom-6 -left-6 sm:-left-8 bg-white/95 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-[#F8BBD0] flex items-center gap-3 animate-float max-w-[210px]">
                  <img
                    src="https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=200&q=80"
                    alt="Heritage Vintage Radio"
                    className="w-12 h-12 rounded-xl object-cover"
                  />
                  <div>
                    <span className="text-[10px] font-bold text-[#E91E63] uppercase">Vintage Audio</span>
                    <p className="text-xs font-bold text-[#29252A] leading-tight">Heritage FM/AM Radio</p>
                    <p className="text-[11px] font-black text-gray-700">$64.99</p>
                  </div>
                </div>

                {/* Floating secondary device 2: Soundbar / Speaker badge */}
                <div className="absolute -top-4 -right-4 bg-white/95 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-[#F8BBD0] flex items-center gap-3 max-w-[200px]">
                  <div className="w-10 h-10 rounded-xl bg-[#FCE4EC] flex items-center justify-center text-[#E91E63]">
                    <Speaker className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-500 uppercase">Immersive Bass</span>
                    <p className="text-xs font-bold text-[#29252A]">Dolby 7.1 Surround</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR CATEGORIES (ALL 13 CATEGORIES SHOWCASE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#E91E63]">
              Browse By Department
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#29252A] font-heading mt-1">
              Popular Electronic Categories
            </h2>
          </div>
          <button
            onClick={() => onNavigate('categories')}
            className="text-xs sm:text-sm font-bold text-[#E91E63] hover:underline flex items-center gap-1"
          >
            <span>View All 13 Categories</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.slice(0, 12).map((cat) => (
            <button
              key={cat.id}
              onClick={() => onNavigate('shop', { categoryId: cat.id })}
              className="group text-left p-3.5 bg-white rounded-2xl border border-gray-100 hover:border-[#F8BBD0] shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="w-full aspect-square rounded-xl overflow-hidden bg-[#FFF8FA] mb-3">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-[#29252A] group-hover:text-[#E91E63] transition-colors line-clamp-1">
                  {cat.name}
                </h3>
                <span className="text-[11px] text-gray-400 font-medium">Explore &rarr;</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#E91E63]">
              Curated Selection
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#29252A] font-heading mt-1">
              Featured Electronics
            </h2>
          </div>
          <button
            onClick={() => onNavigate('shop', { featured: true })}
            className="text-xs sm:text-sm font-bold text-[#E91E63] hover:underline flex items-center gap-1"
          >
            <span>See All Featured</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={() => onSelectProduct(product.id)}
              onAddToCart={() => addToCart(product, 1)}
              onBuyNow={() => buyNow(product, 1, () => onNavigate('checkout'))}
            />
          ))}
        </div>
      </section>

      {/* 4. PROMOTIONAL HERO BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl overflow-hidden bg-gradient-to-r from-[#1A181B] via-[#29252A] to-[#1A181B] text-white p-8 sm:p-12 relative shadow-2xl border border-[#F8BBD0]/30">
          <div className="absolute right-0 top-0 w-full md:w-3/5 h-full opacity-45 pointer-events-none">
            <img
              src={cmsContent?.promoImageUrl || homeTheatreBanner}
              alt="PinkTech Home Theatre Surround Sound Experience"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1A181B] via-[#1A181B]/80 to-transparent" />
          </div>
          <div className="relative z-10 max-w-xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E91E63] text-white text-xs font-bold uppercase tracking-wider">
              <Percent className="w-3.5 h-3.5" /> Limited Time Deal
            </span>
            <h3 className="text-3xl sm:text-4xl font-black font-heading leading-tight">
              {cmsContent?.promoTitle || 'Upgrade to Cinematic 7.1 Dolby Atmos Sound'}
            </h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              {cmsContent?.promoSubtitle ||
                'Experience movie-theatre thunder in your home. Complete with wireless satellite towers, ceiling up-firing speakers, and AI room calibration.'}
            </p>
            <div className="pt-2 flex items-center gap-4">
              <button
                onClick={() => onNavigate('shop', { categoryName: 'Home Theatre Systems' })}
                className="py-3 px-6 rounded-xl font-bold text-[#29252A] bg-white hover:bg-gray-100 transition-all active:scale-95 text-sm"
              >
                View Sound Systems
              </button>
              <span className="text-xs text-[#F8BBD0] font-semibold">Free nationwide courier delivery included</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#E91E63]">
              Customer Favorites
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#29252A] font-heading mt-1">
              Best Sellers
            </h2>
          </div>
          <button
            onClick={() => onNavigate('shop', { bestSeller: true })}
            className="text-xs sm:text-sm font-bold text-[#E91E63] hover:underline flex items-center gap-1"
          >
            <span>See All Best Sellers</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={() => onSelectProduct(product.id)}
              onAddToCart={() => addToCart(product, 1)}
              onBuyNow={() => buyNow(product, 1, () => onNavigate('checkout'))}
            />
          ))}
        </div>
      </section>

      {/* 6. SPECIAL OFFERS & DISCOUNTED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#E91E63]">
              Save More
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#29252A] font-heading mt-1">
              Discounted Electronics
            </h2>
          </div>
          <button
            onClick={() => onNavigate('shop', { filter: 'discount' })}
            className="text-xs sm:text-sm font-bold text-[#E91E63] hover:underline flex items-center gap-1"
          >
            <span>View All Deals</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {specialOffers.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={() => onSelectProduct(product.id)}
              onAddToCart={() => addToCart(product, 1)}
              onBuyNow={() => buyNow(product, 1, () => onNavigate('checkout'))}
            />
          ))}
        </div>
      </section>

      {/* 7. WHY CHOOSE US */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#E91E63]">
            The PinkTech Difference
          </span>
          <h2 className="text-3xl font-black text-[#29252A] font-heading mt-1">
            Why Shop at PinkTech Electronics?
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            We combine high-performance audiovisual technology with verified warranties and exceptional customer care.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-3xl border border-[#F8BBD0] shadow-sm text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FCE4EC] text-[#E91E63] flex items-center justify-center">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h4 className="text-lg font-bold text-[#29252A]">2-Year Full Warranty</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Every LED TV, radio, speaker, and home theatre is backed by genuine manufacturer warranty and direct local service center support.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#F8BBD0] shadow-sm text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FCE4EC] text-[#E91E63] flex items-center justify-center">
              <Truck className="w-7 h-7" />
            </div>
            <h4 className="text-lg font-bold text-[#29252A]">Safe Heavy-Device Shipping</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Large televisions and delicate home theatre components are packed in wooden crates and delivered with shock-absorbing protection.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#F8BBD0] shadow-sm text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FCE4EC] text-[#E91E63] flex items-center justify-center">
              <Zap className="w-7 h-7" />
            </div>
            <h4 className="text-lg font-bold text-[#29252A]">Paystack Instant Verification</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Encrypted bank transfers and debit card processing with instant digital receipts and live SMS/email status dispatch.
            </p>
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#E91E63]">
            Verified Customer Stories
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#29252A] font-heading mt-1">
            Loved by Audio & Video Enthusiasts
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm space-y-3">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs sm:text-sm text-gray-700 italic leading-relaxed">
              "The CrystalView 55" LED TV is phenomenal! Colors pop off the screen, and the sound is surprisingly rich. Fast delivery to our flat within 48 hours."
            </p>
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
              <span className="font-bold text-[#29252A]">Adebayo O.</span>
              <span className="text-gray-400">Verified Buyer</span>
            </div>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm space-y-3">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs sm:text-sm text-gray-700 italic leading-relaxed">
              "I bought the Heritage Woodcraft Vintage Radio for my grandfather and ended up buying one for myself too. The FM sensitivity and warm bass are unmatched!"
            </p>
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
              <span className="font-bold text-[#29252A]">Emeka K.</span>
              <span className="text-gray-400">Verified Buyer</span>
            </div>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm space-y-3">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs sm:text-sm text-gray-700 italic leading-relaxed">
              "SonicMaster 7.1 Home Theatre literally shook our living room during weekend movie night. Paystack checkout was silky smooth and receipt was instant."
            </p>
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
              <span className="font-bold text-[#29252A]">Fatima B.</span>
              <span className="text-gray-400">Verified Buyer</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// Reusable Product Card Component
interface ProductCardProps {
  product: Product;
  onSelect: () => void;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  onAddToCart,
  onBuyNow,
}) => {
  const isDiscounted = product.discountPrice !== undefined && product.discountPrice < product.price;

  return (
    <div className="group bg-white rounded-3xl border border-[#F8BBD0]/60 hover:border-[#E91E63] p-4 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Product Image Box */}
        <div 
          onClick={onSelect}
          className="relative w-full aspect-4/3 rounded-2xl overflow-hidden bg-[#FFF8FA] cursor-pointer mb-3.5"
        >
          <img
            src={product.images[0] || 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
            {isDiscounted && (
              <span className="bg-[#E91E63] text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-full shadow-xs">
                Sale
              </span>
            )}
            {product.isBestSeller && (
              <span className="bg-[#29252A] text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-full shadow-xs">
                Best Seller
              </span>
            )}
          </div>

          <div className="absolute top-2.5 right-2.5">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs ${
              product.stockQuantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {product.stockQuantity > 0 ? `${product.stockQuantity} in stock` : 'Out of stock'}
            </span>
          </div>
        </div>

        {/* Category & Brand */}
        <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
          <span className="font-semibold text-[#E91E63]">{product.categoryName}</span>
          <span>{product.brand}</span>
        </div>

        {/* Title */}
        <h3
          onClick={onSelect}
          className="font-bold text-sm text-[#29252A] line-clamp-2 hover:text-[#E91E63] cursor-pointer transition-colors mb-2 leading-snug"
        >
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-3">
          <div className="flex text-amber-400">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
          </div>
          <span className="font-bold text-[#29252A]">{product.rating.toFixed(1)}</span>
          <span className="text-[11px]">({product.numReviews})</span>
        </div>
      </div>

      {/* Pricing & Buttons */}
      <div className="pt-3 border-t border-gray-100">
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-xl font-black text-[#29252A]">
            ${(product.discountPrice ?? product.price).toFixed(2)}
          </span>
          {isDiscounted && (
            <span className="text-xs text-gray-400 line-through">
              ${product.price.toFixed(2)}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onAddToCart}
            disabled={product.stockQuantity < 1}
            className="py-2.5 px-3 rounded-xl font-bold text-xs text-[#E91E63] bg-[#FCE4EC] hover:bg-[#F8BBD0] active:scale-95 transition-all flex items-center justify-center gap-1 disabled:opacity-50"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add to Cart</span>
          </button>

          <button
            onClick={onBuyNow}
            disabled={product.stockQuantity < 1}
            className="py-2.5 px-3 rounded-xl font-bold text-xs text-white bg-[#E91E63] hover:bg-[#d81557] active:scale-95 transition-all flex items-center justify-center disabled:opacity-50"
          >
            <span>Buy Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
