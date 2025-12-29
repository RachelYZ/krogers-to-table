/**
 * Krogers to Table - Express Server
 * Backend API for converting meal plans into organized grocery lists
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// In-memory rate limiting: max 10 requests per hour per IP
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour in milliseconds
const MAX_REQUESTS = 10;

function checkRateLimit(ip) {
  const now = Date.now();
  const userRequests = rateLimitMap.get(ip) || [];
  
  // Remove requests older than the window
  const recentRequests = userRequests.filter(timestamp => now - timestamp < RATE_LIMIT_WINDOW);
  
  if (recentRequests.length >= MAX_REQUESTS) {
    return false; // Rate limit exceeded
  }
  
  // Add current request timestamp
  recentRequests.push(now);
  rateLimitMap.set(ip, recentRequests);
  return true; // OK
}

/**
 * POST /api/grocery
 * Converts a meal plan text into a structured grocery list
 */
app.post('/api/grocery', async (req, res) => {
  try {
    // Rate limiting - get client IP (handles proxies via headers)
    const clientIp = req.headers['x-forwarded-for']?.split(',')[0]?.trim() 
      || req.ip 
      || req.connection.remoteAddress 
      || req.socket.remoteAddress
      || 'unknown';
    if (!checkRateLimit(clientIp)) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: 'Too many requests. Please try again later. (Max 10 requests per hour)'
      });
    }

    // Input validation
    const { mealPlan } = req.body;
    
    if (!mealPlan || typeof mealPlan !== 'string') {
      return res.status(400).json({
        error: 'Invalid input',
        message: 'mealPlan field is required and must be a string'
      });
    }

    const trimmedMealPlan = mealPlan.trim();
    if (trimmedMealPlan.length < 10) {
      return res.status(400).json({
        error: 'Input too short',
        message: 'Meal plan must be at least 10 characters long'
      });
    }

    // Call OpenAI API to generate grocery list
    const prompt = `You are a helpful assistant that converts meal plans into organized grocery lists.

User's meal plan:
${trimmedMealPlan}

Instructions:
1. Extract all dishes and meals mentioned (e.g., "orange chicken", "salmon salad", "pasta with marinara")

2. PRE-MADE ITEMS RULE: If a dish is marked with "frozen", "ready to buy", "direct buy", "ready-to-buy", or "direct-buy", treat it as a pre-made/pre-packaged item:
   - DO NOT break it down into ingredients
   - List the dish name as-is in the grocery list
   - Put it in the "Frozen" category if marked "frozen", otherwise put it in "Other" category
   - Example: "frozen lasagna" → Frozen category: [{"item": "lasagna"}]
   - Example: "pizza ready to buy" → Other category: [{"item": "pizza"}]

3. For dishes NOT marked as pre-made, break down each dish into SPECIFIC individual grocery ingredients - do NOT use generic terms like "succotash ingredients" or "taco ingredients". Instead, list the actual items (e.g., for succotash: list "corn", "lima beans", "bell peppers", etc.)
4. For any dish mentioned (that is not pre-made), extract ALL the specific ingredients needed. For example:
   - "succotash" → list: corn, lima beans, bell peppers, onions, butter
   - "chipotle bowl" → list: rice, black beans, corn, tomatoes, lettuce, chicken, cheese, sour cream, etc.
   - "roast" → list: beef roast, potatoes, carrots, onions, etc.
5. Consolidate duplicates (e.g., "scallions" and "green onions" should be normalized to one)
6. Estimate quantities when possible (e.g., "2 lb chicken breast", "1 bulb garlic", "1 bunch cilantro"). If uncertain, omit the quantity field entirely (don't include it in the JSON object for that item)
7. Group ingredients into these categories: Produce, Protein, Pantry, Dairy, Frozen, Other
   - Use "Frozen" category for: items marked "frozen" (whether pre-made or individual ingredients like "frozen corn")
   - Use "Other" category for: pre-made items marked "ready to buy" or "direct buy" (that aren't frozen)
8. Do NOT include overly generic staples like salt, pepper, or cooking oil unless explicitly mentioned or clearly required (e.g., "fried chicken" would need oil). If you include them, add a note.
9. Use normalized, common ingredient names (e.g., "green onion" not "scallion", "tomato" not "tomatoes" as the base)
10. IMPORTANT: Always break down dishes into their specific component ingredients UNLESS they are marked as pre-made. Never use placeholder terms like "[dish] ingredients" - list the actual groceries needed.

Return a JSON object with this exact structure:
{
  "normalizedMealPlan": "A cleaned version of the meal plan (optional, can be the same as input)",
  "groceryByCategory": {
    "Produce": [{"item": "ingredient name", "quantity": "quantity or omit field if uncertain"}],
    "Protein": [{"item": "ingredient name", "quantity": "quantity or omit field if uncertain"}],
    "Pantry": [{"item": "ingredient name", "quantity": "quantity or omit field if uncertain"}],
    "Dairy": [{"item": "ingredient name", "quantity": "quantity or omit field if uncertain"}],
    "Frozen": [{"item": "ingredient name", "quantity": "quantity or omit field if uncertain"}],
    "Other": [{"item": "ingredient name", "quantity": "quantity or omit field if uncertain"}]
  },
  "notes": []
}

IMPORTANT: 
- If quantity is uncertain, omit the "quantity" field entirely (don't include it in the JSON object)
- Do NOT include notes about common staples like salt and pepper - keep the "notes" array empty unless there's a truly important note
- Do NOT include text like "(omit if uncertain)" in the quantity field - either provide a quantity or omit the field

Return ONLY valid JSON, no additional text.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that returns only valid JSON. Do not include any text before or after the JSON object.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3, // Lower temperature for more consistent output
      response_format: { type: 'json_object' } // Enforce JSON output
    });

    const responseText = completion.choices[0].message.content;
    let groceryData;
    
    try {
      groceryData = JSON.parse(responseText);
    } catch (parseError) {
      // If JSON parsing fails, try to extract JSON from the response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        groceryData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse OpenAI response as JSON');
      }
    }

    // Validate and structure the response
    // Filter out the common staples note if present
    let filteredNotes = Array.isArray(groceryData.notes) ? groceryData.notes : [];
    filteredNotes = filteredNotes.filter(note => 
      !note.toLowerCase().includes('common staples') && 
      !note.toLowerCase().includes('salt and pepper omitted')
    );

    const structuredResponse = {
      normalizedMealPlan: groceryData.normalizedMealPlan || trimmedMealPlan,
      groceryByCategory: {
        Produce: groceryData.groceryByCategory?.Produce || [],
        Protein: groceryData.groceryByCategory?.Protein || [],
        Pantry: groceryData.groceryByCategory?.Pantry || [],
        Dairy: groceryData.groceryByCategory?.Dairy || [],
        Frozen: groceryData.groceryByCategory?.Frozen || [],
        Other: groceryData.groceryByCategory?.Other || []
      },
      notes: filteredNotes
    };

    res.json(structuredResponse);

  } catch (error) {
    console.error('Error processing grocery list:', error);
    
    // Handle OpenAI API errors
    if (error instanceof OpenAI.APIError) {
      let errorMessage = 'Failed to generate grocery list.';
      
      // Check for specific error types
      if (error.status === 429) {
        errorMessage = 'OpenAI API rate limit exceeded. Please wait a moment and try again.';
      } else if (error.status === 401) {
        errorMessage = 'Invalid OpenAI API key. Please check your API key in the .env file.';
      } else if (error.status === 402 || error.message?.includes('quota') || error.message?.includes('billing')) {
        errorMessage = 'OpenAI API quota exceeded. Please check your billing and add credits at https://platform.openai.com/account/billing';
      } else if (error.message) {
        errorMessage = `OpenAI API error: ${error.message}`;
      }
      
      return res.status(error.status || 500).json({
        error: 'OpenAI API error',
        message: errorMessage
      });
    }

    // Generic error
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while processing your request. Please try again.'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Krogers to Table server running on port ${PORT}`);
  if (!process.env.OPENAI_API_KEY) {
    console.warn('WARNING: OPENAI_API_KEY environment variable is not set!');
  }
});

