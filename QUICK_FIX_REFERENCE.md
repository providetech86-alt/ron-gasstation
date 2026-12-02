# ⚡ Quick Fix Reference - General Settings Blank Pages

## The Issue
Tabs showing in System Settings page but content is blank.

## The Three Fixes

### Fix #1: Backend Response Order ✅
**File**: `backend/controllers/SystemSettingsController.php`

**Change**: Response.success() parameter order
```php
// WRONG (line 53):
Response::success('Settings retrieved', $settings);

// CORRECT:
Response::success($settings, 'Settings retrieved');
```

**Apply to**: Lines 53, 131, 205, 293, 401, 474

---

### Fix #2: Frontend Fallback Values ✅
**File**: `gasoline-station-app/src/pages/SystemSettings.jsx`

**Change**: Add fallback operators to all inputs
```javascript
// WRONG:
<input value={generalSettings.app_name} />

// CORRECT:
<input value={generalSettings.app_name || ''} />
```

**Apply to**: ALL input/select/textarea elements (25+ fields)

---

### Fix #3: Initial State Defaults ✅
**File**: `gasoline-station-app/src/pages/SystemSettings.jsx`

**Change**: Initialize state with meaningful defaults
```javascript
// WRONG:
const [generalSettings, setGeneralSettings] = useState({
    app_name: '',
    timezone: '',
    // ... empty values
});

// CORRECT:
const [generalSettings, setGeneralSettings] = useState({
    app_name: 'Ron Gas Station',
    timezone: 'Asia/Manila',
    currency: 'PHP',
    // ... actual defaults
});
```

---

## Verification

✅ Tab 1 (General): Fields visible
✅ Tab 2 (Business): Fields visible  
✅ Tab 3 (Receipt): Fields visible
✅ Tab 4 (Loyalty): Fields visible
✅ Tab 5 (Audit Logs): Content visible

---

## If Still Broken

1. **Ctrl+Shift+Del** - Clear browser cache
2. **F12** → Console - Check for errors
3. Run: `http://localhost/ron-gasstation/backend/test-settings-api.php?endpoint=general`
