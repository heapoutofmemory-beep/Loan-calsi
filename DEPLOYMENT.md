# Deployment Guide - Free Hosting Options

## Option 1: Render.com (RECOMMENDED)

**Why Render?**
- Free tier includes Node.js hosting
- Free PostgreSQL/MongoDB included
- Easy GitHub integration
- SSL certificates included
- Generous free tier

### Backend Deployment on Render

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub
   - Authorize Render

3. **Deploy Backend**
   - Click **New +** → **Web Service**
   - Select your GitHub repo
   - Configuration:
     - **Name:** `loan-calculator-api`
     - **Runtime:** `Node`
     - **Build Command:** `npm install`
     - **Start Command:** `npm start` (or `node server.js`)
     - **Publish directory:** (leave blank)

4. **Add Environment Variables**
   - Environment tab
   - Add from backend/.env:
     ```
     PORT=10000
     NODE_ENV=production
     FIREBASE_PROJECT_ID=...
     FIREBASE_PRIVATE_KEY=...
     FIREBASE_CLIENT_EMAIL=...
     JWT_SECRET=...
     CORS_ORIGIN=https://your-frontend-url.vercel.app
     ```

5. **Get Your Backend URL**
   - After deployment: `https://loan-calculator-api.onrender.com`

### Frontend Deployment on Vercel

1. **Prepare Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Create Vercel Account**
   - Go to https://vercel.com
   - Sign up with GitHub

3. **Deploy Frontend**
   - Click **Add New** → **Project**
   - Import your repo
   - Framework: **Create React App**
   - Root Directory: `frontend/`
   - Environment Variables:
     ```
     REACT_APP_FIREBASE_API_KEY=...
     REACT_APP_FIREBASE_AUTH_DOMAIN=...
     REACT_APP_FIREBASE_PROJECT_ID=...
     REACT_APP_FIREBASE_STORAGE_BUCKET=...
     REACT_APP_FIREBASE_MESSAGING_SENDER_ID=...
     REACT_APP_FIREBASE_APP_ID=...
     REACT_APP_API_URL=https://loan-calculator-api.onrender.com/api
     ```
   - Click Deploy

## Option 2: GitHub Pages + Render

**GitHub Pages:** Free static hosting (React frontend only)
**Render:** Free Node.js hosting (backend)

### Deploy Frontend to GitHub Pages

1. **Update frontend package.json**
   ```json
   {
     "homepage": "https://yourusername.github.io/loan-calculator",
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d build"
     }
   }
   ```

2. **Install gh-pages**
   ```bash
   cd frontend
   npm install --save-dev gh-pages
   ```

3. **Deploy**
   ```bash
   npm run deploy
   ```

4. **Enable GitHub Pages**
   - GitHub Repo Settings → Pages
   - Source: `gh-pages` branch

5. **Update CORS on Render Backend**
   - Set `CORS_ORIGIN=https://yourusername.github.io`

## Option 3: Netlify + Render

**Frontend:** Netlify (drag & drop deployment)
**Backend:** Render

### Deploy Frontend to Netlify

1. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Create Netlify Account**
   - Go to https://netlify.com
   - Connect GitHub or Gitlab
   - Choose repo and deploy

3. **Add Environment Variables**
   - Settings → Build & Deploy → Environment
   - Add all REACT_APP_* variables

## Cost Comparison

| Service | Frontend | Backend | Total |
|---------|----------|---------|-------|
| **Render + Vercel** | Free | Free | $0 |
| **GitHub Pages + Render** | Free | Free | $0 |
| **Netlify + Render** | Free | Free | $0 |
| **Railway** | Free ($5 credit) | Free ($5 credit) | $0 (one-time) |

## Limitations on Free Tier

### Render (Free)
- Web service spins down after 15 min of inactivity
- Takes ~30 seconds to wake up
- 0.5 CPU, 512 MB RAM
- Good for development/testing

**Solution:** Use a pinger service:
```bash
# Keep your backend awake
# Use: https://cron-job.org or similar
# Ping your backend URL every 14 minutes
```

### Vercel (Free)
- Function execution: 12 seconds max
- Limited to 100 deployments/month
- 100 GB bandwidth/month
- Good for React SPA

### GitHub Pages (Free)
- Static files only
- 1 GB storage limit
- Perfect for React build

## Production Considerations

### Before Going Live

1. **Update CORS**
   - Set `CORS_ORIGIN` to your frontend URL
   - Remove localhost from production

2. **Update API URLs**
   - All frontend requests to production backend URL

3. **Environment Variables**
   - Never commit .env to git
   - Use hosting platform's secret management

4. **Enable HTTPS**
   - All platforms provide free SSL
   - Verify it's enabled

5. **Monitor Performance**
   - Use Render's logs
   - Check Vercel analytics

## Quick Start: Render + Vercel

```bash
# 1. Push to GitHub
git init
git add .
git commit -m "Initial"
git push origin main

# 2. Go to Render.com
# → New Web Service → Select repo → Deploy

# 3. Go to Vercel.com
# → Import project → Select frontend folder → Deploy

# 4. Add backend URL to Vercel frontend env vars:
# REACT_APP_API_URL=https://your-render-url.onrender.com/api

# 5. Add frontend URL to Render backend env vars:
# CORS_ORIGIN=https://your-vercel-url.vercel.app
```

## Troubleshooting Deployment

### "Cannot find module"
- Ensure node_modules is in .gitignore
- Add build script to package.json

### "CORS Error"
- Update CORS_ORIGIN env var
- Restart backend service

### "Slow Response"
- Free tier might spin down
- Use health check endpoint
- Consider paid tier for production

### "Firebase Error"
- Verify credentials in env vars
- Check firestore/storage are enabled
- Verify service account has permissions

## Next Steps

1. Choose hosting platform (Render + Vercel recommended)
2. Push code to GitHub
3. Create accounts on hosting platforms
4. Deploy following their dashboards
5. Set environment variables
6. Test API endpoints
7. Update CORS_ORIGIN in backend
8. Test Google login from deployed URL

See deployment-specific docs for more details.
