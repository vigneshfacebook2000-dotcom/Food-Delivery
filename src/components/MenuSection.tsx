/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Plus, Flame, Star, ShoppingBag } from 'lucide-react';
import { MenuItem, Restaurant } from '../types';

interface MenuSectionProps {
  restaurant: Restaurant;
  onAddItem: (item: MenuItem) => void;
  getItemQuantity: (itemId: string) => number;
}

export default function MenuSection({ restaurant, onAddItem, getItemQuantity }: MenuSectionProps) {
  // Group menu by category
  const categories = React.useMemo(() => {
    const groups: { [key: string]: MenuItem[] } = {};
    restaurant.menu.forEach((item) => {
      if (!groups[item.category]) {
        groups[item.category] = [];
      }
      groups[item.category].push(item);
    });
    return groups;
  }, [restaurant]);

  return (
    <div id="restaurant-menu-section" className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="font-sans font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
          Menu Specialties
        </h2>
        <p className="text-xs text-slate-550 mt-1">
          Authentic ingredients freshly prepared on order from {restaurant.name}&rsquo;s kitchens.
        </p>
      </div>

      {Object.entries(categories).map(([categoryName, items]) => {
        const menuItems = items as MenuItem[];
        return (
          <div key={categoryName} className="space-y-3">
            <h3 className="font-sans font-extrabold text-[11px] text-orange-600 uppercase tracking-widest">
              {categoryName}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {menuItems.map((item) => {
                const qty = getItemQuantity(item.id);
                return (
                  <div
                    id={`menu-item-${item.id}`}
                    key={item.id}
                    className="bg-white border border-slate-150 rounded-[20px] p-4 flex flex-col justify-between hover:border-orange-500/45 hover:shadow-md hover:shadow-slate-55/40 transition-all duration-300 group relative"
                  >
                    <div>
                    {/* Header line */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-sans font-extrabold text-xs sm:text-sm text-slate-905 group-hover:text-orange-600 transition-colors">
                          {item.name}
                        </span>
                        {item.popular && (
                          <span className="flex items-center gap-0.5 text-[9.5px] font-bold text-orange-600 font-sans uppercase tracking-wider mt-0.5">
                            <Flame className="w-3 h-3 fill-current animate-bounce" />
                            <span>Specialty Choice</span>
                          </span>
                        )}
                      </div>
                      
                      <span className="font-mono text-xs sm:text-sm font-bold text-slate-800 shrink-0">
                        ${item.price.toFixed(2)}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-[11px] sm:text-xs text-slate-500 font-normal leading-relaxed mt-2 pr-2">
                      {item.description}
                    </p>
                  </div>

                  {/* Add action */}
                  <div className="flex items-center justify-between gap-4 mt-4 pt-3.5 border-t border-slate-55">
                    <span className="text-[10px] text-slate-400 font-light italic">
                      Individual serving price
                    </span>

                    <button
                      id={`add-btn-${item.id}`}
                      onClick={() => onAddItem(item)}
                      className="bg-slate-100 hover:bg-orange-600 hover:text-white text-slate-800 rounded-xl px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 transition-all duration-300 focus:outline-hidden cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{qty > 0 ? `Add (${qty})` : 'Add to Order'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        );
      })}
    </div>
  );
}
