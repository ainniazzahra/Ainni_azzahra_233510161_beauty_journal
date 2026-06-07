export type ProductCategory =
  | "Cleanser"
  | "Toner"
  | "Serum"
  | "Moisturizer"
  | "Sunscreen"
  | "Treatment"
  | "Eye Cream"
  | "Mask"
  | "Exfoliator"
  | "Other";

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Cleanser",
  "Toner",
  "Serum",
  "Moisturizer",
  "Sunscreen",
  "Treatment",
  "Eye Cream",
  "Mask",
  "Exfoliator",
  "Other",
];

export type SessionType = "MORNING" | "EVENING";
export type RatingType = "GOOD" | "FAIR" | "POOR";

export interface SkincareProduct {
  id: string;
  userId: string;
  productName: string;
  brand: string;
  category: string;
  ingredients: string | null;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SkincareLog {
  id: string;
  userId: string;
  productId: string;
  session: SessionType;
  usageDate: Date;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  product?: SkincareProduct;
}

export interface SkinCondition {
  id: string;
  userId: string;
  conditionDate: Date;
  overallRating: RatingType;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardStats {
  totalProducts: number;
  totalLogs: number;
  totalConditions: number;
  recentLogs: SkincareLog[];
  recentConditions: SkinCondition[];
}
