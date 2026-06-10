/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Review {
  id: string;
  productId: string;
  userName: string;
  rating: number; // 1 to 5
  comment: string;
  date: string;
  verifiedPurchase: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  description: string;
  ingredients: string[];
  imageEmoji: string;
  imageUrl?: string; // Support uploaded Base64 image
  videoUrl?: string; // Support uploaded or hosted video reel
  rating: number;
  reviewsCount: number;
  reviews?: Review[];
}

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Completed' | 'Delivered' | 'Cancelled';
  customerName: string;
  email: string;
  phone: string;
  address: string;
  nearbyPlace?: string;
  postalCode?: string;
  city?: string; // Target city
  items: OrderItem[];
  totalAmount: number;
  deliveryCharges?: number;
  autoEmailContent?: string;
}

export interface Billboard {
  id: string;
  title: string;
  subtitle: string;
  discountBadge?: string;
  imageUrl?: string; // support base64 uploading/pasting
  couponCode?: string;
  isActive: boolean;
}

export interface User {
  id: string;
  username: string;
  password?: string;
  type: 'admin' | 'staff' | 'glowing_user';
}

export interface Ingredient {
  id: string;
  name: string;
  icon: string;
  shortDesc: string;
  advantages: string[];
}

export interface BeforeAfterTransformation {
  id: string;
  beforeImage: string; // base64 data URL
  afterImage: string;  // base64 data URL
  notes: string;
  userName: string;
  date: string;
}

export interface SitemapLink {
  label: string;
  url: string;
}

export interface SitemapCategory {
  id?: string;
  title: string;
  links: SitemapLink[];
}
