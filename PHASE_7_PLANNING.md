# 📋 Phase 7: User & System Management - Planning

**Phase:** 7 of 9  
**Status:** Planning  
**Complexity:** High  
**Duration:** 2 weeks  
**Priority:** High - System Foundation  

---

## 🎯 Phase 7 Overview

Build comprehensive **User & System Management** features that enable:
- Multi-user administration
- Role management
- System configuration
- Audit logging & tracking
- Security controls
- Settings management

---

## 📊 Features to Implement

### 1. User Management
**Functionality:**
- Create new user accounts
- Edit user profiles
- Deactivate/activate users
- Assign roles
- Change user passwords
- View user activity

**Database:**
- users table (existing, needs enhancement)
- User activation/deactivation
- Password history (optional)

**API Endpoints (10+):**
```
GET /users - List all users
GET /users/:id - Get user details
POST /users - Create new user
PUT /users/:id - Update user
DELETE /users/:id - Soft delete user
PATCH /users/:id/status - Activate/deactivate
PATCH /users/:id/password - Change password
GET /users/:id/activity - User activity log
POST /users/:id/reset-password - Reset password
GET /users/search - Search users
```

**Features:**
- User list with pagination
- Search/filter by role, status, branch
- Bulk actions (activate, deactivate, delete)
- Password reset functionality
- User profile editor
- Activity tracking

---

### 2. Role Management
**Functionality:**
- Create custom roles
- Edit role permissions
- Delete roles
- Assign permissions
- View role details

**Database:**
- roles table (existing, needs enhancement)
- role_permissions table (new)

**API Endpoints (8+):**
```
GET /roles - List all roles
GET /roles/:id - Get role details
POST /roles - Create new role
PUT /roles/:id - Update role
DELETE /roles/:id - Delete role
GET /roles/:id/permissions - Get role permissions
PUT /roles/:id/permissions - Update permissions
GET /permissions - List all available permissions
```

**Features:**
- Role CRUD operations
- Permission assignment matrix
- Pre-defined roles (Admin, Manager, Cashier)
- Custom role creation
- Role-based access control
- Permission inheritance

---

### 3. System Settings
**Functionality:**
- General system configuration
- Locale & timezone settings
- Currency configuration
- Email settings
- Backup configuration
- System preferences

**Database:**
- system_settings table (new or use JSON)

**API Endpoints (6+):**
```
GET /settings - Get all settings
GET /settings/:category - Get settings by category
PUT /settings/:key - Update setting
GET /settings/general - General settings
GET /settings/email - Email settings
GET /settings/security - Security settings
```

**Settings Categories:**
- General (Company name, logo, timezone)
- Localization (Language, currency, date format)
- Email (SMTP config, email templates)
- Security (Session timeout, password policy)
- Backup (Schedule, retention)
- API (Rate limiting, logging)

---

### 4. Audit Logging
**Functionality:**
- Log all system activities
- Track user actions
- Monitor data changes
- Security event logging
- Audit trail reports

**Database:**
- audit_logs table (new or enhance)

**API Endpoints (4+):**
```
GET /audit-logs - List audit logs
GET /audit-logs/:id - Get log details
GET /audit-logs/user/:userId - User activity
GET /audit-logs/report - Generate report
```

**Log Types:**
- User login/logout
- User CRUD operations
- Role changes
- Settings changes
- Sales transactions
- Inventory changes
- Data deletions

---

### 5. Security Management
**Functionality:**
- Password policy enforcement
- Login history
- Session management
- IP whitelist (optional)
- Two-factor authentication (future)
- Secure password reset

**Security Features:**
- Minimum password length
- Password complexity requirements
- Password expiration (optional)
- Account lockout on failed attempts
- Session timeout
- Secure token generation

---

## 🗄️ Database Schema Changes

### New Tables

#### role_permissions
```sql
CREATE TABLE role_permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_id INT NOT NULL,
    permission_name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    UNIQUE KEY unique_role_permission (role_id, permission_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### system_settings
```sql
CREATE TABLE system_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value LONGTEXT,
    setting_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
    category VARCHAR(50),
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### audit_logs (enhanced)
```sql
CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action_type VARCHAR(50) NOT NULL,
    table_name VARCHAR(100),
    record_id INT,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_action_type (action_type),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### Enhanced Tables

#### users table additions
- last_login (existing)
- login_attempts INT
- last_password_change DATETIME
- password_reset_token VARCHAR(255)
- password_reset_expiry DATETIME

---

## 🛠️ Backend Implementation

### New Controllers

#### UserController.php
- getUserList() - Paginated list with filters
- getUserById() - Get user details
- createUser() - Create new user
- updateUser() - Update user info
- deactivateUser() - Soft delete
- activateUser() - Reactivate
- changePassword() - Change own password
- resetPassword() - Admin password reset
- getUserActivity() - Activity log

#### RoleController.php
- getRoleList() - All roles
- getRoleById() - Role details
- createRole() - Create custom role
- updateRole() - Update role
- deleteRole() - Delete role
- getRolePermissions() - Get permissions
- updateRolePermissions() - Assign permissions

#### SettingsController.php
- getSettings() - Get all settings
- getSettingsByCategory() - Filtered settings
- updateSetting() - Update single setting
- getGeneralSettings() - General config
- updateGeneralSettings() - Update general

#### AuditController.php
- getAuditLogs() - Audit log list
- getAuditLogById() - Log details
- getUserActivityLog() - User activity
- generateAuditReport() - Audit report
- exportAuditLog() - Export logs

---

## 🎨 Frontend Implementation

### Pages to Build (5)

#### 1. Users Management Page
**Route:** `/users`  
**Access:** Admin only  

**Components:**
- User list table (with pagination)
- User search/filter
- Create user button
- Edit user modal
- Bulk actions
- User status toggle
- Delete confirmation
- User detail view

**Features:**
- Add new user
- Edit user info
- Change password
- Deactivate/activate
- Bulk operations
- Search & filter
- Export user list

#### 2. Roles Management Page
**Route:** `/roles`  
**Access:** Admin only  

**Components:**
- Role list
- Create role button
- Edit role modal
- Permission matrix
- Pre-defined roles
- Custom roles
- Delete confirmation

**Features:**
- Create custom roles
- Edit role permissions
- Assign/revoke permissions
- Delete roles
- View permission summary
- Role cloning

#### 3. System Settings Page
**Route:** `/settings`  
**Access:** Admin only  

**Components:**
- Settings form
- Tabbed interface (General, Email, Security)
- Input fields
- Save button
- Reset to defaults
- Settings search

**Features:**
- Configure system settings
- Email configuration
- Security policies
- Locale settings
- Timezone selection
- Logo upload

#### 4. Audit Logs Page
**Route:** `/audit-logs`  
**Access:** Admin only  

**Components:**
- Audit log table
- Filter by user/action
- Date range filter
- Log detail modal
- Export button
- Clear logs (caution)

**Features:**
- View audit history
- Filter by user/action
- Search logs
- View details
- Export logs
- Clear old logs

#### 5. User Activity Page
**Route:** `/users/:id/activity`  
**Access:** Admin only  

**Components:**
- Activity timeline
- Action list
- Filter options
- Detail modal

**Features:**
- View user activity
- Track user actions
- Filter by date/action
- Export activity

---

## 📊 Workflow Examples

### Create User Flow
```
Admin clicks "Add User"
    ↓
Modal opens (form)
    ↓
Admin fills form
    ↓
Submit → Validation
    ↓
API POST /users
    ↓
User created in DB
    ↓
Audit log created
    ↓
Success message
    ↓
List refreshes
```

### Change Password Flow
```
User clicks "Change Password"
    ↓
Modal opens
    ↓
Enter old password, new password
    ↓
API PATCH /users/:id/password
    ↓
Validate old password
    ↓
Hash new password
    ↓
Update DB
    ↓
Audit log
    ↓
Success & redirect to login
```

### Update Settings Flow
```
Admin opens Settings
    ↓
Loads current settings
    ↓
Admin modifies values
    ↓
Clicks Save
    ↓
Validation
    ↓
API PUT /settings/:key
    ↓
Update in DB
    ↓
Clear cache
    ↓
Audit log
    ↓
Success message
```

---

## 🔐 Security Considerations

### Password Security
- Minimum 8 characters
- Require uppercase, lowercase, number
- Hash with bcrypt
- Never display in logs
- Secure reset token (12+ char random)

### Session Security
- Session timeout (30 min inactivity)
- Secure session cookies
- HTTPS only (production)
- Same-site cookie policy

### Audit Trail
- Log all admin actions
- Track data changes (old/new values)
- IP address tracking
- User agent logging
- Tamper-proof logs

### Access Control
- Role-based access
- Permission checks
- Admin-only actions
- Multi-level approval (future)

---

## 📈 API Summary

### User Management (10 endpoints)
```
GET    /users
GET    /users/:id
POST   /users
PUT    /users/:id
DELETE /users/:id
PATCH  /users/:id/status
PATCH  /users/:id/password
GET    /users/:id/activity
POST   /users/:id/reset-password
GET    /users/search
```

### Role Management (8 endpoints)
```
GET    /roles
GET    /roles/:id
POST   /roles
PUT    /roles/:id
DELETE /roles/:id
GET    /roles/:id/permissions
PUT    /roles/:id/permissions
GET    /permissions
```

### Settings (6 endpoints)
```
GET    /settings
GET    /settings/:category
PUT    /settings/:key
GET    /settings/general
GET    /settings/email
GET    /settings/security
```

### Audit (4 endpoints)
```
GET    /audit-logs
GET    /audit-logs/:id
GET    /audit-logs/user/:userId
GET    /audit-logs/report
```

**Total: 28 New API Endpoints**

---

## 🎯 Success Criteria

✅ User CRUD working  
✅ Role management functional  
✅ Permissions enforced  
✅ Settings persistent  
✅ Audit logs comprehensive  
✅ Security validated  
✅ All 28 APIs functional  
✅ 5 pages built  
✅ No errors on build  
✅ Dark mode supported  
✅ Responsive design  
✅ Documentation complete  

---

## 📋 Implementation Phases

### Week 1: Backend & Database
- Create database migrations
- Build 4 controllers
- Create 28 API endpoints
- Implement security

### Week 2: Frontend & Integration
- Build 5 management pages
- Integrate with APIs
- Add error handling
- Complete documentation

---

## 🚀 Expected Outcomes

After Phase 7:
- **70% Project Completion** (up from 60%)
- **30+ New APIs** (100+ total)
- **5 New Pages** (23 total)
- **Multi-user administration** enabled
- **System configuration** possible
- **Audit trail** complete
- **User management** fully automated

---

## 📝 Notes

- Builds on existing authentication system
- Uses established database patterns
- Role-based security built-in
- Audit logging for compliance
- Settings stored in database
- Scalable permission system

---

**Ready to build Phase 7: User & System Management!** 🚀

