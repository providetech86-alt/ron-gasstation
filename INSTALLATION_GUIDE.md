# Installation Guide - Gasoline Station Management System

This guide will help you set up the Gasoline Station Management System on your local machine using XAMPP.

## Step-by-Step Installation

### Step 1: Install XAMPP

1. Download XAMPP from https://www.apachefriends.org/
2. Install XAMPP (make sure to install Apache, MySQL, and PHP)
3. Start Apache and MySQL from the XAMPP Control Panel

### Step 2: Setup Database

1. Open your browser and go to `http://localhost/phpmyadmin`
2. Click on "New" to create a new database
3. Database name: `gasoline_station_db`
4. Collation: `utf8mb4_unicode_ci`
5. Click "Create"

### Step 3: Import Database Schema

**Option 1: Using phpMyAdmin**
1. Select the `gasoline_station_db` database
2. Click on the "Import" tab
3. Click "Choose File" and select `database/schema.sql`
4. Click "Go" at the bottom
5. Wait for success message
6. Repeat for `database/seed.sql`

**Option 2: Using Command Line**
```bash
# Navigate to MySQL bin directory
cd C:\xampp\mysql\bin

# Import schema
mysql -u root -p gasoline_station_db < "C:\xampp\htdocs\ron-gasstation\database\schema.sql"

# Import seed data
mysql -u root -p gasoline_station_db < "C:\xampp\htdocs\ron-gasstation\database\seed.sql"
```

### Step 4: Setup Backend (PHP API)

1. The backend folder should already be in `C:\xampp\htdocs\ron-gasstation\backend`
2. Test if Apache is working by visiting: `http://localhost`
3. Test the API: `http://localhost/ron-gasstation/backend` or `http://localhost/backend`

**Important:** Adjust the API URL based on your XAMPP folder structure

### Step 5: Configure Backend

1. Open `backend/config/database.php`
2. Update if your MySQL settings are different:
```php
private $host = 'localhost';
private $db_name = 'gasoline_station_db';
private $username = 'root';
private $password = ''; // Add password if you set one
```

### Step 6: Setup Frontend (React App)

1. Open Command Prompt or PowerShell
2. Navigate to the frontend directory:
```bash
cd C:\xampp\htdocs\ron-gasstation\gasoline-station-app
```

3. Install dependencies (if you haven't already):
```bash
npm install
```

4. Update API URL in `src/context/AuthContext.jsx`:
```javascript
// If backend is at http://localhost/backend
const API_URL = 'http://localhost/backend';

// Or if backend is at http://localhost/ron-gasstation/backend
const API_URL = 'http://localhost/ron-gasstation/backend';
```

5. Start the development server:
```bash
npm run dev
```

### Step 7: Access the Application

1. Frontend: Open browser and go to `http://localhost:5173`
2. Login with default credentials:
   - Username: `admin`
   - Password: `password123`

## Troubleshooting

### Issue: Cannot connect to database

**Solution:**
1. Make sure MySQL is running in XAMPP Control Panel
2. Verify database name is `gasoline_station_db`
3. Check username and password in `backend/config/database.php`

### Issue: 404 Not Found on API calls

**Solution:**
1. Make sure Apache is running
2. Check if `.htaccess` file exists in backend folder
3. Enable mod_rewrite in Apache:
   - Open `C:\xampp\apache\conf\httpd.conf`
   - Find `#LoadModule rewrite_module modules/mod_rewrite.so`
   - Remove the `#` to uncomment it
   - Restart Apache

### Issue: CORS errors in browser console

**Solution:**
1. The `backend/config/cors.php` should handle this
2. Make sure it's included in `backend/index.php`
3. Clear browser cache

### Issue: Session not persisting

**Solution:**
1. Make sure you're using `withCredentials: true` in axios calls
2. Check if cookies are enabled in browser
3. Verify session configuration in PHP

### Issue: npm install fails

**Solution:**
1. Make sure Node.js is installed (v18 or higher)
2. Delete `node_modules` folder and `package-lock.json`
3. Run `npm install` again
4. If still fails, try `npm install --legacy-peer-deps`

### Issue: Tailwind styles not working

**Solution:**
1. Make sure `tailwind.config.js` and `postcss.config.js` exist
2. Verify `@tailwind` directives in `src/index.css`
3. Restart the development server

## Verification Checklist

✅ XAMPP installed and Apache + MySQL running
✅ Database `gasoline_station_db` created
✅ Schema and seed data imported successfully
✅ Backend accessible at `http://localhost/backend` (or appropriate URL)
✅ Node.js and npm installed
✅ Frontend dependencies installed
✅ Frontend running at `http://localhost:5173`
✅ Can login with default credentials
✅ Dashboard shows statistics and charts
✅ Dark mode toggle works
✅ Sidebar navigation works

## Default System Users

| Role | Username | Password | Access Level |
|------|----------|----------|--------------|
| Administrator | admin | password123 | Full system access |
| Manager | manager | password123 | View and manage operations |
| Cashier | cashier1 | password123 | POS and basic functions |
| Cashier | cashier2 | password123 | POS and basic functions |

## Next Steps

After successful installation:

1. ✅ Login to the system
2. ✅ Explore the dashboard
3. ✅ Check different user roles by logging in with different accounts
4. ✅ Test dark mode functionality
5. ✅ Navigate through different menu items
6. Wait for Phase 2 development (POS module)

## Production Deployment Notes

For production deployment, you'll need to:

1. Build the React app:
```bash
npm run build
```

2. Copy `dist` folder contents to Apache document root
3. Update API URL to production server
4. Set strong database password
5. Enable HTTPS
6. Configure proper PHP session settings
7. Set up database backups
8. Configure error logging
9. Disable PHP error display
10. Set proper file permissions

## Getting Help

If you encounter issues:

1. Check this troubleshooting section
2. Review browser console for errors
3. Check Apache error logs: `C:\xampp\apache\logs\error.log`
4. Check PHP error logs
5. Verify all prerequisites are installed

## Important Security Notes

⚠️ **For Development Only:**
- Default passwords are weak - change them in production
- CORS is set to allow all origins - restrict in production
- Error messages show detailed information - disable in production
- Database has default credentials - secure them in production

---

**Happy Coding! 🚀**
