
import React, { useState, useCallback, useMemo } from 'react';
import { ShoppingBag, Wand2, Trash2, DownloadCloud, Sparkles, Layers, Loader2, FileArchive, Zap } from 'lucide-react';
import JSZip from 'jszip';
import { MarketplacePresets } from './components/MarketplacePresets';
import { ImageUploader } from './components/ImageUploader';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { MarketplaceType, ProductImage, Review } from './types';
import { PRESETS, VARIANT_PROMPTS } from './constants';
import { processProductImage } from './services/geminiService';

const App: React.FC = () => {
  const [images, setImages] = useState<ProductImage[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<MarketplaceType>(MarketplaceType.AMAZON);
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [processingIndex, setProcessingIndex] = useState(0);
  const [isZipping, setIsZipping] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductImage | null>(null);

  const handleUpload = useCallback(async (fileList: FileList) => {
    const newImages: ProductImage[] = [];
    const filesToProcess = Array.from(fileList).slice(0, 20 - images.length);
    
    for (let i = 0; i < filesToProcess.length; i++) {
      const file = filesToProcess[i];
      const url = URL.createObjectURL(file);
      newImages.push({
        id: Math.random().toString(36).substr(2, 9),
        originalUrl: url,
        fileName: file.name,
        mimeType: file.type,
        status: 'idle',
        reviews: []
      });
    }

    setImages(prev => [...prev, ...newImages]);
  }, [images.length]);

  const clearImages = () => {
    setImages([]);
    setSelectedProduct(null);
    setProcessingIndex(0);
  };

  const convertFileToBase64 = async (url: string): Promise<string> => {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const processSingleImage = async (imgId: string, overridePrompt?: string) => {
    const targetImage = images.find(img => img.id === imgId);
    if (!targetImage) return;

    setImages(prev => prev.map(img => 
      img.id === imgId ? { ...img, status: 'processing' } : img
    ));

    try {
      const base64 = await convertFileToBase64(targetImage.originalUrl);
      const preset = PRESETS.find(p => p.id === selectedPreset);
      
      const prompt = overridePrompt 
        ? overridePrompt 
        : (targetImage.customPrompt 
            ? targetImage.customPrompt 
            : (preset?.prompt || PRESETS[0].prompt));

      const resultUrl = await processProductImage(base64, targetImage.mimeType, prompt);

      setImages(prev => {
        const updated = prev.map(img => 
          img.id === imgId ? { ...img, processedUrl: resultUrl, status: 'completed', customPrompt: overridePrompt || img.customPrompt } : img
        );
        
        // If this image is currently selected in the modal, update it there too
        const updatedImg = updated.find(img => img.id === imgId);
        if (updatedImg && selectedProduct?.id === imgId) {
          setSelectedProduct(updatedImg);
        }
        
        return updated;
      });
    } catch (error) {
      console.error("Processing failed for image", imgId, error);
      setImages(prev => prev.map(img => 
        img.id === imgId ? { ...img, status: 'error' } : img
      ));
    }
  };

  const handleRegenerateWithPrompt = async (imgId: string, prompt: string) => {
    await processSingleImage(imgId, prompt);
  };

  const handleAddReview = (imgId: string, reviewData: Omit<Review, 'id' | 'date'>) => {
    const newReview: Review = {
      ...reviewData,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };

    setImages(prev => {
      const updated = prev.map(img => 
        img.id === imgId 
          ? { ...img, reviews: [...(img.reviews || []), newReview] }
          : img
      );
      const updatedProduct = updated.find(img => img.id === imgId);
      if (updatedProduct && selectedProduct?.id === imgId) {
        setSelectedProduct(updatedProduct);
      }
      return updated;
    });
  };

  const processBatch = async () => {
    const idleImages = images.filter(img => img.status === 'idle' || img.status === 'error');
    if (idleImages.length === 0) return;

    setIsBatchProcessing(true);
    setProcessingIndex(0);
    
    let count = 0;
    for (const img of idleImages) {
      setProcessingIndex(++count);
      await processSingleImage(img.id);
    }
    
    setIsBatchProcessing(false);
    setProcessingIndex(0);
  };

  const generate20Variants = async () => {
    if (images.length === 0) return;
    
    const baseImage = images[0];
    const variantImages: ProductImage[] = VARIANT_PROMPTS.map((prompt, idx) => ({
      id: `variant-${idx}-${Math.random().toString(36).substr(2, 5)}`,
      originalUrl: baseImage.originalUrl,
      fileName: `Style_${idx + 1}_${baseImage.fileName}`,
      mimeType: baseImage.mimeType,
      status: 'idle',
      reviews: [],
      customPrompt: prompt
    }));

    setImages(variantImages);
    setTimeout(() => {
        const btn = document.getElementById('enhance-batch-btn');
        if (btn) btn.click();
    }, 100);
  };

  const getJpegBlob = async (dataUrl: string, quality: number = 0.92): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Canvas to Blob failed'));
          }, 'image/jpeg', quality);
        } else {
          reject(new Error('Canvas context failed'));
        }
      };
      img.onerror = reject;
      img.src = dataUrl;
    });
  };

  const downloadAsJpeg = async (dataUrl: string, fileName: string, quality: number = 0.92) => {
    try {
      const blob = await getJpegBlob(dataUrl, quality);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName.replace(/\.[^/.]+$/, "") + ".jpg";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Individual download failed', err);
    }
  };

  const downloadAllAsZip = async () => {
    const completedImages = images.filter(img => img.status === 'completed' && img.processedUrl);
    if (completedImages.length === 0) return;

    setIsZipping(true);
    const zip = new JSZip();

    try {
      for (const img of completedImages) {
        const blob = await getJpegBlob(img.processedUrl!);
        const fileName = `optimized_${img.fileName.replace(/\.[^/.]+$/, "")}.jpg`;
        zip.file(fileName, blob);
      }

      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = `MarketSnap_Batch_${new Date().getTime()}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('ZIP generation failed', err);
    } finally {
      setIsZipping(false);
    }
  };

  const idleCount = useMemo(() => images.filter(img => img.status === 'idle' || img.status === 'error').length, [images]);
  const completedCount = useMemo(() => images.filter(img => img.status === 'completed').length, [images]);

  return (
    <div className="min-h-screen pb-32">
      <nav className="sticky top-0 z-50 glass border-b border-slate-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/20">
              <ShoppingBag className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">MarketSnap <span className="text-blue-500">AI</span></h1>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-[0.2em]">Hyper-Realistic Accelerator</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700">
              <div className={`w-2 h-2 rounded-full ${images.length >= 20 ? 'bg-orange-500 animate-pulse' : 'bg-green-500'}`}></div>
              <span className="text-[10px] font-bold text-slate-300 uppercase">{images.length}/20 SLOTS USED</span>
            </div>
            <div className="h-6 w-px bg-slate-700"></div>
            <button className="bg-slate-700/50 hover:bg-slate-700 px-4 py-2 rounded-full text-xs font-bold border border-slate-600 transition-all text-white">
              Pro Account
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-10 space-y-12">
        <section className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/30 rounded-full text-blue-400 text-xs font-bold mb-2">
            <Sparkles className="w-3 h-3" />
            HYPER-REALISTIC CATEGORY ENGINE
          </div>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight leading-[1.1] text-white">
            Context-Aware <span className="bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">Background Mastery</span>
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Our AI identifies your product category to render physically accurate lighting, contact shadows, and reflections for the most realistic e-commerce photos possible.
          </p>
          
          {images.length > 0 && images.length < 2 && (
             <button 
                onClick={generate20Variants}
                className="mt-6 px-10 py-4 bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-600 bg-[length:200%_auto] animate-gradient-x hover:scale-105 rounded-2xl font-black text-white shadow-2xl shadow-blue-500/30 transition-all flex items-center gap-3 mx-auto uppercase tracking-tighter"
             >
                <Zap className="w-6 h-6 fill-white" />
                Render 20 Realistic Styles
             </button>
          )}
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-500" />
            <h3 className="text-lg font-bold text-white">1. Select Optimization Preset</h3>
          </div>
          <MarketplacePresets selected={selectedPreset} onSelect={setSelectedPreset} />
        </section>

        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-500" />
              <h3 className="text-lg font-bold text-white">2. Upload Product Images</h3>
            </div>
            {images.length > 0 && (
              <button 
                onClick={clearImages}
                className="text-xs text-slate-400 hover:text-red-400 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear All
              </button>
            )}
          </div>

          {images.length === 0 ? (
            <ImageUploader onUpload={handleUpload} />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {images.map((img) => (
                <ProductCard 
                  key={img.id} 
                  image={img} 
                  onRetry={(e) => {
                    e.stopPropagation();
                    processSingleImage(img.id);
                  }} 
                  onDownload={() => {
                    if (img.processedUrl) downloadAsJpeg(img.processedUrl, `optimized_${img.fileName}`);
                  }}
                  onClick={() => setSelectedProduct(img)}
                />
              ))}
              {images.length < 20 && !isBatchProcessing && (
                <div className="relative">
                  <label className="flex flex-col items-center justify-center w-full aspect-square border-2 border-dashed border-slate-700 rounded-xl cursor-pointer bg-slate-800/20 hover:bg-slate-800/40 transition-all">
                    <Wand2 className="w-8 h-8 text-slate-500 mb-2" />
                    <span className="text-[10px] uppercase font-bold text-slate-500">Add More</span>
                    <input
                      type="file"
                      className="hidden"
                      multiple
                      accept="image/*"
                      onChange={(e) => e.target.files && handleUpload(e.target.files)}
                    />
                  </label>
                </div>
              )}
            </div>
          )}
        </section>

        {images.length > 0 && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-3 w-full max-w-4xl px-4">
            {isBatchProcessing && (
              <div className="w-full bg-slate-900/80 backdrop-blur-md border border-slate-700 p-3 rounded-2xl flex flex-col gap-2 shadow-2xl">
                <div className="flex justify-between items-center px-1">
                  <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Physics-Based Batch Processing</span>
                  <span className="text-[10px] font-bold text-slate-400">{processingIndex} of {images.filter(img => img.status !== 'completed').length + processingIndex - 1}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 transition-all duration-500 shadow-[0_0_10px_#3b82f6]" 
                    style={{ width: `${(processingIndex / (images.filter(img => img.status !== 'completed').length + processingIndex - 1)) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}
            
            <div className="w-full flex items-center gap-4 bg-slate-900/95 backdrop-blur-xl border border-slate-700 p-2 rounded-2xl shadow-2xl">
              <div className="px-4 border-r border-slate-700 hidden sm:block min-w-[140px]">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Rendering</span>
                <span className="text-sm font-bold text-blue-400 truncate max-w-[120px] inline-block">
                    {images[0]?.customPrompt ? "Multi-Variant" : PRESETS.find(p => p.id === selectedPreset)?.name}
                </span>
              </div>
              <button
                id="enhance-batch-btn"
                onClick={processBatch}
                disabled={isBatchProcessing || idleCount === 0}
                className="flex-1 flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 text-white whitespace-nowrap"
              >
                {isBatchProcessing ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Rendering Photo-Realism...</>
                ) : (
                  <><Wand2 className="w-5 h-5" /> Enhance {idleCount > 0 ? `${idleCount} ` : ''}Images</>
                )}
              </button>
              {completedCount > 0 && (
                <div className="flex gap-2">
                  <button
                    onClick={downloadAllAsZip}
                    disabled={isZipping || isBatchProcessing}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl font-bold transition-all text-white shadow-lg shadow-indigo-500/20 text-sm whitespace-nowrap"
                  >
                    {isZipping ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Zipping...</>
                    ) : (
                      <><FileArchive className="w-4 h-4" /> Export All ({completedCount})</>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {selectedProduct && (
        <ProductDetailModal 
          image={selectedProduct} 
          onClose={() => setSelectedProduct(null)}
          onAddReview={(review) => handleAddReview(selectedProduct.id, review)}
          onRegenerate={handleRegenerateWithPrompt}
          onDownload={(quality) => {
            if (selectedProduct.processedUrl) {
              downloadAsJpeg(selectedProduct.processedUrl, `optimized_${selectedProduct.fileName}`, quality);
            }
          }}
        />
      )}

      <footer className="mt-32 border-t border-slate-800 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center opacity-40 grayscale">
          <div className="flex items-center gap-12 mb-8 md:mb-0">
            <span className="font-bold text-sm tracking-[0.3em] text-white">CATEGORY_AWARE_AI</span>
            <span className="font-bold text-sm tracking-[0.3em] text-white">PHYSICS_BLENDED</span>
            <span className="font-bold text-sm tracking-[0.3em] text-white">HYPER_REAL_8K</span>
          </div>
          <p className="text-xs font-medium text-white">© 2024 MarketSnap AI - The Standard for Product Photography</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
