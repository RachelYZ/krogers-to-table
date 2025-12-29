# How to Edit the .env File

The `.env` file stores your OpenAI API key securely. Here are several ways to edit it:

## Method 1: Using Cursor's Built-in Editor (Easiest)

1. **Open the file in Cursor:**
   - In Cursor's file explorer (left sidebar), look for `.env` in the `krogers-to-table` folder
   - If you don't see it, it might be hidden (files starting with `.` are sometimes hidden)
   - You can also use Cursor's "Open File" command (Cmd+P on Mac, Ctrl+P on Windows/Linux) and type `.env`

2. **Edit the API key:**
   - Find the line that says: `OPENAI_API_KEY=your_api_key_here`
   - Replace `your_api_key_here` with your actual OpenAI API key
   - It should look like: `OPENAI_API_KEY=sk-abcdefghijklmnopqrstuvwxyz1234567890`
   - Save the file (Cmd+S on Mac, Ctrl+S on Windows/Linux)

## Method 2: Using Terminal (Command Line)

You can use any text editor in the terminal:

### Option A: Using `nano` (Beginner-friendly)
```bash
cd /Users/rachelzhang/krogers-to-table
nano .env
```
- Use arrow keys to navigate
- Edit the line: `OPENAI_API_KEY=your_api_key_here`
- Press `Ctrl+X` to exit
- Press `Y` to confirm saving
- Press `Enter` to confirm the filename

### Option B: Using `open` command (Mac - opens in default text editor)
```bash
cd /Users/rachelzhang/krogers-to-table
open -a TextEdit .env
```
Or open with Cursor:
```bash
open -a Cursor .env
```

### Option C: Using `code` command (if VS Code/Cursor CLI is installed)
```bash
cd /Users/rachelzhang/krogers-to-table
code .env
```
or
```bash
cursor .env
```

## Method 3: Using a Text Editor Application

1. Open Finder (Mac) or File Explorer (Windows)
2. Navigate to `/Users/rachelzhang/krogers-to-table/`
3. Right-click on `.env` file
4. Choose "Open With" → Select your preferred text editor (TextEdit, VS Code, etc.)
5. Edit the file and save

## What Your .env File Should Look Like

After editing, your `.env` file should contain something like this:

```
# OpenAI API Key
# Get your API key from: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-proj-abcdefghijklmnopqrstuvwxyz1234567890

# Server Port (optional, defaults to 3000)
PORT=3000
```

**Important Notes:**
- Keep your `.env` file private - never commit it to git (it's already in .gitignore)
- Your API key starts with `sk-` or `sk-proj-`
- Don't include quotes around the API key value
- Make sure there are no spaces around the `=` sign

## Getting Your OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Sign in or create an account
3. Click "Create new secret key"
4. Copy the key (you'll only see it once!)
5. Paste it into your `.env` file

