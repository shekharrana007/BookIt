export type Experience = {
  id: number;
  title: string;
  location: string;
  coverImageUrl: string;
  basePrice: number;
  rating: number;
  shortDescription: string;
  longDescription?: string;
};

export type Slot = {
  id: number;
  experienceId: number;
  date: string;
  capacity: number;
  bookedCount: number;
};

export type PromoValidation = {
  valid: boolean;
  type?: 'PERCENT' | 'FLAT';
  value?: number;
};
