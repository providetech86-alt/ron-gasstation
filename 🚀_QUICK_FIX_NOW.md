# 🚀 QUICK FIX - Database Not Connected

**Database itself is WORKING** ✓  
But frontend can't reach it.

---

## ⚡ 3-Step Fix

### Step 1: Verify XAMPP is Running

**Open XAMPP Control Panel**

Check these have GREEN checkmarks:
- ✓ Apache (should be GREEN)
- ✓ MySQL (should be GREEN)

**If not green:**
- Click "Start" button for Apache
- Click "Start" button for MySQL
- Wait 5 seconds for them to fully start

**Test:** Open `http://localhost/phpmyadmin`
- Should show phpMyAdmin login page
- If not, Apache isn't running properly

---

### Step 2: Start React App

**Open Terminal/Command Prompt**

```bash
cd c:\xampp\htdocs\ron-gasstation\gasoline-station-app
npm run dev
```

**Wait until you see:**
```
✓ ready in X ms
  ➜  Local:   http://localhost:5173/
```

**Don't close the terminal!** Leave it running.

---

### Step 3: Test the Connection

**Open Browser**

Go to: `http://localhost:5173`

You should see: **LOGIN FORM**

Enter:
- Username: **admin2** (not admin!)
- Password: **password123**

Click: **[Login]**

---

## ✅ If It Works

You'll see:
- Dashboard with statistics
- All pages working
- Product Inventory showing products from database

**SUCCESS!** ✅

---

## ❌ If It Doesn't Work

### Check 1: Is Apache running?
```
Open: http://localhost/phpmyadmin
```
- Should show login page
- If blank or error: Apache not running
- **Fix:** Start Apache in XAMPP

### Check 2: Is React running?
```
Terminal should show "ready in X ms"
```
- If not, it crashed
- **Fix:** Run `npm run dev` again, check for errors

### Check 3: Check browser console
```
F12 → Console tab
```
Look for red errors. Tell me what they say.

### Check 4: Check network tab
```
F12 → Network tab → Click Login
```
Look for `/auth/login` request:
- Status 200 = Good
- Status 401 = Wrong password
- Status 500 = Server error
- Status 0/Error = Can't reach server

---

## 🆘 If Still Not Working

**Tell me:**
1. ✓ Are Apache and MySQL GREEN in XAMPP?
2. ✓ Does terminal show "ready in X ms"?
3. ✓ What's the exact error on login page?
4. ✓ What's in browser console (F12)?
5. ✓ What status code does network tab show?

---

## Default Credentials

If it asks for login:

```
Username: admin2
Password: password123
```

(or try "admin" if that doesn't work)

---

## Most Common Issues

### "Cannot GET /auth/user"
→ Apache not running
→ **Fix:** Click "Start" for Apache in XAMPP

### Blank page at http://localhost:5173
→ React not running  
→ **Fix:** Run `npm run dev` in terminal

### "Please login" after login attempt
→ Wrong credentials or session issue
→ **Fix:** Try admin2/password123, clear cookies (Ctrl+Shift+Delete)

### No response from backend
→ Browser can't reach server
→ **Fix:** Test http://localhost/phpmyadmin first

---

## Quick Test Command

Run this in terminal to verify database:

```bash
cd c:\xampp
.\mysql\bin\mysql -u root gasoline_station_db -e "SELECT COUNT(*) FROM users; SELECT COUNT(*) FROM products; SELECT COUNT(*) FROM product_inventory;"
```

Should show:
```
3 (users)
8 (products)
8 (product_inventory records)
```

---

## 📋 Checklist

- [ ] XAMPP Apache is GREEN
- [ ] XAMPP MySQL is GREEN
- [ ] `npm run dev` shows "ready in X ms"
- [ ] Can open `http://localhost:5173`
- [ ] Can see login form
- [ ] Can login with admin2/password123
- [ ] Can see dashboard
- [ ] Can see product inventory

---

**Once all checked → System is working!** 🎉

---

## Need More Help?

👉 Read: `DIAGNOSE_CONNECTION.md` for detailed debugging

---

