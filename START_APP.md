# Quick Start Guide

## Prerequisites Check

Before starting, make sure:
- ✅ XAMPP is installed
- ✅ Apache is running (green in XAMPP Control Panel)
- ✅ MySQL is running (green in XAMPP Control Panel)
- ✅ Database is created and imported
- ✅ Node.js is installed

## Start the Application

### 1. Start Backend (Already running if Apache is on)
The backend PHP API runs through Apache/XAMPP automatically.

Test if backend is working:
- Open browser: `http://localhost/ron-gasstation/backend`
- You should see a JSON response

### 2. Start Frontend

Open Command Prompt or PowerShell in the project folder:

```bash
# Navigate to frontend folder
cd gasoline-station-app

# Start development server
npm run dev
```

### 3. Access Application

Once the server starts, open your browser:

**Frontend URL:** http://localhost:5173

**Default Login:**
- Username: `admin`
- Password: `password123`

## Stop the Application

### Stop Frontend
Press `Ctrl + C` in the terminal where npm dev server is running

### Stop Backend
Stop Apache and MySQL in XAMPP Control Panel (optional, but good practice)

## Development Workflow

1. Start XAMPP (Apache + MySQL)
2. Run `npm run dev` in the gasoline-station-app folder
3. Open http://localhost:5173
4. Make your changes
5. Browser will auto-reload (Hot Module Replacement)

## Common Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## File Watching

The development server watches for changes in:
- All `.jsx` files
- All `.css` files
- Configuration files

Changes will automatically reload the browser.

## Development Tips

1. Keep the terminal open to see errors and logs
2. Check browser console for frontend errors
3. Check XAMPP Apache logs for backend errors
4. Use React Developer Tools browser extension
5. Test with different user roles (admin, manager, cashier)

## Current Features (Phase 1)

✅ Authentication System
✅ Dashboard with Statistics
✅ Charts and Analytics
✅ Dark/Light Mode
✅ Responsive Design
✅ Role-based Access Control

## Coming in Phase 2

- Point of Sale (POS) Interface
- Fuel Sales Processing
- Product Sales Processing
- Transaction Management
- Receipt Printing

---

Enjoy developing! 🎉
