import React, { useState, useEffect } from 'react';
import { Product, Review } from '../types.js';
import { useCart } from '../context/CartContext.js';
import { useAuth } from '../context/AuthContext.js';
import { ProductCard } from './HomePage.js';
import {
  Star,
  ShoppingBag,
  ShieldCheck,
  Truck,
  RotateCcw,
  CheckCircle,
  Share2,
  ArrowLeft,
  ChevronRight,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

interface ProductDetailPageProps {
  productId: string;
  allProducts: Product[];
  onBack: () => void;
  onSelectProduct: (productId: string) => void;
  onNavigate: (page: string, params?: any) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  productId,
  allProducts,
  onBack,
  onSelectProduct,
  onNavigate,
}) => {
  const { addToCart, buyNow } = useCart();
  const { user, isAuthenticated, setShowGuestModal } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'reviews' | 'delivery'>('specs');

  // Review Form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${productId}`);
        const data = await res.json();
        if (data.success && data.product) {
          setProduct(data.product);
          setSelectedImage(data.product.images[0] || '');
          setReviews(data.reviews || []);
        } else {
          // fallback to allProducts
          const found = allProducts.find((p) => p.id === productId);
          if (found) {
            setProduct(found);
            setSelectedImage(found.images[0] || '');
          }
        }
      } catch (e) {
        const found = allProducts.find((p) => p.id === productId);
        if (found) {
          setProduct(found);
          setSelectedImage(found.images[0] || '');
        }
      }
    };

    fetchProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [productId, allProducts]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500">Loading electronic product details...</p>
      </div>
    );
  }

  const isDiscounted = product.discountPrice !== undefined && product.discountPrice < product.price;
  const related = allProducts
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 4);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setShowGuestModal(true);
      return;
    }
    if (!reviewComment.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('pinktech_token')}`,
        },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment.trim() }),
      });
      const data = await res.json();
      if (data.success && data.review) {
        setReviews([data.review, ...reviews]);
        setReviewComment('');
        setReviewSuccess(true);
        setTimeout(() => setReviewSuccess(false), 4000);
      }
    } catch (err) {
      console.error('Error posting review:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumb / Back button */}
      <div className="flex items-center gap-2 text-xs text-gray-500">
        <button
          onClick={onBack}
          className="flex items-center gap-1 font-semibold text-[#E91E63] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>
        <span>/</span>
        <button
          onClick={() => onNavigate('shop', { categoryId: product.categoryId })}
          className="hover:text-[#29252A]"
        >
          {product.categoryName}
        </button>
        <span>/</span>
        <span className="text-gray-800 font-medium truncate max-w-xs">{product.name}</span>
      </div>

      {/* Main Showcase: Gallery + Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="w-full aspect-4/3 rounded-3xl overflow-hidden bg-white border border-[#F8BBD0] shadow-md relative group">
            <img
              src={selectedImage}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {isDiscounted && (
              <span className="absolute top-4 left-4 bg-[#E91E63] text-white text-xs font-black uppercase px-3 py-1 rounded-full shadow-md">
                Special Offer
              </span>
            )}
            <span
              className={`absolute top-4 right-4 text-xs font-bold px-3 py-1 rounded-full shadow-sm ${
                product.stockQuantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}
            >
              {product.stockQuantity > 0 ? `${product.stockQuantity} In Stock` : 'Out of Stock'}
            </span>
          </div>

          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 transition-all ${
                    selectedImage === img
                      ? 'border-[#E91E63] shadow-md scale-95'
                      : 'border-gray-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Assurance mini banners */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-gray-100 text-center">
            <div className="p-3 bg-[#FFF8FA] rounded-2xl border border-[#FCE4EC]">
              <Truck className="w-5 h-5 mx-auto text-[#E91E63] mb-1" />
              <p className="text-[11px] font-bold text-[#29252A]">Fast Courier</p>
              <span className="text-[10px] text-gray-500">2-4 days</span>
            </div>
            <div className="p-3 bg-[#FFF8FA] rounded-2xl border border-[#FCE4EC]">
              <ShieldCheck className="w-5 h-5 mx-auto text-[#E91E63] mb-1" />
              <p className="text-[11px] font-bold text-[#29252A]">2-Yr Warranty</p>
              <span className="text-[10px] text-gray-500">Manufacturer</span>
            </div>
            <div className="p-3 bg-[#FFF8FA] rounded-2xl border border-[#FCE4EC]">
              <RotateCcw className="w-5 h-5 mx-auto text-[#E91E63] mb-1" />
              <p className="text-[11px] font-bold text-[#29252A]">Paystack</p>
              <span className="text-[10px] text-gray-500">Safe Checkout</span>
            </div>
          </div>
        </div>

        {/* Right Column: Pricing & Purchase Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#E91E63] bg-[#FCE4EC] px-2.5 py-0.5 rounded-md">
                {product.brand}
              </span>
              <span className="text-xs text-gray-400">•</span>
              <span className="text-xs text-gray-500 font-medium">{product.categoryName}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-[#29252A] font-heading leading-snug">
              {product.name}
            </h1>

            {/* Ratings Summary */}
            <div className="flex items-center gap-3 mt-3">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(product.rating) ? 'fill-amber-400' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-[#29252A]">{product.rating.toFixed(1)}</span>
              <span className="text-xs text-gray-400">({product.numReviews} customer reviews)</span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="p-5 rounded-2xl bg-[#FFF8FA] border border-[#F8BBD0]">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-black text-[#29252A]">
                ${(product.discountPrice ?? product.price).toFixed(2)}
              </span>
              {isDiscounted && (
                <>
                  <span className="text-base text-gray-400 line-through">
                    ${product.price.toFixed(2)}
                  </span>
                  <span className="text-xs font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                    Save ${(product.price - product.discountPrice!).toFixed(2)}
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Includes all local taxes. Paystack instant payment verification enabled.
            </p>
          </div>

          {/* Short Description */}
          <p className="text-sm text-gray-600 leading-relaxed">
            {product.description}
          </p>

          {/* Quantity and Actions */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-gray-700 uppercase">Quantity:</span>
              <div className="flex items-center border border-[#F8BBD0] rounded-xl overflow-hidden bg-white">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2 text-sm font-bold text-gray-600 hover:bg-[#FCE4EC] disabled:opacity-40"
                >
                  -
                </button>
                <span className="px-4 py-2 text-sm font-bold text-[#29252A]">{quantity}</span>
                <button
                  type="button"
                  disabled={quantity >= product.stockQuantity}
                  onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                  className="px-3.5 py-2 text-sm font-bold text-gray-600 hover:bg-[#FCE4EC] disabled:opacity-40"
                >
                  +
                </button>
              </div>
              <span className="text-xs text-gray-400">
                {product.stockQuantity > 0 ? `${product.stockQuantity} items available` : 'Sold out'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                disabled={product.stockQuantity < 1}
                onClick={() => addToCart(product, quantity)}
                className="py-3.5 px-6 rounded-2xl font-bold text-sm text-[#E91E63] bg-[#FCE4EC] hover:bg-[#F8BBD0] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                disabled={product.stockQuantity < 1}
                onClick={() => buyNow(product, quantity, () => onNavigate('checkout'))}
                className="py-3.5 px-6 rounded-2xl font-bold text-sm text-white bg-[#E91E63] hover:bg-[#d81557] active:scale-95 transition-all shadow-md shadow-[#E91E63]/25 flex items-center justify-center disabled:opacity-50"
              >
                <span>Buy Now</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Specifications / Reviews / Shipping */}
      <div className="pt-8 border-t border-gray-100">
        <div className="flex border-b border-gray-200 gap-4 sm:gap-8">
          <button
            onClick={() => setActiveTab('specs')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === 'specs'
                ? 'border-[#E91E63] text-[#E91E63]'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Technical Specifications
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'reviews'
                ? 'border-[#E91E63] text-[#E91E63]'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <span>Customer Reviews</span>
            <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full text-gray-600">
              {reviews.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('delivery')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === 'delivery'
                ? 'border-[#E91E63] text-[#E91E63]'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Delivery & Warranty
          </button>
        </div>

        {/* Tab 1: Specs */}
        {activeTab === 'specs' && (
          <div className="py-6 max-w-3xl">
            <h3 className="text-lg font-bold text-[#29252A] mb-4">Detailed Specifications</h3>
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden divide-y divide-gray-100">
              {Object.entries(product.specifications).map(([key, value]) => (
                <div key={key} className="grid grid-cols-3 p-3.5 text-xs sm:text-sm">
                  <span className="font-semibold text-gray-500 col-span-1">{key}</span>
                  <span className="text-[#29252A] font-medium col-span-2">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Reviews */}
        {activeTab === 'reviews' && (
          <div className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Reviews List */}
            <div className="lg:col-span-7 space-y-4">
              <h3 className="text-lg font-bold text-[#29252A]">
                Customer Feedback ({reviews.length})
              </h3>
              {reviews.length === 0 ? (
                <p className="text-xs text-gray-500 italic">
                  Be the first verified customer to review this electronic device!
                </p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="p-4 bg-white rounded-2xl border border-gray-100 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[#29252A]">{rev.userName}</span>
                      <div className="flex text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${i < rev.rating ? 'fill-amber-400' : 'text-gray-200'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">{rev.comment}</p>
                    <span className="text-[10px] text-gray-400 block">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Post Review Form */}
            <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-[#F8BBD0] h-fit">
              <h4 className="font-bold text-sm text-[#29252A] mb-3">Add Your Review</h4>
              {reviewSuccess && (
                <div className="p-3 mb-3 rounded-xl bg-green-50 border border-green-200 text-xs text-green-700 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Review published successfully!</span>
                </div>
              )}
              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Your Rating</label>
                  <div className="flex gap-1.5 text-amber-400">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        type="button"
                        key={num}
                        onClick={() => setReviewRating(num)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            num <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Review Comment</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe sound quality, screen clarity, or design..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-[#E91E63] hover:bg-[#d81557] transition-all disabled:opacity-50"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tab 3: Delivery */}
        {activeTab === 'delivery' && (
          <div className="py-6 max-w-3xl space-y-4 text-xs sm:text-sm text-gray-700 leading-relaxed">
            <h3 className="text-lg font-bold text-[#29252A]">Nationwide Shipping & Returns</h3>
            <p>
              PinkTech Electronics dispatches all televisions, sound systems, and audio equipment via insured door-to-door courier.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-gray-600">
              <li><strong>Flat Shipping Rate:</strong> $15 for standard nationwide delivery.</li>
              <li><strong>Free Shipping:</strong> Automatically applied at checkout on all orders of $300 or more!</li>
              <li><strong>Protective Packaging:</strong> TVs are secured with edge-guard foam and double-walled cartons.</li>
              <li><strong>Returns & Exchanges:</strong> 7-day money-back guarantee if unopened or defective upon arrival.</li>
            </ul>
          </div>
        )}
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="pt-8 border-t border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-black text-[#29252A] font-heading">
              Related Electronics
            </h3>
            <button
              onClick={() => onNavigate('shop', { categoryId: product.categoryId })}
              className="text-xs font-bold text-[#E91E63] hover:underline"
            >
              More in {product.categoryName} &rarr;
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((relProd) => (
              <ProductCard
                key={relProd.id}
                product={relProd}
                onSelect={() => onSelectProduct(relProd.id)}
                onAddToCart={() => addToCart(relProd, 1)}
                onBuyNow={() => buyNow(relProd, 1, () => onNavigate('checkout'))}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
