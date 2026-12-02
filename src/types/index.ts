import type { Database } from './database';

export type Tables<T extends keyof Database['public']['tables']> = Database['public']['tables'][T]['Row'];
export type InsertTables<T extends keyof Database['public']['tables']> = Database['public']['tables'][T]['Insert'];

export type Collection = Tables<'collections'>;
export type Product = Tables<'products'>;
export type ProductImage = Tables<'product_images'>;
export type Fabric = Tables<'fabrics'>;
export type PortfolioItem = Tables<'portfolio_items'>;
export type Testimonial = Tables<'testimonials'>;
export type UserMeasurement = Tables<'user_measurements'>;
export type Appointment = Tables<'appointments'>;
export type Order = Tables<'orders'>;
export type OrderItem = Tables<'order_items'>;
export type CartItem = Tables<'cart_items'> & { product?: Product };
export type Favorite = Tables<'favorites'> & { product?: Product };

export type ProductWithCollection = Product & { collection?: Collection };

export interface CollectionWithProducts extends Collection {
  products: Product[];
}

export interface CartItemWithProduct extends CartItem {
  product: Product | null;
}

export interface User {
  id: string;
  email: string;
}

export interface NavigationItem {
  label: string;
  path: string;
  children?: NavigationItem[];
}

export interface FilterState {
  fabric?: string;
  color?: string;
  size?: string;
  priceRange?: [number, number];
  occasion?: string;
}

export interface MeasurementFormData {
  name: string;
  chest?: number;
  waist?: number;
  hips?: number;
  shoulder_width?: number;
  arm_length?: number;
  inseam?: number;
  neck?: number;
  bust?: number;
  back_width?: number;
  jacket_length?: number;
  trouser_waist?: number;
  thigh?: number;
  knee?: number;
  ankle?: number;
  notes?: string;
  is_default?: boolean;
}

export interface AppointmentFormData {
  appointment_type: string;
  scheduled_date: string;
  scheduled_time: string;
  name: string;
  email: string;
  phone?: string;
  notes?: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}

export type AppointmentType =
  | 'Consultation'
  | 'Measurement Session'
  | 'Wedding Consultation'
  | 'Custom Design Meeting';

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'tailoring'
  | 'ready'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled';

export interface TailoringStep {
  number: number;
  title: string;
  description: string;
  icon: 'consultation' | 'measure' | 'pattern' | 'fabric' | 'cutting' | 'sewing' | 'fitting' | 'inspection';
}

export interface SiteConfig {
  brandName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  hours: {
    weekdays: string;
    saturday: string;
    sunday: string;
  };
  social: {
    instagram: string;
    facebook: string;
    twitter: string;
    pinterest: string;
  };
}

export const siteConfig: SiteConfig = {
  brandName: 'FRIPET Fashion',
  tagline: 'Tailored to Fit. Crafted to Impress.',
  address: '4 Orange Market Road\nAlong Keffi Road\nKaru LGA\nNasarawa State\nNigeria',
  phone: '+234 706 183 3725',
  email: 'Info@FRIPETFashion.com.ng',
  hours: {
    weekdays: '9:00 AM - 6:00 PM',
    saturday: '10:00 AM - 4:00 PM',
    sunday: 'Closed',
  },
  social: {
    instagram: 'https://instagram.com/fripetfashion',
    facebook: 'https://facebook.com/fripetfashion',
    twitter: 'https://twitter.com/fripetfashion',
    pinterest: 'https://pinterest.com/fripetfashion',
  },
};
