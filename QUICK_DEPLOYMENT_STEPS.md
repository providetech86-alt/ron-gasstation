# ⚡ Quick Deployment Steps - 15 Minutes

Follow these exact steps to deploy in ~15 minutes.

---

## Step 1: Create GitHub Repository (2 min)

```bash
# Navigate to project
cd c:\xampp\htdocs\ron-gasstation

# Initialize git if not done
git init
git config user.name "Your Name"
git config user.email "your.email@example.com"

# Add all files
git add .

# Create commit
git commit -m "Initial commit: Gasoline Station Management System Phase 3"
```

Then:
1. Go to https://github.com/new
2. Create repo: `ron-gasstation`
3. Run:
```bash
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ron-gasstation.git
git push -u origin main
```

✅ **Done:** Code is on GitHub

---

## Step 2: Create Supabase Database (5 min)

1. Go to https://supabase.com
2. Click **New Project**
3. Fill in:
   - Name: `gasoline-station`
   - Region: Pick closest to you
   - Password: Create strong password, **SAVE IT**
4. Click **Create new project**
5. Wait 2-3 minutes for provisioning

Once done:
1. Click **SQL Editor**
2. Click **New Query**
3. Open `database/schema.sql` from your project
4. Copy ALL content and paste in SQL Editor
5. Click **Run**
6. Wait for completion

Repeat with `database/seed.sql` for test data.

✅ **Done:** Database is ready

**Save this info:**
- Supabase Host: `Settings > Database > Connection string` (copy the host part)
- Username: `postgres` (default)
- Password: The one you created
- Database: `postgres`

---

## Step 3: Deploy Backend to Render (3 min)

1. Go to https://render.com
2. Click **New +** → **Web Service**
3. Connect your GitHub repo `ron-gasstation`
4. Configure:
   - **Name:** `ron-gasstation-api`
   - **Environment:** `PHP`
   - **Build Command:** Leave empty
   - **Start Command:** Leave empty
   - **Root Directory:** `backend`
5. Click **Create Web Service**

While it deploys, add Environment Variables:
1. Go to **Environment** tab
2. Add these (use your Supabase info):
   ```
   DB_HOST=your-supabase-host.supabase.co
   DB_PORT=5432
   DB_NAME=postgres
   DB_USER=postgres
   DB_PASSWORD=your-supabase-password
   CORS_ORIGINS=https://your-vercel-app.vercel.app
   ENV=production
   ```

✅ **Done:** Backend is deployed
**Get your URL:** Copy from `Render dashboard > your service > URL`

---

## Step 4: Deploy Frontend to Vercel (3 min)

1. Go to https://vercel.com
2. Click **Add New +** → **Project**
3. Import from GitHub: Select `ron-gasstation`
4. Configure:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `gasoline-station-app`
5. Add Environment Variable:
   ```
   VITE_API_URL = https://your-render-backend-url.onrender.com
   ```
6. Click **Deploy**

Wait 1-2 minutes for deployment.

✅ **Done:** Frontend is deployed
**Get your URL:** You'll see it after deployment completes

---

## Step 5: Update Configurations (2 min)

### Update Render CORS

1. Go back to Render dashboard
2. Find your API service
3. Go to **Environment**
4. Update `CORS_ORIGINS`:
   ```
   CORS_ORIGINS=https://your-vercel-url.vercel.app
   ```
5. Click **Save** (auto redeploy happens)

### Push Config to GitHub

```bash
cd c:\xampp\htdocs\ron-gasstation

# Make sure vercel.json and render.yaml are added
git add vercel.json render.yaml .gitignore backend/.env.example

# Commit
git commit -m "Add deployment configurations"

# Push
git push origin main
```

---

## Step 6: Test Your Deployment (1 min)

Open your Vercel URL in browser:
```
https://your-vercel-project.vercel.app
```

Try logging in:
- Username: `admin`
- Password: `password123`

**If login works:**
✅ **You're LIVE!** 🎉

**If login fails:**
See "Troubleshooting" section below

---

## 🎯 Your Production URLs

Replace with actual values after deployment:

| Component | URL |
|-----------|-----|
| **Frontend** | https://your-vercel-project.vercel.app |
| **Backend API** | https://ron-gasstation-api.onrender.com |
| **Database** | Supabase Console |
| **GitHub** | https://github.com/YOUR_USERNAME/ron-gasstation |

---

## 🆘 Troubleshooting

### "Cannot connect to database" error

**Check:**
1. Supabase Status Page - Make sure it's not down
2. Database credentials - Verify in Render Environment Variables
3. Connection string - Make sure host has `.supabase.co` domain

**Fix:**
```bash
# In Render dashboard:
# 1. Go to Environment tab
# 2. Update each variable carefully
# 3. Click Save
# 4. Wait 2-3 minutes for auto-redeploy
```

### "CORS error" in browser console

**Solution:**
1. Get your exact Vercel URL (e.g., `https://my-app-123.vercel.app`)
2. Go to Render → Environment Variables
3. Update `CORS_ORIGINS` to that exact URL
4. Save and wait for redeploy

### Frontend loads but can't login

**Check:**
1. Browser console for errors (F12)
2. Network tab to see API calls
3. Verify backend is running on Render (check logs)

**Common causes:**
- Database not migrated properly
- Wrong credentials in environment
- API URL is incorrect in frontend config

### "Bad Gateway" error on Render

**Solution:**
1. Go to Render dashboard
2. Find your service
3. Click **Redeploy**
4. Wait 5 minutes
5. Try again

---

## 📊 Deployment Checklist

- [ ] Code pushed to GitHub
- [ ] Supabase project created
- [ ] Database schema imported
- [ ] Render API deployed
- [ ] Vercel frontend deployed
- [ ] Environment variables set
- [ ] CORS configured
- [ ] Login works
- [ ] Dashboard displays data
- [ ] All pages accessible

---

## 🔄 Making Updates

After this initial deployment, to push updates:

1. **Make code changes locally**
2. **Test locally:** `npm run dev` in `gasoline-station-app`
3. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Your message"
   git push origin main
   ```
4. **Vercel auto-deploys** (watch dashboard)
5. **Render auto-deploys** if configured

---

## 📞 Support Resources

- **Vercel Docs:** https://vercel.com/docs
- **Render Docs:** https://render.com/docs
- **Supabase Docs:** https://supabase.com/docs

---

## ✨ You Did It!

Your application is now live on the internet! 🎉

**Next Steps:**
1. Set up custom domain (if you have one)
2. Set up monitoring/alerts
3. Plan regular database backups
4. Document any custom configurations
5. Train team on deployment process

---

**Version:** 1.0  
**Last Updated:** December 2026  
**Difficulty:** Beginner-Friendly ✅
