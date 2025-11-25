import React, { useState, useEffect } from 'react';
import { AlertCircle, Image as ImageIcon, Trash2, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import type { ExcelResponse, ExcelValidationError, UpdaterExcelProductRequest } from '../services/api';

interface ProductCardProps {
  product: ExcelResponse;
  onAddImage: (product: ExcelResponse) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: UpdaterExcelProductRequest) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddImage, onDelete, onUpdate }) => {
  const hasErrors = Object.keys(product.validationErrors || {}).length > 0;
  
  const [price, setPrice] = useState(product.price?.toString() || '');
  const [quantity, setQuantity] = useState(product.quantity?.toString() || '');

  useEffect(() => {
    setPrice(product.price?.toString() || '');
    setQuantity(product.quantity?.toString() || '');
  }, [product.price, product.quantity]);

  const getError = (field: string): ExcelValidationError | undefined => {
    return product.validationErrors?.[field];
  };

  const handleBlur = (field: 'price' | 'quantity', value: string) => {
    const numValue = parseFloat(value);
    const originalValue = field === 'price' ? product.price : product.quantity;

    if (value === '' || isNaN(numValue)) return; // Or handle as error/reset?
    
    if (numValue !== originalValue) {
      onUpdate(product.id, { [field]: numValue });
    }
  };

  const renderField = (label: string, value: any, fieldName: string) => {
    const error = getError(fieldName);
    return (
      <div className="flex flex-col">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">{label}</span>
        <div
          className={clsx(
            'p-2 rounded-lg border text-sm transition-colors',
            error
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-slate-50 border-slate-100 text-slate-700'
          )}
        >
          {value || <span className="text-slate-400 italic">Empty</span>}
        </div>
        {error && (
          <div className="flex items-start gap-1 mt-1 text-xs text-red-500">
            <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
            <span>{error.message}</span>
          </div>
        )}
      </div>
    );
  };

  const renderEditableField = (label: string, value: string, setValue: (val: string) => void, fieldName: 'price' | 'quantity') => {
    const error = getError(fieldName);
    return (
      <div className="flex flex-col">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">{label}</span>
        <input
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => handleBlur(fieldName, value)}
          className={clsx(
            'p-2 rounded-lg border text-sm transition-colors w-full focus:outline-none focus:ring-2 focus:ring-blue-500/20',
            error
              ? 'bg-red-50 border-red-200 text-red-700 focus:border-red-500'
              : 'bg-white border-slate-200 text-slate-700 focus:border-blue-500'
          )}
          placeholder="Empty"
        />
        {error && (
          <div className="flex items-start gap-1 mt-1 text-xs text-red-500">
            <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
            <span>{error.message}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={clsx(
        'bg-white rounded-2xl shadow-sm border transition-all duration-300 hover:shadow-md',
        hasErrors ? 'border-red-200' : 'border-slate-200 hover:border-blue-200'
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex justify-between items-start gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-800 truncate" title={product.productName}>
            {product.productName || 'Untitled Product'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">ID: {product.id}</p>
        </div>
        <div className="flex items-center gap-2">
          {hasErrors ? (
            <span className="px-2 py-1 bg-red-100 text-red-600 text-xs font-medium rounded-full flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              {Object.keys(product.validationErrors).length} Issues
            </span>
          ) : (
            <span className="px-2 py-1 bg-green-100 text-green-600 text-xs font-medium rounded-full flex items-center gap-1">
              <Check className="w-3 h-3" />
              Ready
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          {renderField('Category', product.categoryName, 'categoryName')}
          {renderEditableField('Price', price, setPrice, 'price')}
          {renderEditableField('Quantity', quantity, setQuantity, 'quantity')}
          {renderField('Color', product.color?.name || JSON.stringify(product.color), 'color')}
        </div>
        
        {renderField('Description', product.description, 'description')}

        {/* Images Section */}
        <div className="pt-2">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Images</span>
            <span className="text-xs text-slate-500">{product.images?.length || 0} added</span>
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
            {product.images?.map((img, idx) => (
              <div key={idx} className="w-12 h-12 rounded-lg border border-slate-200 overflow-hidden flex-shrink-0 bg-slate-50">
                <img src={img} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
            <button
              onClick={() => onAddImage(product)}
              className={clsx(
                "w-12 h-12 rounded-lg border-2 border-dashed flex items-center justify-center transition-colors flex-shrink-0",
                getError('images') 
                  ? "border-red-300 bg-red-50 text-red-500 hover:bg-red-100" 
                  : "border-slate-200 bg-slate-50 text-slate-400 hover:border-blue-400 hover:text-blue-500"
              )}
              title="Manage Images"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
          </div>
          {getError('images') && (
             <div className="flex items-start gap-1 mt-1 text-xs text-red-500">
             <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
             <span>{getError('images')?.message}</span>
           </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl flex justify-end">
        <button
          onClick={() => onDelete(product.id)}
          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2 text-sm"
        >
          <Trash2 className="w-4 h-4" />
          <span className="font-medium">Delete</span>
        </button>
      </div>
    </motion.div>
  );
};
