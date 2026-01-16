
export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface ProductImage {
  id: string;
  originalUrl: string;
  processedUrl?: string;
  status: 'idle' | 'processing' | 'completed' | 'error';
  fileName: string;
  mimeType: string;
  reviews?: Review[];
  customPrompt?: string; // Specific prompt for this image instance
}

export enum MarketplaceType {
  AMAZON = 'AMAZON',
  SHOPIFY = 'SHOPIFY',
  INSTAGRAM = 'INSTAGRAM',
  ETSY = 'ETSY',
  EBAY = 'EBAY'
}

export interface Preset {
  id: MarketplaceType;
  name: string;
  description: string;
  prompt: string;
  icon: string;
}
