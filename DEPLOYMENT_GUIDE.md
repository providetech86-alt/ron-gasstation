# 🚀 Deployment Guide - Vercel + Supabase + GitHub

This guide will walk you through deploying your Gasoline Station Management System to production using:
- **Frontend:** Vercel (React/Vite)
- **Database:** Supabase (PostgreSQL)
- **Backend API:** Render or Railway (PHP)
- **Code Repository:** GitHub

---

## 📋 Prerequisites

Before starting, ensure you have:
1. **GitHub Account** - https://github.com
2. **Vercel Account** - https://vercel.com (sign up with GitHub)
3. **Supabase Account** - https://supabase.com (sign up with GitHub)
4. **Render or Railway Account** - For hosting PHP backend
5. **Git installed** - https://git-scm.com
6. **Node.js installed** - v18+ required

---

## 🔧 Phase 1: Prepare Your Project

### 1.1 Check Your Directory Structure

```
ron-gasstation/
├── gasoline-station-app/     (React frontend)
├── backend/                  (PHP backend)
├── database/                 (SQL files)
└── ...other files
```

### 1.2 Ensure Git is Initialized

Open terminal in `ron-gasstation` directory:

```bash
cd c:\xampp\htdocs\ron-gasstation
git init
```

---

## 📦 Phase 2: Set Up GitHub Repository

### 2.1 Create GitHub Repository

1. Go to https://github.com/new
2. Create repository named: `ron-gasstation`
3. Choose **Public** or **Private** (your preference)
4. Click **Create repository**
5. **Do NOT initialize with README** (we'll push existing project)

### 2.2 Push Code to GitHub

In your project directory, run:

```bash
# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Gasoline Station Management System Phase 3"

# Add remote repository
git remote add origin https://github.com/YOUR_USERNAME/ron-gasstation.git

# Push to GitHub (replace 'main' if your default branch is different)
git branch -M main
git push -u origin main
```

**Note:** You may be prompted for GitHub credentials. Use Personal Access Token if 2FA is enabled:
- Go to https://github.com/settings/tokens
- Generate new token with `repo` scope
- Use token as password

### 2.3 Verify on GitHub

Visit: `https://github.com/YOUR_USERNAME/ron-gasstation`

You should see all your files pushed successfully.

---

## 🗄️ Phase 3: Set Up Supabase Database

Supabase is a PostgreSQL database service. We need to migrate from MySQL to PostgreSQL.

### 3.1 Create Supabase Project

1. Go to https://supabase.com
2. Sign in with GitHub
3. Click **New Project**
4. Configure:
   - **Name:** `gasoline-station`
   - **Region:** Closest to your location
   - **Password:** Create strong password (save it!)
5. Click **Create new project** (wait 2-3 minutes)

### 3.2 Get Connection Details

Once created:
1. Go to **Settings → Database**
2. Copy connection string (looks like: `postgresql://user:password@host/dbname`)
3. Save this for later

### 3.3 Create Database Schema

1. In Supabase, go to **SQL Editor**
2. Click **New Query**
3. Copy and paste the SQL from `database/schema.sql`
4. Click **Run**
5. Repeat with `database/seed.sql` for test data

**Important:** You may need to adjust SQL syntax for PostgreSQL compatibility:
- Remove backticks ``` ` ```, use double quotes instead
- Change `AUTO_INCREMENT` to `SERIAL`
- Change `utf8mb4` to `UTF8`

---

## 🌐 Phase 4: Prepare Backend for Deployment

### 4.1 Convert PHP Database Config

Create a new file: `backend/config/database-prod.php`

```php
<?php
class Database {
    private $host;
    private $db_name;
    private $username;
    private $password;
    private $conn;

    public function connect() {
        $this->host = getenv('DB_HOST') ?: 'localhost';
        $this->db_name = getenv('DB_NAME') ?: 'gasoline_station_db';
        $this->username = getenv('DB_USER') ?: 'root';
        $this->password = getenv('DB_PASSWORD') ?: '';
        
        $dsn = 'pgsql:host=' . $this->host . ';port=5432;dbname=' . $this->db_name;
        
        try {
            $this->conn = new PDO($dsn, $this->username, $this->password);
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch(PDOException $e) {
            echo 'Connection Error: ' . $e->getMessage();
            return null;
        }

        return $this->conn;
    }
}
?>
```

### 4.2 Create Environment Configuration

Create: `backend/.env.example`

```
DB_HOST=your-supabase-host.supabase.co
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=your-supabase-password
CORS_ORIGINS=https://your-vercel-domain.vercel.app,http://localhost:5173
API_URL=https://your-backend-domain.com/api
```

### 4.3 Update CORS Configuration

Update: `backend/config/cors.php`

```php
<?php
$allowed_origins = explode(',', getenv('CORS_ORIGINS'));
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
    header("Access-Control-Allow-Credentials: true");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization");
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}
?>
```

---

## 🚀 Phase 5: Deploy Backend to Render

### 5.1 Create Render Account & App

1. Go to https://render.com
2. Sign up with GitHub
3. Click **New +** → **Web Service**
4. Connect your GitHub repository
5. Configure:
   - **Name:** `ron-gasstation-api`
   - **Environment:** `PHP`
   - **Build Command:** `composer install` (if using composer)
   - **Start Command:** Leave blank (Render handles PHP)
   - **Root Directory:** `backend`

### 5.2 Add Environment Variables

In Render dashboard:
1. Go to your service → **Environment**
2. Add these variables:
   ```
   DB_HOST=your-supabase-host.supabase.co
   DB_PORT=5432
   DB_NAME=postgres
   DB_USER=postgres
   DB_PASSWORD=your-supabase-password
   CORS_ORIGINS=https://your-vercel-domain.vercel.app,https://your-domain.com
   ```

### 5.3 Deploy

1. Click **Create Web Service**
2. Render will automatically deploy
3. Get your API URL: `https://ron-gasstation-api.onrender.com`

---

## 🎨 Phase 6: Deploy Frontend to Vercel

### 6.1 Create Vercel Project

1. Go to https://vercel.com
2. Click **New Project**
3. Import from GitHub: Select `ron-gasstation`
4. Configure:
   - **Framework:** `Vite`
   - **Root Directory:** `gasoline-station-app`

### 6.2 Add Environment Variables

In Vercel project settings:
1. Go to **Settings → Environment Variables**
2. Add:
   ```
   VITE_API_URL=https://ron-gasstation-api.onrender.com
   ```

### 6.3 Update Frontend API Config

Edit: `gasoline-station-app/src/context/AuthContext.jsx`

```javascript
// Use environment variable
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost/backend';
```

### 6.4 Deploy

1. Vercel automatically deploys when you push to GitHub
2. Or click **Deploy** button manually
3. Get your frontend URL: `https://your-project-name.vercel.app`

---

## 🔗 Phase 7: Connect Everything

### 7.1 Update Backend CORS

In Render dashboard for your API:
1. Go to **Environment Variables**
2. Update `CORS_ORIGINS` with Vercel URL:
   ```
   https://your-vercel-project.vercel.app
   ```

### 7.2 Test API Connection

Visit in browser:
```
https://your-vercel-project.vercel.app/login
```

Try logging in with credentials to verify connection.

---

## 📝 Phase 8: Set Up Custom Domain (Optional)

### 8.1 Connect Domain to Vercel

1. Go to Vercel Project → **Settings → Domains**
2. Add your domain
3. Follow DNS configuration steps
4. Update CORS in backend accordingly

### 8.2 Connect Domain to Render

1. Go to Render service → **Settings → Custom Domains**
2. Add your domain
3. Update DNS records as instructed

---

## 🧪 Phase 9: Testing & Verification

### Checklist:

- [ ] Repository pushed to GitHub
- [ ] Supabase project created with database
- [ ] Backend deployed to Render
- [ ] Frontend deployed to Vercel
- [ ] Environment variables configured
- [ ] CORS settings updated
- [ ] API endpoints responding
- [ ] Login works in production
- [ ] Dashboard loads correctly
- [ ] Data persists in Supabase

### Test Endpoints:

```bash
# Test API health
curl https://ron-gasstation-api.onrender.com/health

# Test login
curl -X POST https://ron-gasstation-api.onrender.com/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'
```

---

## 🔐 Security Checklist

- [ ] Never commit `.env` files
- [ ] Use `.gitignore` for sensitive files
- [ ] Enable HTTPS everywhere
- [ ] Use strong Supabase passwords
- [ ] Rotate API keys regularly
- [ ] Enable Render/Vercel environment protection
- [ ] Set up GitHub branch protection
- [ ] Review CORS origins carefully

---

## 📊 Monitoring & Maintenance

### Monitor Logs:

**Render (Backend):**
- Dashboard → Logs tab

**Vercel (Frontend):**
- Dashboard → Deployments → Logs

**Supabase (Database):**
- Dashboard → Database → Logs

### Database Backups:

Supabase automatically backs up daily. Access via:
- Dashboard → Settings → Backups

---

## 🆘 Troubleshooting

### "CORS Error" in Console

**Solution:**
1. Check `CORS_ORIGINS` in Render environment variables
2. Verify frontend domain is included
3. Clear browser cache

### "Cannot Connect to Database"

**Solution:**
1. Verify Supabase project is running
2. Check connection string in `.env`
3. Verify network/firewall rules

### "API Returns 404"

**Solution:**
1. Check Render deployment logs
2. Verify backend directory structure
3. Test endpoint locally first

### Frontend Won't Build

**Solution:**
1. Check Node version (need v18+)
2. Verify `vite.config.js` is correct
3. Check `package.json` dependencies

---

## 📚 Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Render Documentation](https://render.com/docs)
- [GitHub Actions](https://github.com/features/actions)

---

## 🎉 You're Live!

Your application is now deployed to production!

**Live URLs:**
- 🌐 Frontend: `https://your-vercel-project.vercel.app`
- 🔌 API: `https://ron-gasstation-api.onrender.com`
- 🗄️ Database: Supabase Console

---

**Next Steps:**
1. Set up automatic deployments
2. Enable monitoring and alerts
3. Plan database migrations strategy
4. Set up CI/CD pipeline
5. Monitor performance and optimize

---

**Version:** 1.0.0
**Last Updated:** December 2026
**Status:** Ready for Production
