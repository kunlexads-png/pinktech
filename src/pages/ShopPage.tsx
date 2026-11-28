import React, { useState, useMemo } from 'react';
import { Product, Category } from '../types.js';
import { ProductCard } from './HomePage.js';
import { useCart } from '../context/CartContext.js';
import {
  Search,
  Filter,
  SlidersHorizontal,
  X,
  Check,
  ChevronDown,
  Sparkles,
} from 'lucide-react';

interface ShopPageProps {
  products: Product[];
  categories: Category[];
  initialCategory?: string;
  initialSearch?: string;
  onSelectProduct: (productId: string) => void;
  onNavigate: (page: string, params?: any) => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  products,
  categories,
  initialCategory,
  initialSearch = '',
  onSelectProduct,
  onNavigate,
}) => {
  const { addToCart, buyNow } = useCart();
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(1200);
  const [sortBy, setSortBy] = useState<string>('newest');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Extract unique brands
  const brands = useMemo(() => {
    const bSet = new Set<string>();
    products.forEach((p) => {
      if (p.brand) bSet.add(p.brand);
    });
    return Array.from(bSet);
  }, [products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category filter (match id or slug or name)
      if (selectedCategory !== 'all') {
        const cat = categories.find(
          (c) => c.id === selectedCategory || c.slug === selectedCategory || c.name === selectedCategory
        );
        if (cat && p.categoryId !== cat.id) return false;
      }

      // Brand filter
      if (selectedBrand !== 'all' && p.brand !== selectedBrand) {
        return false;
      }

      // In-stock filter
      if (inStockOnly && p.stockQuantity < 1) {
        return false;
      }

      // Price filter
      const effectivePrice = p.discountPrice ?? p.price;
      if (effectivePrice > maxPrice) {
        return false;
      }

      // Search filter
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesBrand = p.brand.toLowerCase().includes(q);
        const matchesDesc = p.description.toLowerCase().includes(q);
        const matchesCategory = p.categoryName.toLowerCase().includes(q);
        if (!matchesName && !matchesBrand && !matchesDesc && !matchesCategory) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      const priceA = a.discountPrice ?? a.price;
      const priceB = b.discountPrice ?? b.price;

      if (sortBy === 'price-low') return priceA - priceB;
      if (sortBy === 'price-high') return priceB - priceA;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [products, categories, selectedCategory, selectedBrand, inStockOnly, maxPrice, search, sortBy]);

  const clearFilters = () => {
    setSelectedCategory('all');
    setSelectedBrand('all');
    setInStockOnly(false);
    setMaxPrice(1200);
    setSearch('');
    setSortBy('newest');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner / Breadcrumb */}
      <div className="bg-gradient-to-r from-[#FCE4EC] to-[#FFF8FA] p-6 sm:p-8 rounded-3xl border border-[#F8BBD0] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#E91E63]">
            Electronics Catalog
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#29252A] font-heading mt-1">
            Shop TVs, Radios & Sound
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Showing {filteredProducts.length} premium electronics products ready for delivery
          </p>
        </div>

        {/* Search input in banner */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search catalog..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full py-2.5 pl-10 pr-4 text-xs sm:text-sm bg-white border border-[#F8BBD0] rounded-2xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63] text-[#29252A]"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Layout: Sidebar Filters + Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Filter Sidebar */}
        <div className="hidden lg:block space-y-6 bg-white p-6 rounded-3xl border border-[#F8BBD0]/60 shadow-xs h-fit sticky top-24">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <span className="font-bold text-sm text-[#29252A] flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#E91E63]" /> Filter Electronics
            </span>
            <button
              onClick={clearFilters}
              className="text-xs font-semibold text-[#E91E63] hover:underline"
            >
              Reset
            </button>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2.5">
              Categories
            </h4>
            <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`w-full text-left py-1.5 px-2.5 rounded-xl text-xs font-semibold transition-colors flex items-center justify-between ${
                  selectedCategory === 'all'
                    ? 'bg-[#E91E63] text-white'
                    : 'text-gray-600 hover:bg-[#FFF8FA]'
                }`}
              >
                <span>All Categories</span>
                <span>({products.length})</span>
              </button>
              {categories.map((c) => {
                const count = products.filter((p) => p.categoryId === c.id).length;
                const isSelected = selectedCategory === c.id || selectedCategory === c.slug;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCategory(c.id)}
                    className={`w-full text-left py-1.5 px-2.5 rounded-xl text-xs font-semibold transition-colors flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#E91E63] text-white'
                        : 'text-gray-600 hover:bg-[#FFF8FA]'
                    }`}
                  >
                    <span className="truncate pr-2">{c.name}</span>
                    <span className="text-[10px] opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brand */}
          <div className="pt-4 border-t border-gray-100">
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2.5">
              Brand
            </h4>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setSelectedBrand('all')}
                className={`py-1 px-2.5 rounded-lg text-xs font-bold transition-all ${
                  selectedBrand === 'all'
                    ? 'bg-[#E91E63] text-white'
                    : 'bg-[#FFF8FA] text-gray-600 border border-gray-200 hover:border-[#E91E63]'
                }`}
              >
                All Brands
              </button>
              {brands.map((b) => (
                <button
                  key={b}
                  onClick={() => setSelectedBrand(b)}
                  className={`py-1 px-2.5 rounded-lg text-xs font-bold transition-all ${
                    selectedBrand === b
                      ? 'bg-[#E91E63] text-white'
                      : 'bg-[#FFF8FA] text-gray-600 border border-gray-200 hover:border-[#E91E63]'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Max Price Slider */}
          <div className="pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between text-xs font-bold text-gray-700 mb-2">
              <span className="uppercase tracking-wider">Max Price</span>
              <span className="text-[#E91E63] text-sm">${maxPrice}</span>
            </div>
            <input
              type="range"
              min="20"
              max="1200"
              step="10"
              value={maxPrice}
              onChange={(e) => setMaxPrice(parseInt(e.target.value, 10))}
              className="w-full accent-[#E91E63] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>$20</span>
              <span>$1200+</span>
            </div>
          </div>

          {/* In Stock Only */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <label htmlFor="instock" className="text-xs font-semibold text-gray-700 cursor-pointer">
              In Stock Items Only
            </label>
            <input
              type="checkbox"
              id="instock"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="w-4 h-4 accent-[#E91E63] rounded cursor-pointer"
            />
          </div>
        </div>

        {/* Right Product Grid Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Controls Bar: Mobile filter button + Sorting */}
          <div className="flex items-center justify-between bg-white p-3.5 rounded-2xl border border-[#F8BBD0]/60 shadow-xs">
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 py-1.5 px-3 rounded-xl bg-[#FCE4EC] text-[#E91E63] text-xs font-bold"
            >
              <Filter className="w-3.5 h-3.5" /> Filters
            </button>

            <span className="hidden sm:inline text-xs text-gray-500 font-medium">
              Showing <strong>{filteredProducts.length}</strong> electronics
            </span>

            <div className="flex items-center gap-2 text-xs font-medium text-gray-700 ml-auto">
              <span>Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="py-1.5 px-2.5 rounded-xl border border-gray-300 text-xs font-semibold bg-white text-[#29252A] focus:outline-hidden focus:ring-1 focus:ring-[#E91E63]"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
                <option value="name">Product Name (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Product Cards Grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-xs space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#FCE4EC] text-[#E91E63] flex items-center justify-center mx-auto">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-[#29252A]">No products found</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                No electronics match your current filter settings. Try adjusting price range or searching for generic terms like "TV" or "Speaker".
              </p>
              <button
                onClick={clearFilters}
                className="py-2.5 px-5 bg-[#E91E63] text-white rounded-xl text-xs font-bold hover:bg-[#d81557] transition-all"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={() => onSelectProduct(product.id)}
                  onAddToCart={() => addToCart(product, 1)}
                  onBuyNow={() => buyNow(product, 1, () => onNavigate('checkout'))}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Modal */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs lg:hidden">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-[#29252A]">Filter Electronics</h3>
              <button onClick={() => setMobileFilterOpen(false)}>
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div>
              <h4 className="text-xs font-bold text-gray-700 uppercase mb-2">Category</h4>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-300"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <h4 className="text-xs font-bold text-gray-700 uppercase mb-2">Brand</h4>
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-300"
              >
                <option value="all">All Brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span>Max Price:</span>
                <span className="text-[#E91E63]">${maxPrice}</span>
              </div>
              <input
                type="range"
                min="20"
                max="1200"
                step="10"
                value={maxPrice}
                onChange={(e) => setMaxPrice(parseInt(e.target.value, 10))}
                className="w-full accent-[#E91E63]"
              />
            </div>

            <button
              onClick={() => setMobileFilterOpen(false)}
              className="w-full py-3 bg-[#E91E63] text-white rounded-xl text-xs font-bold"
            >
              Apply Filters ({filteredProducts.length} Results)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
