# Krogers to Table

An MVP web application that converts weekly meal plans into organized, categorized grocery lists using AI.

## Features

- **Meal Plan Input**: Enter your weekly meal plan in natural language
- **AI-Powered Extraction**: Uses OpenAI to intelligently extract and consolidate ingredients
- **Organized Lists**: Groups groceries by category (Produce, Protein, Pantry, Dairy, Frozen, Other)
- **Quantity Estimation**: Provides approximate quantities when possible
- **Clean UI**: Minimal, user-friendly interface
- **Copy to Clipboard**: Easy sharing of your grocery list

## Deployment

To publish this app so others can use it, see [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions on deploying to Render, Railway, Replit, and other platforms.

Quick options:
- **Render** (Recommended): Free tier, easy setup - [Guide](DEPLOYMENT.md#option-1-render-recommended---easy--free)
- **Railway**: Fast, modern, good free tier - [Guide](DEPLOYMENT.md#option-2-railway-recommended---fast--modern)
- **Replit**: Quick demo setup - [Guide](DEPLOYMENT.md#option-3-replit)

## Setup Instructions

### Running Locally (Cursor/VS Code)

1. **Prerequisites**
   - Install Node.js (v18 or higher) from https://nodejs.org/
   - Verify installation: `node --version` and `npm --version`

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Set Environment Variables**
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Edit `.env` and add your OpenAI API key:
     ```
     OPENAI_API_KEY=your_actual_api_key_here
     ```
   - Get your API key from: https://platform.openai.com/api-keys

4. **Run the Application**
   ```bash
   npm start
   ```
   The server will start on `http://localhost:3000`

5. **Access the App**
   - Open your browser and navigate to `http://localhost:3000`
   - The app should be ready to use!

### Running on Replit

1. **Fork/Import the Project**
   - Create a new Repl from this repository
   - Or import the files manually

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Set Environment Variables**
   - In Replit, go to the "Secrets" tab (lock icon in the left sidebar)
   - Add a new secret:
     - **Key**: `OPENAI_API_KEY`
     - **Value**: Your OpenAI API key (get one from https://platform.openai.com/api-keys)

4. **Run the Application**
   ```bash
   npm start
   ```

5. **Access the App**
   - Replit will automatically open a browser window
   - Or use the provided URL in the Replit console
   - The app runs on port 3000 by default (or the port assigned by Replit)

## Project Structure

```
krogers-to-table/
├── server.js          # Express backend server
├── package.json       # Node.js dependencies
├── README.md          # This file
└── public/            # Frontend files
    ├── index.html     # Main HTML page
    ├── styles.css     # Styling
    └── app.js         # Frontend JavaScript
```

## API Endpoint

### POST /api/grocery

Converts a meal plan into a structured grocery list.

**Request:**
```json
{
  "mealPlan": "Monday: orange chicken + rice; Tuesday lunch: salmon salad; ..."
}
```

**Response:**
```json
{
  "normalizedMealPlan": "Cleaned version of meal plan",
  "groceryByCategory": {
    "Produce": [
      {"item": "garlic", "quantity": "1 bulb"},
      {"item": "broccoli", "quantity": "1 lb"}
    ],
    "Protein": [
      {"item": "chicken breast", "quantity": "2 lb"},
      {"item": "salmon", "quantity": "1 lb"}
    ],
    "Pantry": [
      {"item": "rice", "quantity": "2 cups"},
      {"item": "soy sauce", "quantity": "1 bottle"}
    ],
    "Dairy": [],
    "Frozen": [],
    "Other": []
  },
  "notes": ["Common staples like salt and pepper omitted unless specified"]
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:3000/api/grocery \
  -H "Content-Type: application/json" \
  -d '{
    "mealPlan": "Monday: orange chicken with rice and broccoli. Tuesday lunch: salmon salad with mixed greens and tomatoes. Tuesday dinner: spaghetti with marinara sauce."
  }'
```

## Test Meal Plans

Here are some example meal plans you can use for testing:

### Test 1: Simple Week
```
Monday: Grilled chicken with roasted potatoes and green beans
Tuesday: Spaghetti with meatballs and garlic bread
Wednesday: Tacos with ground beef, lettuce, tomatoes, and cheese
Thursday: Salmon with quinoa and steamed broccoli
Friday: Homemade pizza with pepperoni and mushrooms
```

**Expected Output:**
- Produce: green beans, potatoes, lettuce, tomatoes, broccoli, mushrooms
- Protein: chicken, ground beef, salmon, pepperoni
- Pantry: spaghetti, bread, taco shells, quinoa, pizza dough (or ingredients)
- Dairy: cheese, possibly milk/butter for recipes

### Test 2: Vegetarian Week
```
Monday: Veggie stir-fry with tofu, bell peppers, and snow peas over rice
Tuesday lunch: Greek salad with feta cheese and olives
Tuesday dinner: Lentil curry with basmati rice
Wednesday: Veggie burgers with sweet potato fries
Thursday: Margherita pizza with fresh basil
Friday: Pasta primavera with seasonal vegetables
```

**Expected Output:**
- Produce: bell peppers, snow peas, mixed greens, tomatoes, cucumber, onions, sweet potatoes, seasonal vegetables, basil
- Protein: tofu, lentils
- Pantry: rice, basmati rice, pasta, olive oil, curry spices
- Dairy: feta cheese, mozzarella (for pizza)
- Other: olives, burger buns

### Test 3: Complex Week
```
Monday: Orange chicken with steamed jasmine rice, stir-fried bok choy, and scallion garnish
Tuesday lunch: Grilled salmon Caesar salad
Tuesday dinner: Beef stroganoff with egg noodles and green beans
Wednesday: Chicken fajitas with peppers, onions, tortillas, sour cream, and guacamole
Thursday: Thai green curry with chicken, bell peppers, and jasmine rice
Friday: BBQ ribs with coleslaw and cornbread
```

**Expected Output:**
- Produce: bok choy, green onions/scallions, romaine lettuce, green beans, bell peppers, onions, cabbage, carrots (for coleslaw), corn
- Protein: chicken (multiple instances consolidated), salmon, beef, ribs
- Pantry: jasmine rice, egg noodles, tortillas, curry paste, cornbread mix (or ingredients)
- Dairy: sour cream, possibly cheese/butter
- Other: guacamole ingredients or prepared, BBQ sauce

## Rate Limiting

The API implements in-memory rate limiting:
- **Limit**: 10 requests per hour per IP address
- **Purpose**: Prevent accidental API spam and control costs
- **Response**: Returns HTTP 429 (Too Many Requests) when exceeded

## Error Handling

The API handles various error scenarios:
- **400 Bad Request**: Invalid or too short meal plan input
- **429 Too Many Requests**: Rate limit exceeded
- **500 Internal Server Error**: OpenAI API errors or other server issues

Error responses include helpful messages to guide users.

## Notes

- The app uses OpenAI's GPT-4o-mini model for cost efficiency
- JSON output is enforced via `response_format: { type: 'json_object' }`
- Quantities are best-effort estimates; users may need to adjust
- Common staples (salt, pepper, oil) are omitted unless explicitly needed
- Ingredients are normalized (e.g., "scallions" → "green onions")

## Technologies Used

- **Backend**: Node.js, Express
- **Frontend**: Vanilla HTML, CSS, JavaScript
- **AI**: OpenAI API (GPT-4o-mini)
- **Dependencies**: express, openai, dotenv, cors

## License

MIT

