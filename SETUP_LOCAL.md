# Quick Start Guide for Local Development

## Step 1: Install Node.js (if not already installed)

1. Visit https://nodejs.org/
2. Download and install the LTS version (v18 or higher)
3. Verify installation by opening a terminal and running:
   ```bash
   node --version
   npm --version
   ```

## Step 2: Install Dependencies

Open a terminal in the project directory (`krogers-to-table`) and run:

```bash
npm install
```

This will install all required packages (express, openai, dotenv, cors).

## Step 3: Set Up Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your OpenAI API key:
   - Get your API key from: https://platform.openai.com/api-keys
   - Open `.env` in a text editor
   - Replace `your_api_key_here` with your actual API key:
     ```
     OPENAI_API_KEY=sk-your-actual-key-here
     ```

## Step 4: Start the Server

Run the following command:

```bash
npm start
```

You should see:
```
Krogers to Table server running on port 3000
```

## Step 5: Open the App

Open your web browser and navigate to:
```
http://localhost:3000
```

You should see the "Krogers to Table" interface!

## Troubleshooting

- **Port already in use**: If port 3000 is taken, you can change it in `.env` by adding `PORT=3001` (or any available port)
- **OpenAI API errors**: Make sure your API key is correct and you have credits in your OpenAI account
- **Module not found errors**: Run `npm install` again to ensure all dependencies are installed

## Stopping the Server

Press `Ctrl+C` in the terminal where the server is running.

