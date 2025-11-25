import React, { useState, useRef } from 'react';
import { X, Plus, Image as ImageIcon, Trash2, Upload, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { excelService } from '../services/api';
import { clsx } from 'clsx';

interface ImageUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (images: string[]) => void;
  initialImages: string[];
  productName: string;
}

export const ImageUploadModal: React.FC<ImageUploadModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialImages,
  productName,
}) => {
  const [images, setImages] = useState<string[]>(initialImages || []);
  const [newUrl, setNewUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddUrl = () => {
    if (newUrl.trim()) {
      setImages([...images, newUrl.trim()]);
      setNewUrl('');
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    onSave(images);
    onClose();
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const imageFilename = await excelService.uploadImage(file);
      const fullImageUrl = `http://localhost:8005/api/files/v1/download/${imageFilename}`;
      setImages([...images, fullImageUrl]);
    } catch (error) {
      console.error('Failed to upload image:', error);
      alert('Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Manage Images</h2>
            <p className="text-sm text-slate-500 truncate max-w-xs">{productName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Add Image Options */}
          <div className="space-y-4">
             {/* File Upload Button */}
             <div 
              onClick={() => !isUploading && fileInputRef.current?.click()}
              className={clsx(
                "border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-all",
                isUploading ? "bg-slate-50 border-slate-200 cursor-wait" : "border-blue-200 bg-blue-50/30 hover:bg-blue-50 hover:border-blue-300"
              )}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleFileSelect}
                disabled={isUploading}
              />
              {isUploading ? (
                <div className="flex flex-col items-center text-blue-600">
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                  <span className="text-sm font-medium">Uploading...</span>
                </div>
              ) : (
                <div className="flex flex-col items-center text-blue-600">
                  <Upload className="w-8 h-8 mb-2" />
                  <span className="text-sm font-medium">Click to upload image</span>
                  <span className="text-xs text-blue-400 mt-1">Supports JPG, PNG, WEBP</span>
                </div>
              )}
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-500">Or add by URL</span>
              </div>
            </div>

            {/* URL Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="Paste image URL here..."
                className="flex-1 px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                onKeyDown={(e) => e.key === 'Enter' && handleAddUrl()}
              />
              <button
                onClick={handleAddUrl}
                disabled={!newUrl.trim()}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 font-medium"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </div>

          {/* Image List */}
          <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
            <AnimatePresence initial={false}>
              {images.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-slate-400 border border-slate-100 rounded-xl bg-slate-50/50">
                  <ImageIcon className="w-10 h-10 mb-2 opacity-50" />
                  <p className="text-sm">No images added yet</p>
                </div>
              ) : (
                images.map((url, index) => (
                  <motion.div
                    key={`${url}-${index}`}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 group"
                  >
                    <div className="w-16 h-16 rounded-lg bg-white border border-slate-200 overflow-hidden flex-shrink-0 relative">
                      <img
                        src={url}
                        alt={`Product ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=Error';
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-slate-500 truncate font-mono" title={url}>{url}</p>
                    </div>
                    <button
                      onClick={() => handleRemoveImage(index)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-200 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            Save Changes
          </button>
        </div>
      </motion.div>
    </div>
  );
};
