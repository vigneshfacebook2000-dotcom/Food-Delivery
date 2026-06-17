/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Loader2, ArrowRight, PlusCircle, CheckCircle } from 'lucide-react';
import { restaurants } from '../data';
import { MenuItem, Restaurant } from '../types';

interface RecommendationBoxProps {
  onAddItem: (item: MenuItem, restaurant: Restaurant) => void;
  currentCartNames: string[];
}

export default function RecommendationBox({ onAddItem, currentCartNames }: RecommendationBoxProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [recommendedDishes, setRecommendedDishes] = useState<{ item: MenuItem; restaurant: Restaurant }[]>([]);
  const [notifyAdd, setNotifyAdd] = useState<string | null>(null);

  const samplePrompts = [
    "Craving spicy noodles or curry!",
    "Comfort food with cheddar cheese",
    "Light healthy lunch & green tea"
  ];

  const handleQuery = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setResponse(null);
    setRecommendedDishes([]);

    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: searchQuery,
          activeCartNames: currentCartNames
        })
      });

      const data = await res.json();
      setResponse(data.recommendation);

      // Parse and match recommended items
      if (data.recommendedItems && Array.isArray(data.recommendedItems)) {
        const matched: { item: MenuItem; restaurant: Restaurant }[] = [];
        data.recommendedItems.forEach((id: string) => {
          // Look up item in all restaurants
          for (const rest of restaurants) {
            const foundItem = rest.menu.find(i => i.id === id);
            if (foundItem) {
              matched.push({ item: foundItem, restaurant: rest });
            }
          }
        });
        setRecommendedDishes(matched);
      }
    } catch (err) {
      console.error("AI Recommendation failed", err);
      setResponse("Sorry, I had trouble retrieving recommendations. Let's try matching again shortly!");
    } finally {
      setLoading(false);
    }
  };

  const triggerAdd = (item: MenuItem, restaurant: Restaurant) => {
    onAddItem(item, restaurant);
    setNotifyAdd(item.id);
    setTimeout(() => setNotifyAdd(null), 2000);
  };

  return (
    <div id="ai-recommender-container" className="bg-slate-950 text-white rounded-[32px] p-6 shadow-xl border border-slate-900 relative overflow-hidden">
      {/* Visual background gradient mesh */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-600/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-cyan-705/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="bg-orange-600 p-2 rounded-xl text-white">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h3 className="font-sans font-extrabold text-sm leading-tight text-white flex items-center gap-2">
            Smart AI Cravings Chef
            <span className="bg-orange-105 text-orange-600 font-sans text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Gemini Powered
            </span>
          </h3>
          <p className="text-[10px] text-slate-400">Describe what you are craving to get matched with partners!</p>
        </div>
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          id="cravings-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Spicy noodles, gluten-free, or chocolate shake..."
          className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-orange-500/35 grow"
          onKeyDown={(e) => e.key === 'Enter' && handleQuery(query)}
        />
        <button
          id="cravings-search-btn"
          onClick={() => handleQuery(query)}
          disabled={loading || !query.trim()}
          className="bg-orange-600 text-white hover:bg-orange-500 disabled:opacity-50 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <span>Find</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5 mt-3">
        {samplePrompts.map((p, i) => (
          <button
            key={i}
            onClick={() => {
              setQuery(p);
              handleQuery(p);
            }}
            className="text-[10px] bg-slate-900 hover:bg-slate-850 text-slate-350 px-3.5 py-1.5 rounded-full transition-colors font-medium border border-slate-850 cursor-pointer"
          >
            🍕 &ldquo;{p}&rdquo;
          </button>
        ))}
      </div>

      {/* Results */}
      {loading && (
        <div className="mt-4 py-6 border-t border-slate-900 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-6 h-6 text-orange-500 animate-spin" />
          <p className="text-xs text-slate-400 animate-pulse font-mono">Chef Gemini is compiling recommendations...</p>
        </div>
      )}

      {response && !loading && (
        <div className="mt-4 pt-4 border-t border-slate-900 space-y-4">
          <div className="text-xs text-slate-200 leading-relaxed max-h-48 overflow-y-auto pr-1 bg-slate-950/40 p-3 rounded-xl border border-slate-900 scrollbar-thin">
            {response.split('\n').map((line, idx) => {
              // Very basic Markdown formatting support
              let formatted = line;
              const matchesBold = formatted.match(/\*\*(.*?)\*\*/g);
              if (matchesBold) {
                matchesBold.forEach(match => {
                  const rawText = match.replace(/\*\*/g, '');
                  formatted = formatted.replace(match, `<strong class="text-orange-400 font-semibold">${rawText}</strong>`);
                });
              }
              const isBullet = line.trim().startsWith('-') || line.trim().startsWith('*');
              
              return (
                <p
                  key={idx}
                  className={`${isBullet ? 'pl-2 py-0.5' : 'py-1'} text-[11px] text-slate-300`}
                  dangerouslySetInnerHTML={{ __html: isBullet ? `• ${formatted.replace(/^[-*]\s*/, '')}` : formatted }}
                />
              );
            })}
          </div>

          {/* Matches / Quick adds */}
          {recommendedDishes.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Matched Partner Specialties</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {recommendedDishes.map(({ item, restaurant }) => (
                  <div
                    key={item.id}
                    className="bg-slate-900 border border-slate-850 p-3 rounded-2xl flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-[8px] uppercase px-1.5 py-0.5 bg-orange-605/10 text-orange-400 font-sans font-bold rounded">
                          {restaurant.name}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-white truncate mt-1">{item.name}</p>
                      <p className="text-[10px] text-orange-400 font-mono font-bold mt-0.5">${item.price.toFixed(2)}</p>
                    </div>

                    <button
                      onClick={() => triggerAdd(item, restaurant)}
                      className="shrink-0 text-orange-500 hover:text-orange-400 focus:outline-hidden cursor-pointer"
                      title="Add to order"
                    >
                      {notifyAdd === item.id ? (
                        <CheckCircle className="w-5 h-5 text-emerald-450" />
                      ) : (
                        <PlusCircle className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
