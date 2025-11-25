import React, { useCallback, useState } from 'react';
import { Upload, FileSpreadsheet, X, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isUploading: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isUploading }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || file.name.endsWith('.xlsx'))) {
        setSelectedFile(file);
        onFileSelect(file);
      }
    },
    [onFileSelect]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        setSelectedFile(file);
        onFileSelect(file);
      }
    },
    [onFileSelect]
  );

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <motion.div
        layout
        className={clsx(
          'relative border-2 border-dashed rounded-2xl p-8 transition-all duration-300 ease-in-out cursor-pointer overflow-hidden',
          isDragging
            ? 'border-blue-500 bg-blue-50/50 scale-[1.02] shadow-xl'
            : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50',
          selectedFile ? 'bg-green-50/30 border-green-200' : 'bg-white'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-upload')?.click()}
      >
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept=".xlsx"
          onChange={handleFileInput}
          disabled={isUploading}
        />

        <div className="flex flex-col items-center justify-center text-center space-y-4">
          <AnimatePresence mode="wait">
            {selectedFile ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center"
              >
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-3">
                  <FileSpreadsheet className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800">{selectedFile.name}</h3>
                <p className="text-sm text-slate-500">{(selectedFile.size / 1024).toFixed(2)} KB</p>
                
                {!isUploading && (
                   <button
                    onClick={clearFile}
                    className="mt-4 p-2 hover:bg-red-50 rounded-full text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center"
              >
                <div className={clsx(
                  "w-16 h-16 rounded-full flex items-center justify-center mb-3 transition-colors duration-300",
                  isDragging ? "bg-blue-100" : "bg-slate-100"
                )}>
                  <Upload className={clsx(
                    "w-8 h-8 transition-colors duration-300",
                    isDragging ? "text-blue-600" : "text-slate-400"
                  )} />
                </div>
                <h3 className="text-lg font-semibold text-slate-800">
                  {isDragging ? 'Drop file here' : 'Upload Excel File'}
                </h3>
                <p className="text-sm text-slate-500 max-w-xs">
                  Drag and drop your .xlsx file here, or click to browse
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {isUploading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-3"></div>
              <p className="text-blue-600 font-medium animate-pulse">Processing file...</p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
