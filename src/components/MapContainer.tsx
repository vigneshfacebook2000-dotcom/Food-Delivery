/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { MapPin, Home, Navigation, Info } from 'lucide-react';
import { Restaurant } from '../types';

interface MapContainerProps {
  restaurant: Restaurant;
  status: 'PLACED' | 'PREPARING' | 'OUT_FOR_DELIVERY' | 'NEARBY' | 'ARRIVED';
  simProgress: number; // 0 to 100 representing order travel percentage
}

export default function MapContainer({ restaurant, status, simProgress }: MapContainerProps) {
  // Convert percentage coordinates (0-100) to SVG coordinates (0-400)
  const userHomePix = { x: 200, y: 200 }; // Centered at 50, 50 on 100x100 grid

  const restPix = useMemo(() => {
    return {
      x: restaurant.coords.x * 4,
      y: restaurant.coords.y * 4,
    };
  }, [restaurant]);

  // Intermediate elbow point for simulated L-shaped delivery route
  const turnPix = useMemo(() => {
    return {
      x: userHomePix.x,
      y: restPix.y,
    };
  }, [restPix, userHomePix]);

  // Compute exact driver coordinates based on status & progress
  const driverPix = useMemo(() => {
    if (status === 'PLACED' || status === 'PREPARING') {
      return restPix;
    }
    if (status === 'ARRIVED') {
      return userHomePix;
    }

    // Status is OUT_FOR_DELIVERY or NEARBY. Interpolate along the L-shaped path.
    // Progress starts when OUT_FOR_DELIVERY is active
    const p = simProgress / 100; // 0 to 1

    // Segment 1: Restaurant to Turn point (horizontal/vertical depending on L layout)
    // Segment 2: Turn point to User Home
    const segment1Length = Math.abs(turnPix.x - restPix.x); 
    const dx1 = turnPix.x - restPix.x;
    const dy1 = turnPix.y - restPix.y;
    const d1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);

    const dx2 = userHomePix.x - turnPix.x;
    const dy2 = userHomePix.y - turnPix.y;
    const d2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

    const totalD = d1 + d2;
    if (totalD === 0) return restPix;

    const breakPct = d1 / totalD;

    if (p <= breakPct) {
      // Interpolating along Segment 1
      const segmentP = p / breakPct;
      return {
        x: restPix.x + dx1 * segmentP,
        y: restPix.y + dy1 * segmentP,
      };
    } else {
      // Interpolating along Segment 2
      const segmentP = (p - breakPct) / (1 - breakPct);
      return {
        x: turnPix.x + dx2 * segmentP,
        y: turnPix.y + dy2 * segmentP,
      };
    }
  }, [status, simProgress, restPix, turnPix, userHomePix]);

  // Map features (static parks, rivers, streets)
  const mapFeatures = useMemo(() => {
    return {
      parks: [
        { id: 'p1', x: 20, y: 40, w: 100, h: 80, name: 'Heritage Green' },
        { id: 'p2', x: 260, y: 220, w: 120, h: 90, name: 'Centennial Park' },
        { id: 'p3', x: 240, y: 40, w: 90, h: 70, name: 'Oak Plaza Wood' }
      ],
      waterway: 'M 0 140 Q 120 150 200 180 T 400 230',
      streets: [
        // Main Grid Roads
        { d: 'M 50 0 L 50 400', name: 'Pine Avenue' },
        { d: 'M 200 0 L 200 400', name: 'Broadway St (Main Driver Route)' },
        { d: 'M 350 0 L 350 400', name: 'Lexington Road' },
        { d: 'M 0 90 L 400 90', name: '2nd Street' },
        { d: 'M 0 200 L 400 200', name: 'Central Boulevard' },
        { d: 'M 0 320 L 400 320', name: 'Market Street' }
      ]
    };
  }, []);

  return (
    <div id="tracking-map-container" className="relative flex flex-col bg-slate-50 border border-slate-200 rounded-[32px] overflow-hidden shadow-2xs">
      <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur-md px-4 py-2 rounded-full shadow-xs border border-slate-200/80 flex items-center gap-2 text-xs font-semibold text-slate-800">
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
        <span>Live GPS Coordinates Tracker</span>
      </div>

      <div className="absolute bottom-4 right-4 z-10 bg-white/95 backdrop-blur-md px-3 py-2 rounded-2xl shadow-xs border border-slate-200 max-w-48 text-[10px] leading-relaxed text-slate-500">
        <div className="flex gap-2 items-start opacity-90">
          <Info className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
          <span>Driver location updates dynamically along routes based on speed and traffic.</span>
        </div>
      </div>

      {/* SVG Canvas Map */}
      <svg
        viewBox="0 0 400 400"
        className="w-full h-auto aspect-square select-none bg-[#F7F5F0]"
        aria-label="Interactive neighborhood delivery route map"
      >
        {/* Grids and Districts */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#EAE5DB" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* Scenic Districts / Parks */}
        {mapFeatures.parks.map(park => (
          <g key={park.id} className="opacity-80">
            <rect
              x={park.x}
              y={park.y}
              width={park.w}
              height={park.h}
              rx="16"
              fill="#E2EFE3"
              stroke="#CFE5D1"
              strokeWidth="1.5"
            />
            <text
              x={park.x + park.w / 2}
              y={park.y + park.h / 2}
              fill="#4A6E4F"
              fontSize="10"
              fontWeight="bold"
              fontFamily="sans-serif"
              textAnchor="middle"
              dominantBaseline="middle"
              className="font-medium tracking-wide pointer-events-none opacity-60 font-sans"
            >
              {park.name}
            </text>
          </g>
        ))}

        {/* River */}
        <path
          d={mapFeatures.waterway}
          fill="none"
          stroke="#DCEBF7"
          strokeWidth="14"
          strokeLinecap="round"
          className="opacity-90"
        />
        <path
          d={mapFeatures.waterway}
          fill="none"
          stroke="#BCD6ED"
          strokeWidth="2"
          strokeDasharray="4,4"
          className="opacity-70"
        />

        {/* Streets Grid */}
        {mapFeatures.streets.map((street, idx) => (
          <g key={idx}>
            <path
              d={street.d}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={street.d}
              fill="none"
              stroke="#E8E2D6"
              strokeWidth="1"
              strokeDasharray="5,5"
            />
          </g>
        ))}

        {/* Active Route Guideline (Restaurant to Home) */}
        <g className="opacity-90">
          {/* Background Route Tube */}
          <path
            d={`M ${restPix.x} ${restPix.y} L ${turnPix.x} ${turnPix.y} L ${userHomePix.x} ${userHomePix.y}`}
            fill="none"
            stroke="#FFEEDB"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Dash Colored Filament */}
          <path
            d={`M ${restPix.x} ${restPix.y} L ${turnPix.x} ${turnPix.y} L ${userHomePix.x} ${userHomePix.y}`}
            fill="none"
            stroke="#EA580C"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="6,4"
            className="animate-pulse"
          />
        </g>

        {/* Node Target: User Home */}
        <g transform={`translate(${userHomePix.x}, ${userHomePix.y})`}>
          {/* Diagnostic Pulse Ring */}
          <circle r="22" fill="#EA580C" className="animate-ping" opacity="0.15" />
          <circle r="15" fill="#FFEEDB" stroke="#EA580C" strokeWidth="1.5" />
          <circle r="4" fill="#EA580C" />
          {/* Home Icon shape rendered manually inside SVG */}
          <path
            d="M -6 2 L -6 6 L 6 6 L 6 2 L 0 -5 Z"
            fill="#EA580C"
          />
          <text
            y="25"
            fill="#C2410C"
            fontSize="9"
            fontWeight="bold"
            textAnchor="middle"
            className="font-sans"
          >
            Your Home
          </text>
        </g>

        {/* Node Target: Restaurant */}
        <g transform={`translate(${restPix.x}, ${restPix.y})`}>
          <circle r="18" fill="#FEE2E2" stroke="#EF4444" strokeWidth="1.5" />
          <path
            d="M -1 -7 L 1 -7 L 1 -2 L 5 -2 L 5 0 L -5 0 L -5 -2 L -1 -2 Z M -3 0 L -3 5 L -1 5 L -1 0 Z M 1 0 L 1 5 L 3 5 L 3 0 Z"
            fill="#B91C1C"
          />
          <text
            y="-22"
            fill="#991B1B"
            fontSize="10"
            fontWeight="bold"
            textAnchor="middle"
            className="font-sans bg-white/90 p-1 rounded-md shadow-xs border border-slate-100"
          >
            {restaurant.name}
          </text>
        </g>

        {/* Dynamic Courier/Driver Dot & Marker */}
        <g transform={`translate(${driverPix.x}, ${driverPix.y})`} className="transition-all duration-300 ease-out">
          {/* Driver Glow */}
          <circle r="14" fill="#EA580C" opacity="0.3" className="animate-pulse" />
          <circle r="9" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" />
          
          {/* Direction indicator (Small pointer) */}
          <path
            d="M 0 -12 L 4 -7 L -4 -7 Z"
            fill="#7C2D12"
            transform={
              status === 'OUT_FOR_DELIVERY' && simProgress > 50
                ? 'rotate(180)' // face down towards home
                : 'rotate(90)' // face right towards turn
            }
          />
          <circle r="3" fill="#FFFFFF" />

          {/* Courier Floating Avatar Label */}
          <g transform="translate(0, -22)">
            <rect
              x="-24"
              y="-10"
              width="48"
              height="16"
              rx="6"
              fill="#1E293B"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <text
              x="0"
              y="1"
              fill="#FFFFFF"
              fontSize="7"
              fontWeight="extrabold"
              textAnchor="middle"
              dominantBaseline="middle"
              className="font-sans"
            >
              COURIER
            </text>
          </g>
        </g>

      </svg>
    </div>
  );
}
