export type InstitutionType =
  | "university"
  | "polytechnic"
  | "college_of_education"
  | "college_of_health"
  | "technical"
  | "other";

export const INSTITUTION_TYPE_LABELS: Record<InstitutionType, string> = {
  university: "Universities",
  polytechnic: "Polytechnics",
  college_of_education: "Colleges of Education",
  college_of_health: "Colleges of Health",
  technical: "Technical Colleges",
  other: "Other Institutions",
};

export interface School {
  id: number;
  name: string;
  slug: string;
  institution_type: InstitutionType;
  city: string;
  state: string;
  latitude: string;
  longitude: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Seller {
  id: number;
  first_name: string;
  last_name: string;
  school: string | null;
  date_joined: string;
}

export interface ListingImage {
  id: number;
  image: string;
  position: number;
}

export interface ListingSummary {
  id: number;
  title: string;
  slug: string;
  price: string;
  condition: "new" | "like_new" | "good" | "fair";
  status: "active" | "sold" | "paused";
  category: string;
  school: string | null;
  location_name: string;
  cover_image: string | null;
  distance_km: number | null;
  created_at: string;
}

export interface StoreBadge {
  name: string;
  slug: string;
  tagline: string;
  logo: string | null;
  is_verified: boolean;
}

export interface Store {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  logo: string | null;
  banner: string | null;
  whatsapp: string;
  is_verified: boolean;
  school: string | null;
  active_listings: number;
  created_at: string;
}

export interface MyStore {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  logo: string | null;
  banner: string | null;
  whatsapp: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
}

export interface ListingDetail
  extends Omit<ListingSummary, "category" | "cover_image"> {
  description: string;
  category: Category;
  seller: Seller;
  seller_whatsapp: string | null;
  store: StoreBadge | null;
  latitude: string | null;
  longitude: string | null;
  images: ListingImage[];
  views_count: number;
  is_favorited: boolean;
  updated_at: string;
}

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  school: School | null;
  latitude: string | null;
  longitude: string | null;
  is_email_verified: boolean;
  is_phone_verified: boolean;
  date_joined: string;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export const CONDITION_LABELS: Record<ListingSummary["condition"], string> = {
  new: "New",
  like_new: "Like new",
  good: "Good",
  fair: "Fair",
};
