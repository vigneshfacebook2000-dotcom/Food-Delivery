/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Search,
  ShoppingBag,
  MapPin,
  Star,
  Trash2,
  Clock,
  Plus,
  Minus,
  Sparkles,
  Play,
  Pause,
  SkipForward,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Receipt,
  X,
  Smartphone,
  ChevronRight,
  Info
} from 'lucide-react';
import { restaurants, USER_HOME_COORDS } from './data';
import { Restaurant, MenuItem, CartItem, Order, OrderStatus, ChatMessage } from './types';
import MapContainer from './components/MapContainer';
import RecommendationBox from './components/RecommendationBox';
import DriverChat from './components/DriverChat';
import RestaurantCard from './components/RestaurantCard';
import MenuSection from './components/MenuSection';

export default function App() {
  // Navigation / Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
  
  // Restaurant Selection state
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant>(restaurants[0]);
  
  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [deliveryAddress, setDeliveryAddress] = useState('455 Broadway St, Apt 4B, New York');
  
  // Active Order state
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [simProgress, setSimProgress] = useState(0); // 0 to 100 representing order movement
  const [simTimeActive, setSimTimeActive] = useState(true);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isDriverTyping, setIsDriverTyping] = useState(false);

  // Computed Values
  const cuisinesList = Array.from(new Set(restaurants.map((r) => r.cuisine)));

  const filteredRestaurants = restaurants.filter((r) => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.cuisine.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCuisine = selectedCuisine ? r.cuisine === selectedCuisine : true;
    return matchesSearch && matchesCuisine;
  });

  const cartSubtotal = cart.reduce((acc, item) => acc + item.menuItem.price * item.quantity, 0);
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Cart operations
  const handleAddItem = (item: MenuItem, rest: Restaurant = selectedRestaurant) => {
    // If user adds item from another restaurant, prompt or switch menu contexts
    if (cart.length > 0 && cart[0].menuItem.id.split('-')[0] !== item.id.split('-')[0]) {
      if (confirm(`You have items from another restaurant in your cart. Starting a new order with ${rest.name}?`)) {
        setCart([{ id: `cart-${Date.now()}`, menuItem: item, quantity: 1 }]);
        setSelectedRestaurant(rest);
      }
      return;
    }

    setCart((prev) => {
      const idx = prev.findIndex((i) => i.menuItem.id === item.id);
      if (idx > -1) {
        const next = [...prev];
        next[idx].quantity += 1;
        return next;
      }
      return [...prev, { id: `cart-${Date.now()}`, menuItem: item, quantity: 1 }];
    });
  };

  const handleRemoveItem = (itemId: string) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.menuItem.id === itemId);
      if (idx === -1) return prev;
      const next = [...prev];
      if (next[idx].quantity > 1) {
        next[idx].quantity -= 1;
        return next;
      }
      // Remove completely
      return next.filter((i) => i.menuItem.id !== itemId);
    });
  };

  const getQuantityInCart = (itemId: string) => {
    const found = cart.find((i) => i.menuItem.id === itemId);
    return found ? found.quantity : 0;
  };

  // Checkout process
  const handleCheckout = () => {
    if (cart.length === 0) return;

    // Set Up order details
    const driver = {
      name: 'Marcus Ramirez',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      vehicle: 'Eco Electric E-Bike (BIKE-2026)',
      rating: 4.9,
      phone: '+1 (555) 918-0283',
      coords: { ...selectedRestaurant.coords }
    };

    const newOrder: Order = {
      id: `order-BITE-${Math.floor(1000 + Math.random() * 9000)}`,
      restaurant: selectedRestaurant,
      items: [...cart],
      subtotal: cartSubtotal,
      deliveryFee: selectedRestaurant.deliveryFee,
      taxes: Math.round(cartSubtotal * 0.0825 * 100) / 100, // 8.25% standard tax
      total: Math.round((cartSubtotal + selectedRestaurant.deliveryFee + (cartSubtotal * 0.0825)) * 100) / 100,
      status: 'PLACED',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      deliveryAddress: deliveryAddress || '455 Broadway St, Apt 4B, New York',
      driver
    };

    // Reset layout
    setCart([]);
    setSimProgress(0);
    setActiveOrder(newOrder);
    setSimTimeActive(true);

    // Initial driver context chat log
    setChatMessages([
      {
        id: 'sys-init',
        sender: 'system',
        text: 'Order placed successfully! Finding closest courier...',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      {
        id: 'driver-init',
        sender: 'driver',
        text: `Hey! I am Marcus, your delivery rider. I just received notification of your order from ${selectedRestaurant.name}. headed over to pick up your standard meal now! 🚲`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Delivery simulation timeline engine (automatic)
  useEffect(() => {
    if (!activeOrder || !simTimeActive) return;

    const interval = setInterval(() => {
      // Step-by-step state simulation triggers
      if (activeOrder.status === 'PLACED') {
        setActiveOrder((prev) => {
          if (!prev) return null;
          appendMessage(`sys-${Date.now()}`, 'system', 'Restaurant has accepted and checked your order!');
          appendMessage(`driver-${Date.now()}`, 'driver', `I am outside ${prev.restaurant.name}. The hostess says they are bagging your warm food now! 🍟`);
          return { ...prev, status: 'PREPARING' };
        });
      } else if (activeOrder.status === 'PREPARING') {
        setActiveOrder((prev) => {
          if (!prev) return null;
          appendMessage(`sys-${Date.now()}`, 'system', 'Meal has been picked up by Marcus!');
          appendMessage(`driver-${Date.now()}`, 'driver', `All standard packaging tied down inside my insulated pack box! Pedaling your way. See you soon! 🚴💨`);
          return { ...prev, status: 'OUT_FOR_DELIVERY' };
        });
      } else if (activeOrder.status === 'OUT_FOR_DELIVERY') {
        setSimProgress((prev) => {
          if (prev >= 100) {
            setActiveOrder((prevOrder) => {
              if (!prevOrder) return null;
              appendMessage(`sys-${Date.now()}`, 'system', 'Rider is entering your street!');
              appendMessage(`driver-${Date.now()}`, 'driver', `I am on your street! Looking around for the standard entry gate now. 🗺️`);
              return { ...prevOrder, status: 'NEARBY' };
            });
            return 100;
          }
          return prev + 15; // Increments maps progression
        });
      } else if (activeOrder.status === 'NEARBY') {
        setActiveOrder((prev) => {
          if (!prev) return null;
          appendMessage(`sys-${Date.now()}`, 'system', 'Package successfully dropped!');
          appendMessage(`driver-${Date.now()}`, 'driver', `Safe drop completed at your specified delivery address! Left it sweet and hot. Enjoy! 📦✨`);
          return { ...prev, status: 'ARRIVED' };
        });
        setSimTimeActive(false);
      }
    }, 7000); // 7 seconds intervals for demo feel

    return () => clearInterval(interval);
  }, [activeOrder, simTimeActive]);

  const appendMessage = (id: string, sender: 'user' | 'driver' | 'system', text: string) => {
    setChatMessages((prev) => [
      ...prev,
      {
        id,
        sender,
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Manual cheats/Warps for easy testing
  const warpSimulationState = (targetStatus: OrderStatus) => {
    if (!activeOrder) return;
    
    let progressVal = 0;
    if (targetStatus === 'PLACED') {
      progressVal = 0;
      appendMessage(`cheat-${Date.now()}`, 'system', 'Order reset to Placed.');
    } else if (targetStatus === 'PREPARING') {
      progressVal = 0;
      appendMessage(`cheat-${Date.now()}`, 'system', 'Simulator bypassed into Kitchen Prep.');
    } else if (targetStatus === 'OUT_FOR_DELIVERY') {
      progressVal = 40;
      appendMessage(`cheat-${Date.now()}`, 'system', 'Rider dispatched on route.');
    } else if (targetStatus === 'NEARBY') {
      progressVal = 100;
      appendMessage(`cheat-${Date.now()}`, 'system', 'Rider warped down the street block.');
    } else if (targetStatus === 'ARRIVED') {
      progressVal = 100;
      appendMessage(`cheat-${Date.now()}`, 'system', 'Package delivered instantly.');
      setSimTimeActive(false);
    }

    setSimProgress(progressVal);
    setActiveOrder({ ...activeOrder, status: targetStatus });
  };

  const handleCancelOrder = () => {
    setActiveOrder(null);
    setSimProgress(0);
  };

  return (
    <div id="app-root-wrapper" className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
      {/* Visual Navigation Header */}
      <header className="sticky top-0 z-35 bg-white border-b border-slate-200 px-4 sm:px-8 py-5 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="text-2xl font-black tracking-tighter text-orange-600">BITE SPEED.</div>
            <div className="hidden sm:flex flex-col">
              <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Deliver to</span>
              <div className="flex items-center gap-1 font-semibold text-xs text-slate-755">
                <MapPin className="w-3.5 h-3.5 text-orange-600" />
                <span className="truncate max-w-44">{deliveryAddress}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {activeOrder && (
              <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 text-[10px] uppercase tracking-wider font-extrabold px-3 py-1 rounded-full flex items-center gap-1.5 animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Active Order
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Body Grid */}
      <main className="max-w-7xl mx-auto p-4 sm:p-6">
        
        {/* VIEW 1: DISPATCH / TRACKING COMPLETED HUB */}
        {activeOrder ? (
          <div id="tracking-view-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Tracking Summary / Milestones */}
            <div className="lg:col-span-4 space-y-5">
              
              {/* Headline */}
              <div className="bg-white border border-slate-200 p-6 rounded-[32px] shadow-xs relative">
                <button
                  id="cancel-tracker-btn"
                  onClick={handleCancelOrder}
                  className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                
                <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold block">
                  Active Order
                </span>
                <h2 className="text-xl font-bold text-slate-900 mt-1 font-sans">
                  {activeOrder.id}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ordering from <strong className="text-slate-900 font-semibold">{activeOrder.restaurant.name}</strong>
                </p>

                {/* Sub-bar delivery time metrics */}
                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100">
                  <div className="bg-orange-50/50 p-3 rounded-2xl border border-orange-100">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Est. Delivery</span>
                    <p className="text-sm font-extrabold text-orange-600 mt-0.5 font-sans">
                      {activeOrder.status === 'ARRIVED' ? 'Delivered!' : activeOrder.status === 'NEARBY' ? '1-2 mins' : '15-20 mins'}
                    </p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Method</span>
                    <p className="text-sm font-extrabold text-slate-700 mt-0.5 font-sans">
                      E-Scooter Drop
                    </p>
                  </div>
                </div>
              </div>

              {/* Progress Steppers */}
              <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-xs space-y-4">
                <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-400">
                  Milestone Status
                </h3>

                <div className="relative pl-6 space-y-5">
                  {/* Visual timeline line */}
                  <div className="absolute left-2.5 top-2.5 bottom-2.5 w-0.5 bg-slate-100" />

                  {/* STEP 1: Placed */}
                  <div className="relative">
                    <div className={`absolute -left-[20px] w-3 h-3 rounded-full border border-white ${
                      ['PLACED', 'PREPARING', 'OUT_FOR_DELIVERY', 'NEARBY', 'ARRIVED'].includes(activeOrder.status)
                        ? 'bg-orange-500 ring-4 ring-orange-100' : 'bg-slate-200'
                    }`} />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800">Order Placed & Confirmed</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Receipt logged at {activeOrder.createdAt}</p>
                    </div>
                  </div>

                  {/* STEP 2: Preparing */}
                  <div className="relative">
                    <div className={`absolute -left-[20px] w-3 h-3 rounded-full border border-white ${
                      ['PREPARING', 'OUT_FOR_DELIVERY', 'NEARBY', 'ARRIVED'].includes(activeOrder.status)
                        ? 'bg-orange-500 ring-4 ring-orange-100' : 'bg-slate-200'
                    }`} />
                    <div>
                      <p className="text-xs font-bold text-slate-800">Chef Preparing Meal</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Cooking authentic cuisine fresh</p>
                    </div>
                  </div>

                  {/* STEP 3: Out for Delivery */}
                  <div className="relative">
                    <div className={`absolute -left-[20px] w-3 h-3 rounded-full border border-white ${
                      ['OUT_FOR_DELIVERY', 'NEARBY', 'ARRIVED'].includes(activeOrder.status)
                        ? 'bg-orange-500 ring-4 ring-orange-100' : 'bg-slate-200'
                    }`} />
                    <div>
                      <p className="text-xs font-bold text-slate-800">Rider Out For Delivery</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Marcus is pedaling safely. GPS active {simProgress}%</p>
                    </div>
                  </div>

                  {/* STEP 4: Arrived */}
                  <div className="relative">
                    <div className={`absolute -left-[20px] w-3 h-3 rounded-full border border-white ${
                      activeOrder.status === 'ARRIVED'
                        ? 'bg-emerald-500 ring-4 ring-emerald-100' : 'bg-slate-200'
                    }`} />
                    <div>
                      <p className="text-xs font-bold text-slate-800">Delivered Dropped Off</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">No-contact door-step drop complete</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Time Warp Interactive Panel */}
              <div className="bg-slate-100 border border-slate-200 p-5 rounded-[24px]">
                <div className="flex gap-2 items-center mb-1">
                  <Play className="w-4 h-4 text-orange-600 fill-current" />
                  <h4 className="text-xs font-bold font-sans text-slate-800">Warp Dispatch Engine</h4>
                </div>
                <p className="text-[10px] text-slate-500 leading-tight">
                  Speed up standard intervals to audit separate milestones instantly:
                </p>

                <div className="grid grid-cols-3 gap-2 mt-3">
                  <button
                    onClick={() => warpSimulationState('PREPARING')}
                    className="text-[10px] bg-white hover:bg-slate-55 border border-slate-200 py-1.5 rounded-xl text-slate-700 font-medium shadow-2xs transition-colors cursor-pointer"
                  >
                    1. Kitchen Prep
                  </button>
                  <button
                    onClick={() => warpSimulationState('OUT_FOR_DELIVERY')}
                    className="text-[10px] bg-white hover:bg-slate-55 border border-slate-200 py-1.5 rounded-xl text-slate-700 font-medium shadow-2xs transition-colors cursor-pointer"
                  >
                    2. Dispatch
                  </button>
                  <button
                    onClick={() => warpSimulationState('ARRIVED')}
                    className="text-[10px] bg-white hover:bg-slate-55 border border-slate-200 py-1.5 rounded-xl text-slate-700 font-medium shadow-2xs transition-colors cursor-pointer"
                  >
                    3. Deliver All
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 mt-3 pt-3 border-t border-slate-200/50 text-[10px] text-slate-500">
                  <span>Auto-simulation: <strong className="text-slate-700">{simTimeActive ? 'RUNNING (7s)' : 'PAUSED'}</strong></span>
                  <button
                    onClick={() => setSimTimeActive(!simTimeActive)}
                    className="underline hover:text-slate-800 font-bold uppercase tracking-wider text-[9px] cursor-pointer"
                  >
                    {simTimeActive ? 'Pause' : 'Resume'}
                  </button>
                </div>
              </div>

            </div>

            {/* Visual Screen: Map container */}
            <div className="lg:col-span-4 space-y-4">
              <MapContainer
                restaurant={activeOrder.restaurant}
                status={activeOrder.status}
                simProgress={simProgress}
              />

              {/* Order Receipt summary panel */}
              <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-2xs">
                <div className="flex items-center gap-1.5 font-sans font-bold text-xs text-gray-700 border-b border-gray-50 pb-2.5 mb-2.5">
                  <Receipt className="w-3.5 h-3.5" />
                  <span>Itemized Receipt Summary</span>
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto scrollbar-thin">
                  {activeOrder.items.map((it) => (
                    <div key={it.id} className="flex justify-between text-xs text-gray-600">
                      <span>{it.quantity}x {it.menuItem.name}</span>
                      <span className="font-mono">${(it.menuItem.price * it.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-50 pt-2.5 mt-2.5 flex justify-between font-mono text-xs font-bold text-gray-800">
                  <span>TOTAL PAID</span>
                  <span>${activeOrder.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Right Panel: Driver Conversation Chat */}
            <div className="lg:col-span-4">
              <DriverChat
                order={activeOrder}
                messages={chatMessages}
                onAddMessage={(msg) => setChatMessages(prev => [...prev, msg])}
                onSetTyping={setIsDriverTyping}
                isTyping={isDriverTyping}
              />
            </div>

          </div>
        ) : (
          
          /* VIEW 2: FEED CATALOG & ORDER PLACEMENT FLOW */
          <div id="catalog-view-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Filter Side Feed & AI matching */}
            <div className="lg:col-span-4 space-y-5 flex flex-col">
              
              {/* Cuisine & Search Filter Base */}
              <div className="bg-white border border-slate-200 rounded-[32px] p-5 shadow-xs space-y-4">
                <h3 className="font-sans font-extrabold text-sm text-slate-900 tracking-tight">
                  Partner Kitchens
                </h3>

                {/* Search Text input */}
                <div className="relative">
                  <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                    <Search className="w-5 h-5" />
                  </span>
                  <input
                    id="partners-search-bar"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search dishes, burgers, sushi..."
                    className="w-full bg-slate-100 border-none rounded-2xl pl-12 pr-4 py-3 text-xs focus:ring-2 focus:ring-orange-500/20 outline-hidden transition-all text-slate-800 placeholder-slate-400"
                  />
                </div>

                {/* Cuisine Badged Scroll */}
                <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
                  <button
                    onClick={() => setSelectedCuisine(null)}
                    className={`shrink-0 text-xs font-semibold px-4 py-2 rounded-full transition-all cursor-pointer ${
                      selectedCuisine === null
                        ? 'bg-orange-600 text-white shadow-md shadow-orange-100'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    }`}
                  >
                    All Cuisines
                  </button>
                  {cuisinesList.map((cuisine) => (
                    <button
                      key={cuisine}
                      onClick={() => setSelectedCuisine(cuisine)}
                      className={`shrink-0 text-xs font-semibold px-4 py-2 rounded-full transition-all cursor-pointer ${
                        selectedCuisine === cuisine
                          ? 'bg-orange-600 text-white shadow-md shadow-orange-100'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      {cuisine}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI matching Assistant */}
              <RecommendationBox
                onAddItem={(item, rest) => {
                  setSelectedRestaurant(rest);
                  handleAddItem(item, rest);
                }}
                currentCartNames={cart.map(c => c.menuItem.name)}
              />

              {/* Partners Feed */}
              <div className="space-y-3">
                <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-gray-400">
                  Partner Kitchens ({filteredRestaurants.length})
                </h3>

                <div className="space-y-2.5">
                  {filteredRestaurants.length === 0 ? (
                    <div className="bg-white border border-gray-150 p-6 text-center rounded-2xl text-gray-400 text-xs text-normal leading-relaxed">
                      No matching restaurant kitchens discovered matching your search term.
                    </div>
                  ) : (
                    filteredRestaurants.map((r) => (
                      <RestaurantCard
                        key={r.id}
                        restaurant={r}
                        isSelected={selectedRestaurant.id === r.id}
                        onSelect={() => setSelectedRestaurant(r)}
                      />
                    ))
                  )}
                </div>
              </div>

            </div>

            {/* Central Column: Menu Options Selector for the Active Restaurant */}
            <div className="lg:col-span-5 space-y-4">
              
              {/* Selected Restaurant Jumbotron banner */}
              <div className="bg-white border border-slate-200 rounded-[32px] overflow-hidden shadow-2xs">
                <div className="h-44 relative bg-slate-200">
                  <img
                    src={selectedRestaurant.coverImage}
                    alt={selectedRestaurant.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                  {/* Header info overlays */}
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <span className="bg-orange-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                      {selectedRestaurant.cuisine}
                    </span>
                    <h2 className="text-2xl font-black tracking-tight font-sans mt-2.5 leading-tight text-white drop-shadow-md">
                      {selectedRestaurant.name}
                    </h2>
                    <div className="flex items-center gap-3 text-xs text-slate-200 mt-1.5 font-medium font-sans">
                      <div className="flex items-center gap-1 text-orange-400">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="font-extrabold text-white">{selectedRestaurant.rating.toFixed(1)}</span>
                        <span className="text-slate-300">({selectedRestaurant.reviewsCount} reviews)</span>
                      </div>
                      <span className="opacity-50">•</span>
                      <span>{selectedRestaurant.distance} miles away</span>
                    </div>
                  </div>
                </div>

                {/* Location context mini text */}
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center gap-2.5 text-xs text-slate-500">
                  <HelpCircle className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Interactive tracking coordinates: restaurant is pinned at grid <strong className="text-slate-700">({selectedRestaurant.coords.x}, {selectedRestaurant.coords.y})</strong> on map.</span>
                </div>
              </div>

              {/* Menu Categories list renderer */}
              <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-2xs">
                <MenuSection
                  restaurant={selectedRestaurant}
                  onAddItem={(item) => handleAddItem(item, selectedRestaurant)}
                  getItemQuantity={getQuantityInCart}
                />
              </div>

            </div>

            {/* Right Column: Dynamic Order Basket & Address Details Form */}
            <div className="lg:col-span-3 space-y-4">
              
              {/* Basket Summary Card */}
              <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-xs flex flex-col h-fit sticky top-24">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-orange-600" />
                    <h3 className="font-sans font-bold text-sm text-slate-900">
                      Your Basket
                    </h3>
                  </div>
                  <span className="bg-slate-100 text-slate-700 font-sans text-xs font-bold px-3 py-1 rounded-full">
                    {cartItemCount} items
                  </span>
                </div>

                {/* Cart list details */}
                {cart.length === 0 ? (
                  <div className="py-12 text-center flex flex-col items-center justify-center gap-3">
                    <ShoppingBag className="w-10 h-10 text-slate-200 stroke-[1.5]" />
                    <p className="text-xs font-semibold text-slate-500">Your basket is empty.</p>
                    <p className="text-[11px] text-slate-400 max-w-44 leading-normal select-none">
                      Browse partner menus or tell the AI Chef what you are craving to begin!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    
                    {/* Items feed */}
                    <div className="space-y-3 max-h-56 overflow-y-auto pr-1 scrollbar-thin">
                      {cart.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start justify-between gap-2 text-xs border-b border-slate-100 pb-3"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">
                              {item.menuItem.name}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono">
                              ${item.menuItem.price.toFixed(2)} each
                            </p>
                          </div>

                          {/* Incrementor counters */}
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              id={`cart-minus-${item.menuItem.id}`}
                              onClick={() => handleRemoveItem(item.menuItem.id)}
                              className="bg-slate-100 hover:bg-slate-200 p-1.5 rounded-lg transition-colors text-slate-650 focus:outline-hidden"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-sans text-xs font-bold text-slate-800 w-4 text-center">
                              {item.quantity}
                            </span>
                            <button
                              id={`cart-plus-${item.menuItem.id}`}
                              onClick={() => handleAddItem(item.menuItem.id)}
                              className="bg-slate-100 hover:bg-slate-200 p-1.5 rounded-lg transition-colors text-slate-650 focus:outline-hidden"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Delivery Form parameters */}
                    <div className="space-y-2 pt-1.5 border-t border-slate-100">
                      <label htmlFor="delivery-address-input" className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        Drop-Off Address
                      </label>
                      <div className="relative">
                        <MapPin className="absolute top-3 left-3 w-4 h-4 text-slate-455" />
                        <input
                          id="delivery-address-input"
                          type="text"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="Drop off location..."
                          className="w-full bg-slate-100 border-none rounded-2xl pl-9 pr-3 py-2.5 text-xs focus:ring-2 focus:ring-orange-550/15 focus:outline-hidden text-slate-800"
                        />
                      </div>
                    </div>

                    {/* Cost ledger calculation */}
                    <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
                      <div className="flex justify-between text-slate-500">
                        <span>Subtotal</span>
                        <span className="font-mono text-slate-700">${cartSubtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Courier Fee</span>
                        <span className="font-mono text-slate-700">${selectedRestaurant.deliveryFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-550">
                        <span>Est. Tax (8.25%)</span>
                        <span className="font-mono text-slate-700">${(cartSubtotal * 0.0825).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-slate-900 pt-2.5 border-t border-slate-100 text-sm">
                        <span>Grand Total</span>
                        <span className="font-mono text-orange-600">
                          ${(cartSubtotal + selectedRestaurant.deliveryFee + (cartSubtotal * 0.0825)).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Order buttons */}
                    <button
                      id="checkout-trigger-btn"
                      onClick={handleCheckout}
                      className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3.5 px-4 rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-orange-100 hover:shadow-orange-200/55 transition-all tracking-wide transform hover:scale-[1.01] cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Place Tracking Order</span>
                    </button>
                    
                    <p className="text-[10px] text-slate-400 text-center select-none leading-relaxed">
                      Charges are purely simulated for prototyping. Placing an order activates real-time map tracking coordinates.
                    </p>

                  </div>
                )}
              </div>

            </div>

          </div>
        )}

      </main>
    </div>
  );
}
