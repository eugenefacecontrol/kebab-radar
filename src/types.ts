export type KebabPlace = {
  id: string;
  name: string;
  city: string;
  district: string;
  address: string;
  priceFrom: number;
  openNow: boolean;
  open24h: boolean;
  vegan: boolean;
  delivery: boolean;
  homemadeMeat: boolean;
  spicyLevel: 1 | 2 | 3;
  lat: number;
  lng: number;
  image: string;
  tags: string[];
  score: {
    meat: number;
    sauce: number;
    size: number;
    priceQuality: number;
  };
  reviews: number;
  description: string;
};

export type Filters = {
  city: string;
  search: string;
  maxPrice: number;
  openNowOnly: boolean;
  open24hOnly: boolean;
  veganOnly: boolean;
  deliveryOnly: boolean;
  homemadeMeatOnly: boolean;
  sortBy: 'rating' | 'priceAsc' | 'priceDesc' | 'reviews';
};
