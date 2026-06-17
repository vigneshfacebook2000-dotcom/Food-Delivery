/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bike, Check, CheckCheck, Loader2 } from 'lucide-react';
import { ChatMessage, Driver, Order } from '../types';

interface DriverChatProps {
  order: Order;
  messages: ChatMessage[];
  onAddMessage: (msg: ChatMessage) => void;
  onSetTyping: (typing: boolean) => void;
  isTyping: boolean;
}

export default function DriverChat({ order, messages, onAddMessage, onSetTyping, isTyping }: DriverChatProps) {
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const quickMessages = [
    "Leave at my doorstep 👍",
    "Don't ring bell 🤫",
    "Gate code is #4082 🔑",
    "Is my food hot? 🍲"
  ];

  // Auto-scroll on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    // 1. Append user message to local state
    const userMsg: ChatMessage = {
      id: `chat-${Date.now()}-user`,
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    onAddMessage(userMsg);
    setInputText('');

    // 2. Trigger typing state
    onSetTyping(true);

    try {
      // Create message list payload
      const payloadMessages = [...messages, userMsg].map(m => ({
        sender: m.sender,
        text: m.text
      }));

      // 3. Query driver backend API
      const res = await fetch('/api/chat-driver', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: payloadMessages,
          driverName: order.driver.name,
          restaurantName: order.restaurant.name,
          items: order.items,
          orderStatus: order.status
        })
      });

      const data = await res.json();

      // 4. Append driver reply
      onAddMessage({
        id: `chat-${Date.now()}-driver`,
        sender: 'driver',
        text: data.reply || "Got it, I'm on it!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    } catch (err) {
      console.error("Failed to chat with driver", err);
      // Fallback
      onAddMessage({
        id: `chat-${Date.now()}-err`,
        sender: 'driver',
        text: "Sorry! I am pedaling through a sketchy coverage zone right now, but I received your message. See you soon! 🚴",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    } finally {
      onSetTyping(false);
    }
  };

  return (
    <div id="driver-chat-container" className="flex flex-col bg-white border border-slate-200 rounded-[32px] overflow-hidden shadow-xs h-[420px]">
      {/* Mini Header */}
      <div className="bg-slate-50 border-b border-slate-100 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={order.driver.avatar}
              alt={order.driver.name}
              className="w-10 h-10 rounded-full object-cover border border-slate-250"
            />
            <div className="absolute -bottom-0.5 -right-0.5 bg-orange-600 text-white p-0.5 rounded-full border border-white">
              <Bike className="w-3 h-3" />
            </div>
          </div>
          <div>
            <h4 className="font-sans font-extrabold text-xs text-slate-800 leading-tight">
              {order.driver.name}
            </h4>
            <p className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-1">
              <span>{order.driver.vehicle}</span>
              <span className="opacity-40">•</span>
              <span className="text-orange-600 font-extrabold">★ {order.driver.rating.toFixed(1)}</span>
            </p>
          </div>
        </div>

        <a
          href={`tel:${order.driver.phone}`}
          className="text-xs text-slate-700 font-bold bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition-all capitalize font-sans"
        >
          Call Driver
        </a>
      </div>

      {/* Messages Feed */}
      <div className="grow overflow-y-auto p-4 space-y-3 bg-slate-50/40 scrollbar-thin">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          if (m.sender === 'system') {
            return (
              <div key={m.id} className="text-center py-1">
                <span className="bg-orange-100 text-orange-850 text-[10px] font-sans font-bold px-3 py-1 rounded-full inline-block">
                  {m.text}
                </span>
              </div>
            );
          }
          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-[18px] px-4 py-2.5 text-xs leading-relaxed shadow-3xs ${
                  isUser
                    ? 'bg-orange-600 text-white rounded-tr-none shadow-md shadow-orange-100/40'
                    : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                }`}
              >
                <p>{m.text}</p>
              </div>
              <div className="flex items-center gap-1 mt-1 text-[9px] text-slate-450 font-mono px-1">
                <span>{m.timestamp}</span>
                {isUser && (
                  <CheckCheck className="w-3.5 h-3.5 text-orange-600" />
                )}
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-center gap-2">
            <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none px-4 py-2.5 text-xs shadow-3xs text-slate-550 flex items-center gap-1.5 leading-none">
              <Loader2 className="w-3.5 h-3.5 text-orange-600 animate-spin" />
              <span className="font-sans text-[10px] uppercase font-bold tracking-wider animate-pulse">
                {order.driver.name} is typing...
              </span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick Option Suggesters */}
      <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto scrollbar-hide">
        {quickMessages.map((qm, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(qm)}
            disabled={isTyping}
            className="shrink-0 text-[10px] font-semibold bg-slate-100 hover:bg-slate-200 rounded-full px-3 py-1.5 text-slate-650 transition-all cursor-pointer whitespace-nowrap"
          >
            {qm}
          </button>
        ))}
      </div>

      {/* Inputs Form */}
      <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
        <input
          id="driver-message-input"
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`Coordinate drop-off with ${order.driver.name}...`}
          disabled={isTyping}
          className="bg-slate-100 border-none rounded-xl px-4 py-2.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-orange-500/15 grow disabled:opacity-60 text-slate-800"
          onKeyDown={(e) => e.key === 'Enter' && handleSend(inputText)}
        />
        <button
          id="driver-send-btn"
          onClick={() => handleSend(inputText)}
          disabled={isTyping || !inputText.trim()}
          className="bg-orange-600 hover:bg-orange-500 disabled:opacity-50 p-2.5 rounded-xl text-white transition-all flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
