import React from 'react';
import { Category, Product } from '../types.js';
import { ArrowRight, Sparkles } from 'lucide-react';

interface CategoriesPageProps {
  categories: Category[];
  products: Product[];
  onSelectCategory: (categoryId: string) => void;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  categories,
  products,
  onSelectCategory,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE4EC] text-[#E91E63] text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" /> All 13 Product Categories
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-[#29252A] font-heading">
          Explore Electronics by Department
        </h1>
        <p className="text-sm text-gray-600 leading-relaxed">
          From crisp 4K Ultra HD Smart Televisions and authentic woodcraft radios to theater-grade surround soundbars, find exactly what you need.
        </p>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat, idx) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <div
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className="group bg-white rounded-3xl border border-[#F8BBD0]/60 hover:border-[#E91E63] p-5 shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="relative w-full aspect-16/10 rounded-2xl overflow-hidden bg-gray-100 mb-4">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-full text-[11px] font-black text-[#29252A]">
                    Department #{idx + 1}
                  </div>
                  <div className="absolute bottom-3 right-3 bg-[#E91E63] text-white px-2.5 py-0.5 rounded-full text-xs font-bold shadow-md">
                    {count} {count === 1 ? 'Product' : 'Products'}
                  </div>
                </div>

                <h3 className="text-lg font-black text-[#29252A] group-hover:text-[#E91E63] transition-colors mb-1 font-heading">
                  {cat.name}
                </h3>
                <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-[#E91E63]">
                <span>Browse {cat.name}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
