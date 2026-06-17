/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Restaurant } from './types';

export const USER_HOME_COORDS = { x: 50, y: 50 };

export const restaurants: Restaurant[] = [
  {
    id: 'rest-sushi',
    name: 'Sushi Zen',
    cuisine: 'Japanese',
    rating: 4.9,
    reviewsCount: 312,
    distance: 1.8,
    deliveryTime: '15-25 min',
    deliveryFee: 2.99,
    priceLevel: '$$',
    coverImage: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=400',
    tags: ['Sushi', 'Ramen', 'Healthy', 'Fresh'],
    coords: { x: 15, y: 20 },
    menu: [
      {
        id: 'sushi-1',
        name: 'Signature Spicy Tuna Roll',
        description: 'Fresh yellowfin tuna, house spicy mayo, organic cucumber, toasted sesame seeds, green onion.',
        price: 14.99,
        category: 'Signature Rolls',
        popular: true,
      },
      {
        id: 'sushi-2',
        name: 'Salmon & Caviar Nigiri Set',
        description: 'Five premium hand-pressed Atlantic salmon nigiri slices topped with standard orange tobiko and fresh wasabi.',
        price: 18.50,
        category: 'Nigiri & Sashimi',
        popular: false,
      },
      {
        id: 'sushi-3',
        name: 'Classic Pork Tonkotsu Ramen',
        description: 'Standard 16-hour pork bone broth, tender chashu pork, soft-boiled egg, narutomaki, nori, bamboo shoots, and wheat noodles.',
        price: 16.99,
        category: 'Hot Kitchen',
        popular: true,
      },
      {
        id: 'sushi-4',
        name: 'Avocado Cucumber Crisp Roll',
        description: 'Creamy Hass avocado, crunchy English cucumber, wrapped in seasoned sushi rice, coated in tempura crunchies.',
        price: 8.99,
        category: 'Signature Rolls',
        popular: false,
      },
      {
        id: 'sushi-5',
        name: 'Organic Uji Matcha Ice Cream',
        description: 'Premium organic green tea ice cream made from stone-ground ceremonial matcha leaves in Kyoto.',
        price: 5.50,
        category: 'Desserts',
        popular: false,
      }
    ]
  },
  {
    id: 'rest-burger',
    name: 'Burger Barn',
    cuisine: 'American',
    rating: 4.7,
    reviewsCount: 458,
    distance: 2.4,
    deliveryTime: '20-30 min',
    deliveryFee: 1.99,
    priceLevel: '$',
    coverImage: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=400',
    tags: ['Burgers', 'Fast Food', 'Comfort Food', 'Fries'],
    coords: { x: 80, y: 15 },
    menu: [
      {
        id: 'burger-1',
        name: 'Barn Double Smash Burger',
        description: 'Two dry-aged grass-fed beef patties, melted sharp cheddar, dill pickle rounds, sweet shaved onion, signature barn sauce, on toasted brioche.',
        price: 12.49,
        category: 'Premium Burgers',
        popular: true,
      },
      {
        id: 'burger-2',
        name: 'Crispy Parmesan Truffle Fries',
        description: 'Plump hand-cut Idaho potatoes, high-grade white truffle olive oil, grated Pecorino Romano, fresh parsley flakes.',
        price: 6.99,
        category: 'Barn Sides',
        popular: true,
      },
      {
        id: 'burger-3',
        name: 'Smoky BBQ Bacon Cowboy Burger',
        description: 'Thick single beef patty, melted cheddar, applewood smoked bacon strip, crispy battered onion rings, tangy BBQ drizzle, toasted sesame bun.',
        price: 13.99,
        category: 'Premium Burgers',
        popular: false,
      },
      {
        id: 'burger-4',
        name: 'Barnyard Green Goddess Salad',
        description: 'Crisp romaine heart ribbons, cucumbers, sliced avocado, toasted garlic pepitas, house creamy green goddess tarragon vinaigrette.',
        price: 10.99,
        category: 'Greens',
        popular: false,
      },
      {
        id: 'burger-5',
        name: 'Vanilla Bean & Caramel Craft Shake',
        description: 'Rich home-spun premium Madagascar vanilla bean custard shake topped with whipped cream and salty caramel drizzle.',
        price: 5.99,
        category: 'Desserts',
        popular: false,
      }
    ]
  },
  {
    id: 'rest-bistro',
    name: 'Le Bistro',
    cuisine: 'Italian & French',
    rating: 4.8,
    reviewsCount: 224,
    distance: 3.1,
    deliveryTime: '25-35 min',
    deliveryFee: 3.49,
    priceLevel: '$$$',
    coverImage: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&q=80&w=400',
    tags: ['Pasta', 'Fine Dining', 'Dessert', 'Vintages'],
    coords: { x: 15, y: 80 },
    menu: [
      {
        id: 'bistro-1',
        name: 'Heritage Margherita Pinsa',
        description: 'Double-fermented sourdough Roman flatbread shell, slow-simmered San Marzano tomato reduction, buffalo mozzarella rounds, garden fresh sweet basil, virgin oil.',
        price: 15.99,
        category: 'Artisanal Pinsa',
        popular: true,
      },
      {
        id: 'bistro-2',
        name: 'Rigatoni Alla Vodka Truffle',
        description: 'Ridged rigatoni pasta, creamy slow-cooked tomato vodka sauce, wild mushroom blend, shaved summer black truffles, aged parmesan.',
        price: 18.50,
        category: 'Fresh Pasta',
        popular: true,
      },
      {
        id: 'bistro-3',
        name: 'Creamy Burrata & Prosciutto',
        description: 'Whole wet burrata globe nested over aged Prosciutto di Parma, peppery wild baby arugula, juicy heirloom cherry tomatoes, syrupy aged balsamic drizzle.',
        price: 14.99,
        category: 'Starters',
        popular: false,
      },
      {
        id: 'bistro-4',
        name: 'Warm Basil Sourdough Focaccia',
        description: 'Sourdough focaccia baked every morning, infused with mountain rosemary springs, flaky sea salt, served with extra-virgin olive oil dip.',
        price: 5.99,
        category: 'Starters',
        popular: false,
      },
      {
        id: 'bistro-5',
        name: 'Velvety Classic Tiramisu Cups',
        description: 'Espresso-soaked custom sponge fingers layered in premium Italian whipped egg-yolk and mascarpone sweet custard, dusted in rich dutch cacao powder.',
        price: 8.99,
        category: 'Desserts',
        popular: false,
      }
    ]
  },
  {
    id: 'rest-taco',
    name: 'Taco Fiesta',
    cuisine: 'Mexican',
    rating: 4.6,
    reviewsCount: 184,
    distance: 1.2,
    deliveryTime: '10-20 min',
    deliveryFee: 1.49,
    priceLevel: '$',
    coverImage: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&q=80&w=400',
    tags: ['Tacos', 'Burritos', 'Spicy', 'Street Food'],
    coords: { x: 85, y: 85 },
    menu: [
      {
        id: 'taco-1',
        name: 'Standard Street Taco Trio',
        description: 'Three freshly pressed yellow corn griddle tortillas garnished with sweet white onions, crisp cilantro, and lime wedges. Choice of standard shredded beef or spiced carnitas.',
        price: 10.50,
        category: 'Tacos',
        popular: true,
      },
      {
        id: 'taco-2',
        name: 'Loaded Fajita Quesadilla',
        description: 'Toasted buttery flour tortilla stuffed with grilled bell pepper strips, dry roasted onion strips, melted Monterey jack cheese, accompanied by cooling sour cream dip and guacamole.',
        price: 12.50,
        category: 'Sides & Plates',
        popular: true,
      },
      {
        id: 'taco-3',
        name: 'Grande Chipotle Barbacoa Burrito',
        description: 'Extra large flour tortilla wrapped around cilantro lime rice, organic black beans, juicy slow-braised barbacoa beef, shredded cheese, and medium-spiced chipotle salsa.',
        price: 11.99,
        category: 'Burritos',
        popular: false,
      },
      {
        id: 'taco-4',
        name: 'Hand-Mashed Guacamole & Chips',
        description: 'Standard Haas avocados mashed daily with lime juice, sea salt, diced jalapenos, red onions, served alongside a heap of warm crispy corn tortilla chips.',
        price: 6.50,
        category: 'Sides & Plates',
        popular: false,
      },
      {
        id: 'taco-5',
        name: 'Churros with Warm Dip',
        description: 'Traditional deep-fried Mexican pastry dough sticks dusted in sweet cassia cinnamon-sugar mix, served with warm house dark chocolate dipping glaze.',
        price: 5.99,
        category: 'Desserts',
        popular: false,
      }
    ]
  },
  {
    id: 'rest-curry',
    name: 'Wild Curry',
    cuisine: 'Thai',
    rating: 4.8,
    reviewsCount: 195,
    distance: 2.7,
    deliveryTime: '20-30 min',
    deliveryFee: 2.49,
    priceLevel: '$$',
    coverImage: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&q=80&w=400',
    tags: ['Curry', 'Thai', 'Spicy', 'Noodles'],
    coords: { x: 75, y: 55 },
    menu: [
      {
        id: 'curry-1',
        name: 'Traditional Chicken Pad Thai',
        description: 'Savory stir-fried thin rice noodles, tender free-range chicken strips, scrambled egg, firm tofu, crunchy bean sprouts, sweet scallions, crushed peanuts in tamarind sauce.',
        price: 14.99,
        category: 'Signature Entrees',
        popular: true,
      },
      {
        id: 'curry-2',
        name: 'Creamy Coconut Panang Curry',
        description: 'Spiced aromatic red Panang curry paste simmered in rich coconut milk cream, garnished with double-sliced bell peppers, sweet peas, wild fresh Thai basil, served with Jasmine rice.',
        price: 15.50,
        category: 'Warm Curries',
        popular: true,
      },
      {
        id: 'curry-3',
        name: 'Crispy Vegetable Spring Rolls',
        description: 'Four delicate wheat paper rolls stuffed with shredded cabbage, crystal bean vermicelli threads, carrots, deep fried to golden crinkle, served with sweet chili dip.',
        price: 7.99,
        category: 'Starters',
        popular: false,
      },
      {
        id: 'curry-4',
        name: 'Sweet Mango Sticky Rice bowl',
        description: 'Delectable rows of honey-sweet ripe yellow mango slices placed on warm sweetened glutinous rice infused with thick salty-sweet coconut cream reduction.',
        price: 8.50,
        category: 'Desserts',
        popular: false,
      }
    ]
  }
];
