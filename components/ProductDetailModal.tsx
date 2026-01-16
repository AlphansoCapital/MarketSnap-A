
import React, { useState, useMemo, useEffect } from 'react';
import { X, Send, User, Calendar, Download, Settings2, Sparkles, Loader2, RotateCcw, Bookmark, Trash2, Lightbulb, Gem, Laptop, Leaf, Camera, BookmarkPlus } from 'lucide-react';
import { ProductImage, Review } from '../types';
import { StarRating } from './StarRating';

interface ProductDetailModalProps {
  image: ProductImage;
  onClose: () => void;
  onAddReview: (review: Omit<Review, 'id' | 'date'>) => void;
  onDownload?: (quality: number) => void;
  onRegenerate?: (imgId: string, prompt: string) => void;
}

const STORAGE_KEY = 'marketsnap_saved_prompts';

const PROMPT_SUGGESTIONS = [
  {
    category: 'Luxury',
    icon: <Gem size={12} />,
    prompts: [
      "on a polished black obsidian slab with dramatic gold rim lighting and sharp reflections",
      "resting on draped royal emerald silk with warm cinematic spotlighting",
      "on a Carrara marble pedestal in a sun-lit Mediterranean villa hallway",
      "on a floating velvet cushion with soft bokeh of a grand ballroom background"
    ]
  },
  {
    category: 'Tech',
    icon: <Laptop size={12} />,
    prompts: [
      "in a high-tech laboratory with clinical blue rim lighting and brushed aluminum surfaces",
      "on a glowing neon grid in a futuristic cyberpunk Tokyo street at night",
      "on a minimalist carbon fiber desk with soft global illumination and sharp focus",
      "in a clean room environment with diffused top-down softbox lighting"
    ]
  },
  {
    category: 'Organic',
    icon: <Leaf size={12} />,
    prompts: [
      "on a bed of dew-covered morning moss in a sun-drenched enchanted forest",
      "resting on a piece of weathered driftwood at a misty Pacific coast beach",
      "surrounded by fresh botanical leaves with dappled sunlight and organic shadows",
      "on a rustic reclaimed oak table in a bright, airy greenhouse"
    ]
  },
  {
    category: 'Studio',
    icon: <Camera size={12} />,
    prompts: [
      "on a professional white acrylic riser with soft mirror-like floor reflections",
      "on a clean pastel gradient backdrop with soft commercial 3-point lighting",
      "in a minimalist brutalist concrete space with hard architectural shadows",
      "on a frosted glass shelf with a soft ambient glow and clean bokeh background"
    ]
  }
];

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ 
  image, 
  onClose, 
  onAddReview, 
  onDownload,
  onRegenerate 
}) => {
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [authorName, setAuthorName] = useState('');
  const [jpegQuality, setJpegQuality] = useState(0.92);
  const [customPrompt, setCustomPrompt] = useState(image.customPrompt || '');
  const [savedPrompts, setSavedPrompts] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState(PROMPT_SUGGESTIONS[0].category);

  // Load saved prompts from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setSavedPrompts(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse saved prompts", e);
      }
    }
  }, []);

  const reviews = image.reviews || [];
  
  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, rev) => acc + rev.rating, 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  }, [reviews]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !authorName.trim()) return;
    onAddReview({
      author: authorName,
      rating: newRating,
      comment: newComment
    });
    setNewComment('');
    setAuthorName('');
    setNewRating(5);
  };

  const handleRegenerate = () => {
    if (onRegenerate && customPrompt.trim()) {
      onRegenerate(image.id, customPrompt);
    }
  };

  const saveCurrentPrompt = () => {
    const trimmed = customPrompt.trim();
    if (!trimmed) return;
    
    // Don't save if already exists
    if (savedPrompts.includes(trimmed)) return;
    
    const updated = [trimmed, ...savedPrompts].slice(0, 10); // Strict 10-item limit
    setSavedPrompts(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const deleteSavedPrompt = (e: React.MouseEvent, promptToDelete: string) => {
    e.stopPropagation();
    const updated = savedPrompts.filter(p => p !== promptToDelete);
    setSavedPrompts(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const getQualityLabel = (q: number) => {
    if (q >= 0.9) return 'High';
    if (q >= 0.6) return 'Medium';
    return 'Low';
  };

  const currentSuggestions = useMemo(() => 
    PROMPT_SUGGESTIONS.find(cat => cat.category === activeCategory)?.prompts || [],
    [activeCategory]
  );

  const isProcessing = image.status === 'processing';
  const isCurrentlySaved = savedPrompts.includes(customPrompt.trim());

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row shadow-2xl">
        {/* Left: Image Preview & Settings */}
        <div className="w-full md:w-1/2 bg-slate-950 flex flex-col p-6 border-b md:border-b-0 md:border-r border-slate-700 relative overflow-y-auto scrollbar-hide">
          <button 
            onClick={onClose}
            className="absolute top-4 left-4 md:hidden p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white z-10"
          >
            <X size={20} />
          </button>
          
          <div className="flex-1 flex items-center justify-center w-full min-h-[300px] mb-6 relative">
            <img 
              src={image.processedUrl || image.originalUrl} 
              alt={image.fileName} 
              className={`max-w-full max-h-[45vh] object-contain rounded-xl transition-all duration-300 ${isProcessing ? 'blur-sm opacity-50' : 'shadow-2xl shadow-blue-500/10'}`}
            />
            {isProcessing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-2" />
                <span className="text-xs font-black text-blue-400 uppercase tracking-tighter">AI Processing...</span>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {/* Studio Assistant & Custom Prompt Section */}
            <div className="bg-slate-900/50 p-4 rounded-xl border border-blue-500/20">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-blue-400">
                  <Sparkles size={14} />
                  <span className="text-xs font-black uppercase tracking-wider text-blue-300">AI Studio Assistant</span>
                </div>
                <button 
                  onClick={saveCurrentPrompt}
                  disabled={!customPrompt.trim() || isCurrentlySaved}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[9px] font-bold uppercase transition-all border ${
                    isCurrentlySaved 
                      ? 'bg-yellow-500/10 border-yellow-500/50 text-yellow-500' 
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 disabled:opacity-30'
                  }`}
                  title={isCurrentlySaved ? "Prompt is in Library" : "Save to Library"}
                >
                  <BookmarkPlus size={12} fill={isCurrentlySaved ? "currentColor" : "none"} />
                  {isCurrentlySaved ? 'Saved' : 'Save To Library'}
                </button>
              </div>

              {/* Category Toggles */}
              <div className="flex gap-1.5 mb-3 overflow-x-auto scrollbar-hide pb-1">
                {PROMPT_SUGGESTIONS.map((cat) => (
                  <button
                    key={cat.category}
                    onClick={() => setActiveCategory(cat.category)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all whitespace-nowrap ${
                      activeCategory === cat.category 
                        ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20' 
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                    }`}
                  >
                    {cat.icon}
                    {cat.category}
                  </button>
                ))}
              </div>

              {/* Quick Suggestion Chips */}
              <div className="flex gap-2 mb-4 overflow-x-auto scrollbar-hide pb-2">
                {currentSuggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCustomPrompt(suggestion)}
                    className="flex-shrink-0 max-w-[140px] px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-[9px] text-slate-400 leading-tight text-left hover:border-blue-500/50 hover:text-slate-200 transition-all group"
                  >
                    <div className="flex items-center gap-1 mb-1 text-blue-500/50 group-hover:text-blue-400">
                      <Lightbulb size={10} />
                      <span className="uppercase font-black tracking-tighter">Suggestion {idx + 1}</span>
                    </div>
                    <span className="line-clamp-2">{suggestion}</span>
                  </button>
                ))}
              </div>
              
              <textarea
                placeholder="Type your own background description or choose an idea above..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-blue-500 outline-none transition-all min-h-[80px] resize-none mb-3 shadow-inner"
              />

              {/* REUSE FROM LIBRARY SECTION - Selectable chips below textarea */}
              {savedPrompts.length > 0 && (
                <div className="mb-4 pt-1 border-t border-slate-800/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.15em]">Personal Library ({savedPrompts.length}/10)</span>
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto scrollbar-hide">
                    {savedPrompts.map((p, idx) => {
                      const isActive = customPrompt.trim() === p;
                      return (
                        <div 
                          key={idx}
                          onClick={() => setCustomPrompt(p)}
                          className={`group flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[9px] font-bold border cursor-pointer transition-all ${
                            isActive 
                              ? 'bg-blue-600/20 border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.1)] text-blue-300' 
                              : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-600 hover:text-slate-300'
                          }`}
                        >
                          <Bookmark size={8} className={isActive ? 'text-blue-400' : 'text-slate-600'} />
                          <span className="truncate max-w-[110px]">{p}</span>
                          <button 
                            onClick={(e) => deleteSavedPrompt(e, p)}
                            className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-red-400 transition-opacity ml-1"
                          >
                            <Trash2 size={10} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                onClick={handleRegenerate}
                disabled={isProcessing || !customPrompt.trim()}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 rounded-lg font-black text-[10px] flex items-center justify-center gap-2 transition-all uppercase tracking-[0.2em] shadow-lg shadow-indigo-600/20"
              >
                {isProcessing ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}
                Process Hyper-Realistic Render
              </button>
            </div>

            {/* Quality Settings */}
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-slate-300">
                  <Settings2 size={14} className="text-blue-400" />
                  <span className="text-xs font-bold uppercase tracking-wider">Compression Engine</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  jpegQuality >= 0.9 ? 'text-green-400 border-green-400/30' : 
                  jpegQuality >= 0.6 ? 'text-yellow-400 border-yellow-400/30' : 
                  'text-red-400 border-red-400/30'
                }`}>
                  {getQualityLabel(jpegQuality)} ({Math.round(jpegQuality * 100)}%)
                </span>
              </div>
              <input 
                type="range" 
                min="0.1" 
                max="1.0" 
                step="0.01" 
                value={jpegQuality} 
                onChange={(e) => setJpegQuality(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="flex justify-between mt-2 text-[8px] text-slate-500 font-bold uppercase tracking-widest">
                <span>Fast Load</span>
                <span>Print Ready</span>
              </div>
            </div>

            {onDownload && image.status === 'completed' && (
              <button
                onClick={() => onDownload(jpegQuality)}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-black flex items-center justify-center gap-2 transition-all shadow-xl shadow-blue-500/20 uppercase tracking-widest text-xs"
              >
                <Download size={18} />
                Export Optimized Product
              </button>
            )}
          </div>
        </div>

        {/* Right: Content & Reviews */}
        <div className="w-full md:w-1/2 flex flex-col h-full overflow-hidden">
          <div className="p-6 border-b border-slate-800 flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-black text-white truncate max-w-xs tracking-tight">{image.fileName}</h2>
              <div className="flex items-center gap-3 mt-2">
                <StarRating rating={Math.round(averageRating)} size={18} />
                <span className="text-sm font-bold text-slate-300">{averageRating > 0 ? averageRating : 'New Entry'}</span>
                <span className="text-xs text-slate-500">• {reviews.length} Feedbacks</span>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="hidden md:block p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
            {/* Review List */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-widest text-blue-400">Marketplace Feedback</h3>
              {reviews.length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-slate-800/50 rounded-2xl bg-slate-800/20">
                  <p className="text-slate-500 text-sm font-medium">Be the first to rate this generation's performance.</p>
                </div>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="bg-slate-800/30 p-4 rounded-2xl border border-slate-800/50 hover:border-slate-700 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-400 font-bold text-xs">
                          {rev.author.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-200">{rev.author}</p>
                          <StarRating rating={rev.rating} size={10} />
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold uppercase">
                        <Calendar size={10} />
                        {rev.date}
                      </div>
                    </div>
                    <p className="text-sm text-slate-400 leading-relaxed italic">"{rev.comment}"</p>
                  </div>
                ))
              )}
            </div>

            {/* Review Form */}
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-blue-500/10">
              <h3 className="text-sm font-black text-white mb-4 uppercase tracking-widest">Rate Optimization</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center justify-between bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Algorithm Accuracy:</span>
                  <StarRating rating={newRating} interactive onRate={setNewRating} size={20} />
                </div>
                <input
                  type="text"
                  placeholder="Reviewer Handle"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none transition-all placeholder:text-slate-600"
                  required
                />
                <div className="relative">
                  <textarea
                    placeholder="Provide specific feedback on light matching, edge detection, or background realism..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-4 text-sm text-white focus:border-blue-500 outline-none transition-all min-h-[120px] resize-none placeholder:text-slate-600"
                    required
                  />
                  <button
                    type="submit"
                    className="absolute bottom-4 right-4 p-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all shadow-lg"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
