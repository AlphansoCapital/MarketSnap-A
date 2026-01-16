
import React, { useMemo } from 'react';
import { CheckCircle, Loader2, AlertCircle, Download, RefreshCw, Star } from 'lucide-react';
import { ProductImage } from '../types';

interface ProductCardProps {
  image: ProductImage;
  onRetry: (e: React.MouseEvent) => void;
  onDownload: () => void;
  onClick: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ image, onRetry, onDownload, onClick }) => {
  const averageRating = useMemo(() => {
    if (!image.reviews || image.reviews.length === 0) return 0;
    const sum = image.reviews.reduce((acc, rev) => acc + rev.rating, 0);
    return Math.round((sum / image.reviews.length) * 10) / 10;
  }, [image.reviews]);

  const handleDownloadClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDownload();
  };

  return (
    <div 
      onClick={onClick}
      className="bg-slate-800/40 rounded-xl overflow-hidden border border-slate-700 group transition-all hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/5 cursor-pointer relative"
    >
      <div className="aspect-square relative overflow-hidden bg-slate-900">
        <img
          src={image.processedUrl || image.originalUrl}
          alt={image.fileName}
          className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
            image.status === 'processing' ? 'opacity-40 blur-sm' : 'opacity-100'
          }`}
        />
        
        {image.status === 'processing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/40">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-2" />
            <span className="text-xs font-medium text-blue-400 animate-pulse uppercase tracking-wider">Optimizing...</span>
          </div>
        )}

        {image.status === 'completed' && (
          <>
            <div className="absolute top-2 right-2">
              <div className="bg-green-500 text-white p-1 rounded-full shadow-lg">
                <CheckCircle className="w-4 h-4" />
              </div>
            </div>
            {averageRating > 0 && (
              <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/10">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                <span className="text-[10px] font-bold text-white">{averageRating}</span>
              </div>
            )}
          </>
        )}

        {image.status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/60 p-4 text-center">
            <AlertCircle className="w-8 h-8 text-white mb-2" />
            <span className="text-xs font-bold text-white uppercase mb-4">AI Processing Failed</span>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onRetry(e);
              }}
              className="px-4 py-1.5 bg-white text-red-600 rounded-full text-xs font-bold hover:bg-slate-100 flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Retry
            </button>
          </div>
        )}
      </div>

      <div className="p-3 flex justify-between items-center bg-slate-800/80">
        <div className="truncate pr-2">
          <p className="text-[10px] text-slate-400 uppercase tracking-tighter truncate">{image.fileName}</p>
          <p className="text-xs font-semibold text-slate-200">{image.status.charAt(0).toUpperCase() + image.status.slice(1)}</p>
        </div>
        
        {image.status === 'completed' && (
          <button
            onClick={handleDownloadClick}
            className="p-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors flex items-center justify-center"
            title="Download JPEG"
          >
            <Download className="w-4 h-4 text-white" />
          </button>
        )}
      </div>
    </div>
  );
};
