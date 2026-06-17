/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  popular: boolean;
  image?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  reviewsCount: number;
  distance: number; // in miles
  deliveryTime: string; // e.g. "15-25 min"
  deliveryFee: number;
  priceLevel: string; // e.g. "$", "$$", "$$$"
  coverImage: string;
  tags: string[];
  coords: { x: number; y: number }; // Simulated map coordinates (0-100)
  menu: MenuItem[];
}

export interface CartItem {
  id: string; // unique cart item ID
  menuItem: MenuItem;
  quantity: number;
  customization?: string;
}

export type OrderStatus = 'PLACED' | 'PREPARING' | 'OUT_FOR_DELIVERY' | 'NEARBY' | 'ARRIVED';

export interface Driver {
  name: string;
  avatar: string;
  vehicle: string;
  rating: number;
  phone: string;
  coords: { x: number; y: number };
}

export interface Order {
  id: string;
  restaurant: Restaurant;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  taxes: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  deliveryAddress: string;
  driver: Driver;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'driver' | 'system';
  text: string;
  timestamp: string;
}
