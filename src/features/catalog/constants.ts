export const CATEGORY_IDS = ['all', 'bags', 'acc', 'yours', 'tags', 'archive'] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export const PRODUCT_CATEGORY_IDS = ['bags', 'acc', 'yours', 'tags', 'archive'] as const;
export type ProductCategoryId = (typeof PRODUCT_CATEGORY_IDS)[number];

export const SIZE_IDS = ['18L', '20L', '22L', '30L'] as const;
export type SizeId = (typeof SIZE_IDS)[number];

export const PRODUCT_STATUS = ['available', 'waitlist', 'soldOut', 'upcoming', 'klubOnly'] as const;
export type ProductStatus = (typeof PRODUCT_STATUS)[number];

export const BADGE_TONES = ['ink', 'mitti', 'haldi', 'paper', 'line'] as const;
export type BadgeTone = (typeof BADGE_TONES)[number];

export const CARD_GROUNDS = ['chalk', 'sand', 'haldi'] as const;
export type CardGround = (typeof CARD_GROUNDS)[number];

export const BADGE_TONE_CLASS: Record<BadgeTone, string> = {
  ink: 'bg-ink text-paper',
  mitti: 'bg-mitti text-paper',
  haldi: 'bg-haldi text-ink',
  paper: 'bg-paper text-ink',
  line: 'bg-line text-ink',
};

export const CARD_GROUND_CLASS: Record<CardGround, string> = {
  chalk: 'bg-chalk',
  sand: 'bg-sand',
  haldi: 'bg-haldi',
};

export const STATUS_ACTION: Record<ProductStatus, string> = {
  available: 'Add to bag',
  waitlist: 'Join the waitlist',
  soldOut: 'Notify me of a re-run',
  upcoming: 'Vote on its colour',
  klubOnly: 'See chapters',
};

/** In place of an action on things that have no page or list of their own yet. */
export const NOT_ON_SALE = 'Not on sale yet';

export interface CategoryConfig {
  id: CategoryId;
  label: string;
  title: string;
}

export const CATEGORIES: Record<CategoryId, CategoryConfig> = {
  all: { id: 'all', label: 'All', title: 'Shop' },
  bags: { id: 'bags', label: 'Bags', title: 'Bags' },
  acc: { id: 'acc', label: 'Accessories', title: 'Accessories' },
  yours: { id: 'yours', label: 'Make it yours', title: 'Make it yours' },
  tags: { id: 'tags', label: 'Tags', title: 'Tags' },
  archive: { id: 'archive', label: 'Drop archive', title: 'Archive' },
};

export const SHOP_PARAM = {
  CATEGORY: 'cat',
  COLOUR: 'colour',
  SIZE: 'size',
  CITY: 'city',
  HIDE_SOLD_OUT: 'instock',
} as const;
