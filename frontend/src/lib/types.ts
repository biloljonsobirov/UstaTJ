export type User = {
  id: number;
  email: string;
  full_name: string;
  phone: string;
  city: string;
  role: "client" | "specialist" | "admin";
};

export type Review = {
  id: number;
  author_name: string;
  rating: number;
  text: string;
  created_at: string;
};

export type Specialist = {
  id: number;
  full_name: string;
  title: string;
  category: string;
  city: string;
  bio: string;
  price_from: number;
  rating: number;
  reviews_count: number;
  experience_years: number;
  photo_url: string;
  verified: boolean;
  reviews?: Review[];
};

export type Order = {
  id: number;
  specialist_id: number;
  service: string;
  city: string;
  message: string;
  status: string;
  created_at: string;
  specialist_name?: string | null;
  client_name?: string | null;
};
