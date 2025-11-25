import React from 'react';
import { ProductCard } from './ProductCard';
import type { ExcelResponse, UpdaterExcelProductRequest } from '../services/api';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ProductListProps {
  products: ExcelResponse[];
  onAddImage: (product: ExcelResponse) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: UpdaterExcelProductRequest) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isLoading: boolean;
}

export const ProductList: React.FC<ProductListProps> = ({
  products,
  onAddImage,
  onDelete,
  onUpdate,
  currentPage,
  totalPages,
  onPageChange,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl h-80 animate-pulse shadow-sm border border-slate-100">
            <div className="h-14 border-b border-slate-100 bg-slate-50/50 rounded-t-2xl"></div>
            <div className="p-4 space-y-4">
              <div className="h-4 bg-slate-100 rounded w-3/4"></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="h-10 bg-slate-100 rounded"></div>
                <div className="h-10 bg-slate-100 rounded"></div>
              </div>
              <div className="h-20 bg-slate-100 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-400 text-lg">No products found. Upload an Excel file to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <motion.div 
        layout
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddImage={onAddImage}
            onDelete={onDelete}
            onUpdate={onUpdate}
          />
        ))}
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 pt-4">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 0}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <span className="text-sm font-medium text-slate-600">
            Page {currentPage + 1} of {totalPages}
          </span>

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages - 1}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
