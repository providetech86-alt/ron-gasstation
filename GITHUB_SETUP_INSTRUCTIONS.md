# 🐙 GitHub Setup Instructions

Follow these exact steps to push your code to GitHub.

---

## Step 1: Initialize Git Repository

Open PowerShell in your project directory and run:

```powershell
cd c:\xampp\htdocs\ron-gasstation
git init
```

This creates a `.git` folder (you won't see it, it's hidden).

---

## Step 2: Configure Git (First Time Only)

```powershell
git config user.name "Your Full Name"
git config user.email "your.email@example.com"
```

Replace with your actual name and email.

---

## Step 3: Add All Files

```powershell
git add .
```

This stages all files for commit.

---

## Step 4: Create Initial Commit

```powershell
git commit -m "Initial commit: Gasoline Station Management System Phase 3"
```

This creates your first commit.

---

## Step 5: Create GitHub Repository

1. Go to https://github.com/new
2. Fill in:
   - **Repository name:** `ron-gasstation`
   - **Description:** `Gasoline Station Management System`
   - **Visibility:** `Public` (or Private if you prefer)
   - **Initialize with README:** `No` (leave unchecked)
3. Click **Create repository**
4. You'll see instructions - follow the "push an existing repository" section

---

## Step 6: Link Local Repository to GitHub

Replace `YOUR_USERNAME` with your actual GitHub username:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/ron-gasstation.git
git branch -M main
git push -u origin main
```

**If prompted for credentials:**
- Username: Your GitHub username
- Password: Your GitHub password (or Personal Access Token if 2FA enabled)

---

## Step 7: Verify Push Was Successful

Visit: `https://github.com/YOUR_USERNAME/ron-gasstation`

You should see all your files there!

---

## 🔐 If 2FA is Enabled on Your GitHub Account

If you get authentication errors:

1. Go to https://github.com/settings/tokens
2. Click **Generate new token (classic)**
3. Select scopes: `repo`
4. Click **Generate token**
5. Copy the token (you won't see it again!)
6. When git asks for password, paste the token

---

## ✅ Common Git Commands After Setup

```powershell
# Check what changed
git status

# See commit history
git log

# Make changes and push them
git add .
git commit -m "Description of changes"
git push origin main

# Pull latest changes
git pull origin main

# Create new branch
git checkout -b feature-name

# Switch branches
git checkout main

# Delete local branch
git branch -d feature-name
```

---

## 🆘 If Something Goes Wrong

### "fatal: not a git repository"
Solution: Run `git init` first

### "error: src refspec main does not match any"
Solution: Run `git commit -m "message"` first to create a commit

### "ERROR: Permission denied (publickey)"
Solution: Use HTTPS URLs instead of SSH, or set up SSH keys

### "Couldn't authenticate you"
Solution: Use Personal Access Token instead of password (see 2FA section)

---

## 📝 After Git is Set Up

### Automatic Deployment
Now when you push to GitHub, Vercel and Render will automatically:
1. See the changes
2. Build your app
3. Deploy to production
4. No manual steps needed!

### Making Updates After Deployment

```powershell
# 1. Make code changes
# 2. Test locally: npm run dev

# 3. Push to GitHub
git add .
git commit -m "Description of what changed"
git push origin main

# 4. Vercel & Render auto-deploy!
```

---

## 🎯 Next Steps

After successfully pushing to GitHub:

1. ✅ GitHub setup complete
2. → Follow `QUICK_DEPLOYMENT_STEPS.md`
3. → Create Supabase database
4. → Deploy backend to Render
5. → Deploy frontend to Vercel
6. → You're LIVE!

---

**Version:** 1.0  
**Status:** Ready to Use
