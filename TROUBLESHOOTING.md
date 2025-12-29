# Troubleshooting Guide

## OpenAI API Quota/Billing Errors

### Error: "You exceeded your current quota, please check your plan and billing details"

This error means your OpenAI account has run out of credits or hit usage limits.

### Solutions:

1. **Check Your OpenAI Account Billing**
   - Go to https://platform.openai.com/account/billing
   - Sign in to your OpenAI account
   - Check your current usage and remaining credits

2. **Add Payment Method / Credits**
   - Go to https://platform.openai.com/account/billing/overview
   - Add a payment method if you haven't already
   - Add credits to your account (OpenAI requires pre-paid credits)
   - Wait a few minutes for the credits to be available

3. **Check Your Usage Limits**
   - Go to https://platform.openai.com/account/limits
   - Verify your rate limits and usage quotas
   - Some plans have monthly limits

4. **Free Tier Limitations**
   - If you're on a free tier, you may have limited credits
   - Consider upgrading to a paid plan for more usage

### Quick Check Steps:

1. Visit: https://platform.openai.com/account/billing
2. Look for:
   - Available credits/balance
   - Recent usage/charges
   - Payment method status

### After Adding Credits:

1. Wait 2-5 minutes for the system to update
2. Try your request again
3. The app should work normally once credits are available

### Alternative Solutions:

If you can't use OpenAI right now, you could:
- Use a different OpenAI API key (if you have another account)
- Wait until you can add credits
- Modify the app to use a different LLM provider (requires code changes)

---

## Other Common Errors

### Error: "Invalid API Key"
- Check that your `.env` file has the correct API key
- Make sure there are no extra spaces or quotes around the key
- Verify the key is active at https://platform.openai.com/api-keys

### Error: "Module not found"
- Run `npm install` again to ensure all dependencies are installed

### Error: "Port 3000 already in use"
- Change the PORT in your `.env` file to a different number (e.g., `PORT=3001`)
- Or stop the process using port 3000

