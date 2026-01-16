
import React, { useCallback } from 'react';
import { Upload, CloudUpload } from 'lucide-react';

interface ImageUploaderProps {
  onUpload: (files: FileList) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onUpload }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files);
    }
  };

  return (
    <div className="relative group">
      <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-slate-700 rounded-2xl cursor-pointer bg-slate-800/30 hover:bg-slate-800/50 transition-all duration-300 group-hover:border-blue-500/50">
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <CloudUpload className="w-12 h-12 mb-4 text-slate-400 group-hover:text-blue-400 transition-colors" />
          <p className="mb-2 text-sm text-slate-300">
            <span className="font-semibold">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-slate-500 uppercase tracking-widest">
            PNG, JPG, WEBP (Supports up to 20 images)
          </p>
        </div>
        <input
          type="file"
          className="hidden"
          multiple
          accept="image/*"
          onChange={handleFileChange}
        />
      </label>
    </div>
  );
};
