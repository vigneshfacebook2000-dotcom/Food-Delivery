/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Star, Clock, MapPin, DollarSign } from 'lucide-react';
import { Restaurant } from '../types';

interface RestaurantCardProps {
  key?: string;
  restaurant: Restaurant;
  isSelected: boolean;
  onSelect: () => void;
}

export default function RestaurantCard({ restaurant, isSelected, onSelect }: RestaurantCardProps) {
  return (
    <button
      id={`restaurant-card-${restaurant.id}`}
      onClick={onSelect}
      className={`w-full text-left flex gap-4 p-4 rounded-[24px] border transition-all duration-300 hover:scale-[1.01] ${
        isSelected
          ? 'bg-orange-50/50 hover:bg-orange-50/70 border-orange-500/80 shadow-md shadow-orange-100/50'
          : 'bg-white hover:bg-slate-50 border-slate-200'
      }`}
    >
      {/* Cover Image */}
      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 shadow-2xs">
        <img
          src={restaurant.coverImage}
          alt={restaurant.name}
          className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-355"
        />
        <div className="absolute top-1.5 left-1.5 bg-slate-900/85 backdrop-blur-xs px-2 py-0.5 rounded-lg text-[9.5px] font-sans font-bold text-white leading-none">
          {restaurant.priceLevel}
        </div>
      </div>

      {/* Details info */}
      <div className="grow min-w-0 flex flex-col justify-between py-0.5">
        <div>
          <div className="flex items-center justify-between gap-1.5">
            <h4 className="font-sans font-extrabold text-xs sm:text-sm text-slate-900 truncate">
              {restaurant.name}
            </h4>
            <div className="flex items-center gap-0.5 shrink-0 text-orange-600 text-xs font-black font-sans">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>{restaurant.rating.toFixed(1)}</span>
            </div>
          </div>

          <p className="text-[11px] font-medium text-slate-500 mt-0.5 truncate">
            {restaurant.cuisine} • {restaurant.tags.slice(0, 2).join(', ')}
          </p>
        </div>

        {/* Badges footer */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-2 text-[10px] font-sans text-slate-500 font-semibold">
          <div className="flex items-center gap-0.5 text-slate-700 bg-slate-100 px-2 py-0.5 rounded-lg">
            <Clock className="w-3.5 h-3.5 opacity-70" />
            <span>{restaurant.deliveryTime}</span>
          </div>

          <div className="flex items-center gap-0.5 text-slate-700 bg-slate-100 px-2 py-0.5 rounded-lg">
            <MapPin className="w-3.5 h-3.5 opacity-70" />
            <span>{restaurant.distance} mi</span>
          </div>

          <div className="font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-lg">
            {restaurant.deliveryFee === 0 ? 'Free Delivery' : `$${restaurant.deliveryFee.toFixed(2)}`}
          </div>
        </div>
      </div>
    </button>
  );
}
