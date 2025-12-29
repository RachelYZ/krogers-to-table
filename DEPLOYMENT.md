# Deployment Guide - Krogers to Table

This guide covers several options for publishing your app so others can use it online.

## Prerequisites

Before deploying, make sure:
- Your app works locally (`npm start`)
- You have your OpenAI API key ready
- You have a GitHub account (for most hosting services)

---

## Option 1: Render (Recommended - Easy & Free)

**Best for:** Quick deployment with free tier

### Steps:

1. **Create a GitHub Repository**
   - Go to https://github.com/new
   - Create a new repository called `krogers-to-table`
   - Push your code:
     ```bash
     git init
     git add .
     git commit -m "Initial commit"
     git branch -M main
     git remote add origin https://github.com/YOUR_USERNAME/krogers-to-table.git
     git push -u origin main
     ```

2. **Deploy on Render**
   - Go to https://render.com and sign up
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure:
     - **Name:** krogers-to-table
     - **Environment:** Node
     - **Build Command:** `npm install`
     - **Start Command:** `npm start`
   - Add Environment Variable:
     - **Key:** `OPENAI_API_KEY`
     - **Value:** Your OpenAI API key
   - Click "Create Web Service"
   - Wait for deployment (5-10 minutes)

3. **Access Your App**
   - Your app will be available at: `https://krogers-to-table.onrender.com`

**Free Tier:** 750 hours/month, sleeps after 15 min inactivity (wakes on first request)

---

## Option 2: Railway (Recommended - Fast & Modern)

**Best for:** Fast deployments, good free tier, no sleeping

### Steps:

1. **Push to GitHub** (same as Render step 1)

2. **Deploy on Railway**
   - Go to https://railway.app and sign up with GitHub
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your `krogers-to-table` repository
   - Add Environment Variable:
     - Click on your project → "Variables" tab
     - Add: `OPENAI_API_KEY` = your API key
   - Railway auto-detects Node.js and runs `npm install` and `npm start`

3. **Access Your App**
   - Railway generates a URL like: `https://krogers-to-table-production.up.railway.app`
   - You can add a custom domain if desired

**Free Tier:** $5 credit/month (usually enough for small apps)

---

## Option 3: Replit

**Best for:** Easy setup, good for demos (as originally mentioned in README)

### Steps:

1. **Create a Repl**
   - Go to https://replit.com and sign up
   - Click "Create Repl"
   - Choose "Node.js" template
   - Name it "krogers-to-table"

2. **Upload Your Files**
   - Click the three dots (⋯) → "Upload folder"
   - Upload your entire `krogers-to-table` folder
   - Or copy-paste files directly

3. **Set Environment Variables**
   - Click the "Secrets" tab (lock icon) in the left sidebar
   - Add: `OPENAI_API_KEY` = your API key

4. **Run**
   - Click "Run" button
   - Replit will install dependencies and start the server
   - Your app will be available at a URL like: `https://krogers-to-table.YOUR_USERNAME.repl.co`

**Note:** Replit's free tier may have resource limits

---

## Option 4: Vercel

**Best for:** Frontend-heavy apps (requires code changes)

### Steps:

1. **Update package.json**
   - Add a `vercel.json` file (see below)
   - Vercel works best with serverless functions

2. **Deploy**
   - Install Vercel CLI: `npm i -g vercel`
   - Run: `vercel`
   - Add environment variable `OPENAI_API_KEY`
   - Follow prompts

**Note:** Requires refactoring to use Vercel's serverless functions format

---

## Option 5: Heroku (Paid, but reliable)

**Best for:** Traditional hosting (now requires paid plan)

### Steps:

1. **Install Heroku CLI**
   ```bash
   # Mac
   brew tap heroku/brew && brew install heroku
   
   # Windows: Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Create Procfile**
   Create a file named `Procfile` in the root:
   ```
   web: node server.js
   ```

3. **Deploy**
   ```bash
   heroku login
   heroku create krogers-to-table
   heroku config:set OPENAI_API_KEY=your_key_here
   git push heroku main
   ```

4. **Access**
   - Your app: `https://krogers-to-table.herokuapp.com`

**Note:** Heroku free tier was discontinued - requires paid plan ($7/month minimum)

---

## Quick Comparison

| Service | Free Tier | Ease of Use | Best For |
|---------|-----------|-------------|----------|
| **Render** | ✅ Yes (with limits) | ⭐⭐⭐⭐⭐ | General deployment |
| **Railway** | ✅ Yes ($5 credit) | ⭐⭐⭐⭐⭐ | Modern apps |
| **Replit** | ✅ Yes (limited) | ⭐⭐⭐⭐⭐ | Demos/learning |
| **Vercel** | ✅ Yes | ⭐⭐⭐ | Serverless apps |
| **Heroku** | ❌ Paid only | ⭐⭐⭐⭐ | Production apps |

---

## Recommended: Render or Railway

For easiest deployment, I recommend:
1. **Render** - if you want completely free (with sleep periods)
2. **Railway** - if you want better performance and no sleeping

Both are very easy to set up and work great with Node.js apps like this one.

---

## After Deployment

1. **Test your app** at the provided URL
2. **Share the link** with others
3. **Monitor usage** - OpenAI API costs money per request
4. **Set up usage limits** if needed (your app already has rate limiting built in)

---

## Important Notes

- **API Key Security:** Never commit your `.env` file to GitHub - use environment variables in the hosting platform
- **Costs:** OpenAI API usage will be charged to your account
- **Rate Limiting:** Your app has built-in rate limiting (10 requests/hour per IP) to prevent abuse
- **Monitoring:** Check your hosting platform's logs if the app isn't working

---

## Troubleshooting

**App won't start:**
- Check that `OPENAI_API_KEY` environment variable is set correctly
- Check the logs in your hosting platform
- Verify `npm install` runs successfully

**502/503 errors:**
- App might be starting up (wait a minute)
- Check that `PORT` is set correctly (many platforms use `process.env.PORT`)

**OpenAI errors:**
- Verify your API key is correct and has credits
- Check your OpenAI usage at https://platform.openai.com/usage

