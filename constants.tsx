
import { MarketplaceType, Preset } from './types';

export const PRESETS: Preset[] = [
  {
    id: MarketplaceType.AMAZON,
    name: 'Amazon Studio Pro',
    description: 'Clinical 100% white background with wrap-around softbox lighting.',
    prompt: 'on a pure, non-reflective studio white background (#FFFFFF). Use professional 3-point lighting, soft wrap-around shadows at the base for realism, 8k resolution, razor-sharp focus, commercial e-commerce standard.',
    icon: '📦'
  },
  {
    id: MarketplaceType.INSTAGRAM,
    name: 'Editorial Lifestyle',
    description: 'Sun-drenched, high-end lifestyle photography with organic textures.',
    prompt: 'in a high-end editorial lifestyle setting. Use natural morning sunlight with soft-edged shadows, professional bokeh depth of field, organic textures, sun flares, and a composition that tells a premium story.',
    icon: '📸'
  },
  {
    id: MarketplaceType.SHOPIFY,
    name: 'Modern Minimal',
    description: 'Clean, architectural space with soft global illumination.',
    prompt: 'in a minimalist architectural space with soft neutral tones. Use global illumination, soft ambient occlusion shadows, clean geometric lines, and a high-end boutique aesthetic.',
    icon: '🛍️'
  },
  {
    id: MarketplaceType.ETSY,
    name: 'Artisanal Warmth',
    description: 'Textured, handcrafted environments with macro detail.',
    prompt: 'on a rich, textured artisanal surface like reclaimed oak or raw linen. Use warm incandescent lighting, shallow depth of field, macro photography details, and a cozy, handcrafted atmosphere.',
    icon: '🧶'
  },
  {
    id: MarketplaceType.EBAY,
    name: 'Commercial Grade',
    description: 'Clear, high-contrast professional inventory lighting.',
    prompt: 'on a clean, professional gradient background. High-contrast commercial lighting, extremely clear product edges, balanced exposure, and 100% color accuracy.',
    icon: '🏷️'
  }
];

export const VARIANT_PROMPTS = [
  "on a luxury black obsidian slab with dramatic rim lighting and sharp reflections",
  "in a lush Mediterranean garden with dappled sunlight and realistic leaf shadows",
  "on a floating marble pedestal in a sun-lit brutalist concrete gallery",
  "in a vibrant Tokyo-inspired neon street at night with wet asphalt reflections",
  "resting on soft, cream-colored silk drapes with cinematic warm-to-cool color grading",
  "in a clean, high-tech laboratory setting with clinical blue-tinted rim lighting",
  "on a rustic driftwood log at a misty Pacific Northwest beach during blue hour",
  "in a bright, modern Scandinavian kitchen with high-end marble countertops",
  "on an antique velvet-lined jewelry tray in a grand historical library",
  "surrounded by floating geometric glass prisms and refracted rainbow light",
  "on a frosted glass shelf in a premium spa setting with soft steam and bokeh",
  "in a minimalist loft with giant floor-to-ceiling windows and hard sunlight",
  "on a dark, polished basalt rock surface with high-contrast spotlighting",
  "in a field of wild sunflowers during the golden hour sunset",
  "on a professional white acrylic riser with soft mirror-like floor reflections",
  "in an underwater luxury pool setting with realistic light ripples and caustics",
  "on a copper-topped bar in a moody, high-end speakeasy lounge",
  "surrounded by fresh, dew-covered morning moss and soft forest lighting",
  "in a pop-art studio with bold 2-tone saturated color blocking and hard shadows",
  "on an infinite white desert salt flat with a perfectly clear blue horizon"
];
