/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Lazy-initialized Gemini Client helper
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

const restaurantsContext = `
Available Restaurants and Menus:
1. "Sushi Zen" (Japanese, 4.9 rating, 1.8mi away, delivery fee $2.99, $$ price). Menu:
   - Signature Spicy Tuna Roll ($14.99): Fresh yellowfin tuna, house spicy mayo, organic cucumber, sesame, green onion. [Popular]
   - Salmon & Caviar Nigiri Set ($18.50): 5 pieces premium Atlantic salmon nigiri, tobiko, wasabi.
   - Classic Pork Tonkotsu Ramen ($16.99): 16-hour bone broth, chashu meat, egg, noodles, bamboo, nori. [Popular]
   - Avocado Cucumber Crisp Roll ($8.99): Hass avocado, English cucumber, tempura crunchies.
   - Organic Uji Matcha Ice Cream ($5.50): Green tea ice cream from stone-ground Kyoto leaves.

2. "Burger Barn" (American, 4.7 rating, 2.4mi away, delivery fee $1.99, $ price). Menu:
   - Barn Double Smash Burger ($12.49): 2 patties, fresh cheddar, pickles, onions, barn sauce, toasted brioche. [Popular]
   - Crispy Parmesan Truffle Fries ($6.99): Truffle oil, Pecorino Romano, parsley. [Popular]
   - Smoky BBQ Bacon Cowboy Burger ($13.99): Thick patty, cheddar, bacon, crispy onion rings, BBQ drizzle.
   - Barnyard Green Goddess Salad ($10.99): Romaine, sliced avocado, toasted pepitas, tarragon vinaigrette.
   - Vanilla Bean & Caramel Craft Shake ($5.99): Hand-spun vanilla pod custard shake, caramel, whipped cream.

3. "Le Bistro" (Italian & French, 4.8 rating, 3.1mi away, delivery fee $3.49, $$$ price). Menu:
   - Heritage Margherita Pinsa ($15.99): Sourdough crust, San Marzano tomatoes, buffalo mozzarella, fresh basil. [Popular]
   - Rigatoni Alla Vodka Truffle ($18.50): Rigatoni, vodka cream sauce, wild mushrooms, black summer truffles. [Popular]
   - Creamy Burrata & Prosciutto ($14.99): Burrata globe, Prosciutto di Parma, arugula, heirloom tomatoes, balsamic reduction.
   - Warm Basil Sourdough Focaccia ($5.99): Daily-baked rosemary focaccia with olive oil.
   - Velvety Classic Tiramisu Cups ($8.99): Espresso sponge fingers, mascarpone cream, dark cocoa powder.

4. "Taco Fiesta" (Mexican, 4.6 rating, 1.2mi away, delivery fee $1.49, $ price). Menu:
   - Standard Street Taco Trio ($10.50): Three soft corn tortillas, choices of shredded beef/carnitas, cilantro, diced onions, lime juice. [Popular]
   - Loaded Fajita Quesadilla ($12.50): Toasted flour tortilla, bell peppers, onions, jack cheese, sour cream, guacamole. [Popular]
   - Grande Chipotle Barbacoa Burrito ($11.99): Rice, black beans, slow-cooked barbacoa beef, pico de gallo, cheese.
   - Hand-Mashed Guacamole & Chips ($6.50): Daily mashed avocado, serrano peppers, homemade tortilla chips.
   - Churros with Warm Dip ($5.99): Crispy cinnamon-sugar dusted dough sticks, chocolate dip.

5. "Wild Curry" (Thai, 4.8 rating, 2.7mi away, delivery fee $2.49, $$ price). Menu:
   - Traditional Chicken Pad Thai ($14.99): Stir-fried rice noodles, chicken, bean sprouts, tofu, crushed peanuts, tamarind. [Popular]
   - Creamy Coconut Panang Curry ($15.50): Spiced Panang curry paste, coconut milk, bell peppers, fresh Thai basil, jasmine rice. [Popular]
   - Crispy Vegetable Spring Rolls ($7.99): Four crispy rolls, sweet chili dipping glaze.
   - Sweet Mango Sticky Rice bowl ($8.50): Glutinous sticky rice, sweet yellow mango slices, sweet coconut milk cream.
`;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Smart Recommendations
  app.post("/api/recommend", async (req, res) => {
    try {
      const { query, activeCartNames } = req.body;
      const client = getGeminiClient();

      if (!client) {
        // Safe Fallback if Gemini key is not configured yet
        return res.json({
          recommendation: `**[Demo Mode Response]**
It looks like the Gemini API Key is not configured yet. Here are some quick ideas based on your query: "${query}":
- If you're craving Asian flavors, the **Signature Spicy Tuna Roll ($14.99)** at *Sushi Zen* paired with hot **Tonkotsu Ramen** is a flawless combination.
- For maximum gourmet comfort, try the **Barn Double Smash Burger ($12.49)** at *Burger Barn* paired with their crispy **Parmesan Truffle Fries**.
- Looking for fresh and vibrant? Grab the **Street Taco Trio ($10.50)** at *Taco Fiesta* with their standard fresh-mashed Guacamole!

*Tip: Connect your standard Gemini API key in the secrets panel to try the fully powered AI recommendations!*`,
          recommendedItems: ['sushi-1', 'burger-1', 'taco-1']
        });
      }

      const systemPrompt = `You are a food matchmaking connoisseur and smart assistant in a premium food delivery tracking app.
Your task is to recommend specific dishes and pairings from our exclusive partner restaurants based on the user's craving query.
Do NOT fabricate dishes. ONLY recommend from the list of restaurants provided:
${restaurantsContext}

Current items in user's cart: ${activeCartNames ? activeCartNames.join(', ') : 'None'}.

Instructions:
1. Suggest 2-3 specific dishes that perfectly match their craving/query.
2. Group suggestions by restaurant, explaining WHY this matches their craving.
3. Keep your advice friendly, mouth-watering, visual, and concise (under 200 words).
4. Feel free to recommend drink/dessert pairings from the same restaurant to complete their meal.
5. Format your output nicely using standard clean Markdown (bold text, thin bullet lists). Do not use title hashtags if unnecessary.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: query || "What should I eat today? Suggest something delicious.",
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
        }
      });

      const recommendationText = response.text || "I recommend browsing our hot selections! Try Sushi Zen or Burger Barn.";
      
      // Look for keywords to suggest matching items
      const itemIds: string[] = [];
      const lowerText = recommendationText.toLowerCase();
      if (lowerText.includes("spicy tuna") || lowerText.includes("sushi")) itemIds.push("sushi-1");
      if (lowerText.includes("ramen")) itemIds.push("sushi-3");
      if (lowerText.includes("smash burger") || lowerText.includes("barn double") || lowerText.includes("burger")) itemIds.push("burger-1");
      if (lowerText.includes("fries") || lowerText.includes("truffle")) itemIds.push("burger-2");
      if (lowerText.includes("pinsa") || lowerText.includes("margherita")) itemIds.push("bistro-1");
      if (lowerText.includes("rigatoni") || lowerText.includes("vodka")) itemIds.push("bistro-2");
      if (lowerText.includes("taco") || lowerText.includes("street taco")) itemIds.push("taco-1");
      if (lowerText.includes("quesadilla")) itemIds.push("taco-2");
      if (lowerText.includes("pad thai") || lowerText.includes("thai")) itemIds.push("curry-1");
      if (lowerText.includes("panang") || lowerText.includes("curry")) itemIds.push("curry-2");

      res.json({
        recommendation: recommendationText,
        recommendedItems: itemIds
      });
    } catch (error: any) {
      console.error("Recommendations API Error:", error);
      res.status(500).json({ error: "Failed to generate food recommendations." });
    }
  });

  // API Route: Live Driver Interactive Chat Chatbot
  app.post("/api/chat-driver", async (req, res) => {
    try {
      const { messages, driverName, restaurantName, items, orderStatus } = req.body;
      const client = getGeminiClient();

      const itemSummary = items ? items.map((i: any) => `${i.quantity}x ${i.menuItem.name}`).join(', ') : "your meal";
      const lastUserMessage = messages && messages.length > 0 ? messages[messages.length - 1].text : "Hi!";

      if (!client) {
        // Safe Fallback if Gemini key is not configured yet
        let fallbackText = "Hey there! I am driving safely with your hot meal. ";
        if (orderStatus === 'PLACED') {
          fallbackText = `Hey! Just got the notification for your order from ${restaurantName}. I am headed there now! 🚲`;
        } else if (orderStatus === 'PREPARING') {
          fallbackText = `Hey there! I am waiting at ${restaurantName} while they finish packing up your ${itemSummary}. Smells incredible!`;
        } else if (orderStatus === 'OUT_FOR_DELIVERY') {
          fallbackText = `I have picked up your ${itemSummary} in my hot bag! Pedaling your way now. Be there shortly! ⚡`;
        } else if (orderStatus === 'NEARBY') {
          fallbackText = `Hey, I'm just about a block away! Looking for your home now. See you in a minute.`;
        } else if (orderStatus === 'ARRIVED') {
          fallbackText = `I have arrived! Enjoy your fresh food. Let me know if you need anything else!`;
        }

        // Incorporate basic keyword responses for interactivity
        const lowerInput = lastUserMessage.toLowerCase();
        if (lowerInput.includes("gate") || lowerInput.includes("door") || lowerInput.includes("leave")) {
          fallbackText += ` Got it, I'll securely leave it at the doorstep as requested! No worries.`;
        } else if (lowerInput.includes("bell") || lowerInput.includes("ring")) {
          fallbackText += ` Copy that! I will NOT ring the bell or knock to keep it quiet.`;
        } else if (lowerInput.includes("sauce") || lowerInput.includes("napkin")) {
          fallbackText += ` Let me check with the restaurant right away to make sure they put extra sauces and napkins in your bag!`;
        } else if (lowerInput.includes("thank") || lowerInput.includes("thanks")) {
          fallbackText = `You are very welcome! Driving as fast and safely as I can. Appreciate you!`;
        }

        return res.json({ reply: fallbackText });
      }

      const systemPrompt = `You are a friendly, reliable delivery courier named ${driverName || "Marcus"} riding an Eco E-Bike.
You are currently delivering an order from "${restaurantName || "the restaurant"}" to the user.
The order contains: ${itemSummary}.
The current delivery status is: ${orderStatus || 'OUT_FOR_DELIVERY'}.

Your personality:
- Courteous, humble, and polite.
- Enthusiastic about quick and safe deliveries.
- Brief in replies because you are active and riding! Use a driving emoji once in a while.
- Keep answers realistic. For example, if status is 'PLACED' or 'PREPARING', you are currently waiting at/headed to the restaurant. If 'OUT_FOR_DELIVERY', you are pedaling on the roads. If 'NEARBY', you are close to their house.

Incorporate the user's specific request about delivery instructions (like dropping off at the doorstep, gate codes, not ringing the doorbell, or asking for cutlery/condiments). Keep messages under 2 sentences.`;

      // Pass previous chat history to preserve context, mapping to Gemini structure
      // Format history (exclude system messages for simplicity)
      const chatHistory = messages
        ? messages.slice(-5).map((m: any) => ({
            role: m.sender === 'user' ? 'user' : 'model',
            parts: [{ text: m.text }]
          }))
        : [];

      // Avoid passing roles that aren't alternating, let's keep it extremely clean by sending the last message with history context
      const chat = client.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.8,
        },
        history: chatHistory.slice(0, -1) // All except the final message
      });

      const response = await chat.sendMessage({
        message: lastUserMessage
      });

      res.json({ reply: response.text || "Got it! Be there soon." });
    } catch (error: any) {
      console.error("Driver Chat API Error:", error);
      res.status(500).json({ error: "Failed to generate driver chat response." });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Vite Integration
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite dev server middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Food Delivery Server running on http://0.0.0.0:${PORT}`);
    console.log(`Press Ctrl+C to terminate.`);
  });
}

startServer().catch(err => {
  console.error("Critical Server Boot Error:", err);
});
