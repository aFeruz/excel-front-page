import { useState, useEffect, useRef } from 'react';
import { FileUpload } from './components/FileUpload';
import { ProductList } from './components/ProductList';
import { ImageUploadModal } from './components/ImageUploadModal';
import { excelService } from './services/api';
import type { ExcelResponse, UpdaterExcelProductRequest } from './services/api';
import { CloudUpload, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';

function App() {
  const [products, setProducts] = useState<ExcelResponse[]>([]);

  useEffect(() => {
    fetchProducts(0);
  }, []);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<ExcelResponse | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [parseError, setParseError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);


  const handleFileSelectWithState = async (file: File) => {
    setParseError(null);
    setIsLoading(true);
    try {
      await excelService.uploadExcel(file);
      await fetchProducts(0);
    } catch (error) {
      console.error('Error uploading file:', error);
      setParseError('Failed to upload Excel file. Please check the file format and try again.');
      setIsLoading(false);
    }
  };

  const fetchProducts = async (page: number) => {
    setIsLoading(true);
    try {
      const response = await excelService.getParsedProducts(page);
      setProducts(response.content);
      setTotalPages(response.totalPages);
      setCurrentPage(page);
    } catch (error) {
      console.error('Error fetching products:', error);
      setParseError('Failed to fetch parsed products.');
    } finally {
      setIsLoading(false);
    }
  };

  const onPageChange = (page: number) => {
    fetchProducts(page);
  };

  const handleAddImage = (product: ExcelResponse) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleSaveImages = async (images: string[]) => {
    if (!selectedProduct) return;

    try {
      // Optimistic update
      const updatedProduct = { ...selectedProduct, images };
      setProducts(products.map((p) => (p.id === selectedProduct.id ? updatedProduct : p)));

      // API call
      const response = await excelService.updateProduct(selectedProduct.id, { images });
      
      // Update with server response (which might have new validation state)
      setProducts(products.map((p) => (p.id === selectedProduct.id ? response : p)));
    } catch (error) {
      console.error('Error updating images:', error);
      alert('Failed to save images. Please try again.');
      // Revert optimistic update if needed, or just let the user retry
    }
  };

  const handleUpdateProduct = async (id: string, updates: UpdaterExcelProductRequest) => {
    try {
      // Optimistic update
      setProducts(products.map((p) => (p.id === id ? { ...p, ...updates } : p)));

      // API call
      const response = await excelService.updateProduct(id, updates);
      
      // Update with server response
      setProducts(products.map((p) => (p.id === id ? response : p)));
    } catch (error) {
      console.error('Error updating product:', error);
      alert('Failed to update product. Please check your input and try again.');
      // Revert optimistic update by refetching or undoing (simplified here to just alert)
      fetchProducts(currentPage);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await excelService.deleteProduct(id);
      setProducts(products.filter((p) => p.id !== id));
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product.');
    }
  };

  const handleUploadToProduction = async () => {
    setIsUploading(true);
    setUploadStatus('idle');
    try {
      // We need to send all products? Or just the current page?
      // The API `uploadProducts` takes `List<ExcelResponse>`.
      // If we have pagination, we might only have the current page in memory.
      // But the user probably wants to upload *everything* from the file.
      // The API design is a bit tricky here. 
      // If `parseExcel` is stateless and returns pages, we don't have the full list.
      // However, the `uploadProducts` endpoint takes a list.
      // Maybe the intention is to upload what's on the screen?
      // Or maybe the backend has a session?
      // The user said: "uploadProducts ... Creates Products ... based on the already processed ExcelResponse list."
      // If I only have the current page, I can only upload the current page.
      // I will upload `products` (current page).
      // If the user wants to upload everything, they might need to do it page by page or the backend should handle it differently.
      // Given the constraints, I will upload the current `products` list.
      await excelService.uploadProducts(products);
      setUploadStatus('success');
      setTimeout(() => setUploadStatus('idle'), 3000);
    } catch (error) {
      console.error('Error uploading to production:', error);
      setUploadStatus('error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Header */}
        <div className="mb-12 text-center space-y-4">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900"
          >
            Excel Product Importer
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-600 max-w-2xl mx-auto"
          >
            Upload your Excel sheet, validate data, fix issues, and publish to your catalog seamlessly.
          </motion.p>
        </div>

        {/* File Upload Section - Only show if no products */}
        {products.length === 0 && (
          <FileUpload onFileSelect={handleFileSelectWithState} isUploading={isLoading} />
        )}

        {/* Error Message */}
        {parseError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700"
          >
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <p>{parseError}</p>
          </motion.div>
        )}

        {/* Main Content */}
        <AnimatePresence mode="wait">
          {products.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Actions Bar */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-200 sticky top-4 z-30 backdrop-blur-xl bg-white/80">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700">
                    {products.length} Products
                  </span>
                  <span className="text-slate-400">|</span>
                  <span className="text-sm text-slate-500">
                    Page {currentPage + 1} of {totalPages}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {uploadStatus === 'success' && (
                    <span className="text-green-600 flex items-center gap-1 text-sm font-medium animate-in fade-in slide-in-from-right-4">
                      <CheckCircle2 className="w-4 h-4" /> Uploaded Successfully
                    </span>
                  )}
                  {uploadStatus === 'error' && (
                    <span className="text-red-600 flex items-center gap-1 text-sm font-medium animate-in fade-in slide-in-from-right-4">
                      <AlertTriangle className="w-4 h-4" /> Upload Failed
                    </span>
                  )}
                  
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept=".xlsx, .xls"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileSelectWithState(file);
                    }}
                  />

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="px-4 py-2.5 bg-white border border-slate-200 text-slate-600 font-medium rounded-xl hover:bg-slate-50 hover:text-slate-800 transition-colors flex items-center gap-2 shadow-sm"
                  >
                    <CloudUpload className="w-4 h-4" />
                    Upload New File
                  </button>

                  <button
                    onClick={handleUploadToProduction}
                    disabled={isUploading || products.some(p => Object.keys(p.validationErrors).length > 0)}
                    className={clsx(
                      "px-6 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg",
                      isUploading || products.some(p => Object.keys(p.validationErrors).length > 0)
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed shadow-none"
                        : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20 hover:scale-[1.02] active:scale-[0.98]"
                    )}
                    title={products.some(p => Object.keys(p.validationErrors).length > 0) ? "Fix all errors before uploading" : "Upload to Production"}
                  >
                    {isUploading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <CloudUpload className="w-4 h-4" />
                        Upload to Production
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Product List */}
              <ProductList
                products={products}
                onAddImage={handleAddImage}
                onDelete={handleDelete}
                onUpdate={handleUpdateProduct}
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={onPageChange}
                isLoading={isLoading}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      {selectedProduct && (
        <ImageUploadModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveImages}
          initialImages={selectedProduct.images || []}
          productName={selectedProduct.productName}
        />
      )}
    </div>
  );
}

export default App;
