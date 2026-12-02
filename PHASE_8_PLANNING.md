# ⏰ Phase 8: Cashier Shift Management - Planning

**Phase:** 8 of 9  
**Status:** Planning  
**Complexity:** High  
**Duration:** 2 weeks  
**Priority:** High - Operations  

---

## 🎯 Phase 8 Overview

Build comprehensive **Cashier Shift Management** system that enables:
- Shift scheduling
- Clock in/out tracking
- Break management
- Cash flow tracking
- Shift reports
- Performance monitoring
- Opening/closing procedures

---

## 📊 Features to Implement

### 1. Shift Scheduling
**Functionality:**
- Create shift schedules
- Assign cashiers to shifts
- Set shift times
- Manage shift templates
- Holidays and exceptions
- Schedule conflicts detection

**Database:**
- cashier_shifts table (existing, enhanced)
- shift_templates table (new)
- shift_schedules table (new)

**API Endpoints (10+):**
```
GET /shifts - List shifts
GET /shifts/:id - Get shift details
POST /shifts - Create shift
PUT /shifts/:id - Update shift
DELETE /shifts/:id - Cancel shift
GET /shifts/:cashierId - Cashier's shifts
POST /shifts/:id/assign-cashier - Assign cashier
PUT /shifts/:id/unassign-cashier - Unassign cashier
GET /shift-templates - List templates
POST /shift-templates - Create template
```

**Features:**
- Weekly schedule view
- Shift assignment
- Conflict detection
- Bulk scheduling
- Template management
- Holiday management

---

### 2. Clock In/Out Management
**Functionality:**
- Clock in at shift start
- Clock out at shift end
- Track attendance
- Late arrival detection
- Early departure detection
- Overtime tracking

**Database:**
- shift_attendance table (new)
- shift_logs table (new - tracks clock in/out events)

**API Endpoints (8+):**
```
POST /shifts/:id/clock-in - Clock in
POST /shifts/:id/clock-out - Clock out
GET /shifts/:id/attendance - View attendance
GET /cashier/:id/attendance - Cashier attendance
PUT /shifts/:id/manual-attendance - Manual entry
GET /shifts/:id/hours-summary - Hours worked
GET /attendance/report - Attendance report
POST /attendance/export - Export attendance
```

**Features:**
- One-click clock in/out
- Timestamp recording
- Late/early detection
- Overtime calculation
- Attendance summary
- Export attendance

---

### 3. Break Management
**Functionality:**
- Record breaks
- Track break durations
- Enforce break policies
- Break override capability
- Break time deduction

**Database:**
- shift_breaks table (new)

**API Endpoints (6+):**
```
POST /shifts/:id/break-start - Start break
POST /shifts/:id/break-end - End break
GET /shifts/:id/breaks - View breaks
PUT /shifts/:id/breaks/:breakId - Edit break
DELETE /shifts/:id/breaks/:breakId - Cancel break
GET /shifts/break-report - Break report
```

**Features:**
- Paid/unpaid breaks
- Break duration tracking
- Break policy enforcement
- Break override
- Break analytics

---

### 4. Cash Flow Tracking
**Functionality:**
- Opening cash count
- Closing cash count
- Cash discrepancies detection
- Float management
- Cash drawer audits

**Database:**
- shift_cash_flow table (new)
- shift_transactions table (existing transactions)

**API Endpoints (8+):**
```
POST /shifts/:id/opening-cash - Record opening
POST /shifts/:id/closing-cash - Record closing
GET /shifts/:id/cash-flow - Cash flow details
POST /shifts/:id/cash-audit - Perform audit
GET /shifts/:id/cash-discrepancy - Discrepancies
GET /shifts/cash-report - Cash report
POST /shifts/cash-reconcile - Reconciliation
GET /cashier/:id/cash-accuracy - Cashier accuracy
```

**Features:**
- Opening/closing amounts
- Discrepancy alerts
- Audit trail
- Cash reconciliation
- Accuracy tracking
- Anomaly detection

---

### 5. Shift Reports & Analytics
**Functionality:**
- Shift summary reports
- Performance metrics
- Sales by shift
- Cashier productivity
- Break compliance
- Cash accuracy reports

**Database:**
- Uses existing transaction data

**API Endpoints (8+):**
```
GET /reports/shifts - Shift report
GET /reports/shifts/:id - Shift details
GET /reports/cashier-performance - Performance
GET /reports/shift-sales - Sales by shift
GET /reports/break-compliance - Break report
GET /reports/cash-accuracy - Accuracy report
GET /reports/attendance - Attendance report
POST /reports/shifts/export - Export report
```

**Features:**
- Shift summary statistics
- Performance comparison
- Sales trends
- Attendance tracking
- Break analysis
- Cash accuracy

---

### 6. Opening & Closing Procedures
**Functionality:**
- Opening checklist
- Closing checklist
- Pre-shift verification
- Post-shift verification
- Safe opening/closing

**Database:**
- shift_procedures table (new)

**API Endpoints (6+):**
```
POST /shifts/:id/opening-procedure - Start
GET /shifts/:id/opening-items - Checklist
PUT /shifts/:id/opening-items/:itemId - Complete
POST /shifts/:id/closing-procedure - Close
GET /shifts/:id/closing-items - Checklist
PUT /shifts/:id/closing-items/:itemId - Complete
```

**Features:**
- Opening checklist
- Closing checklist
- Item verification
- Photo evidence (optional)
- Procedure history

---

## 🗄️ Database Schema Changes

### New Tables

#### shift_templates
```sql
CREATE TABLE shift_templates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    template_name VARCHAR(100) NOT NULL,
    shift_type ENUM('morning', 'afternoon', 'evening', 'night', 'full_day') NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    break_duration INT DEFAULT 60,
    expected_sales DECIMAL(10, 2),
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### shift_attendance
```sql
CREATE TABLE shift_attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shift_id INT NOT NULL,
    cashier_id INT NOT NULL,
    clock_in_time DATETIME,
    clock_out_time DATETIME,
    actual_hours DECIMAL(5, 2),
    hours_worked DECIMAL(5, 2),
    overtime_hours DECIMAL(5, 2),
    status ENUM('present', 'absent', 'late', 'early', 'completed') DEFAULT 'present',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (shift_id) REFERENCES cashier_shifts(id) ON DELETE CASCADE,
    FOREIGN KEY (cashier_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_shift_id (shift_id),
    INDEX idx_cashier_id (cashier_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### shift_breaks
```sql
CREATE TABLE shift_breaks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shift_id INT NOT NULL,
    break_start DATETIME,
    break_end DATETIME,
    break_duration INT,
    break_type ENUM('paid', 'unpaid', 'meal') DEFAULT 'unpaid',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shift_id) REFERENCES cashier_shifts(id) ON DELETE CASCADE,
    INDEX idx_shift_id (shift_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### shift_cash_flow
```sql
CREATE TABLE shift_cash_flow (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shift_id INT NOT NULL,
    opening_cash DECIMAL(10, 2),
    opening_recorded_by INT,
    opening_recorded_at DATETIME,
    closing_cash DECIMAL(10, 2),
    closing_recorded_by INT,
    closing_recorded_at DATETIME,
    total_sales DECIMAL(15, 2),
    expected_cash DECIMAL(10, 2),
    actual_cash DECIMAL(10, 2),
    discrepancy DECIMAL(10, 2),
    discrepancy_notes TEXT,
    reconciliation_status ENUM('pending', 'verified', 'reviewed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (shift_id) REFERENCES cashier_shifts(id) ON DELETE CASCADE,
    FOREIGN KEY (opening_recorded_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (closing_recorded_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_shift_id (shift_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### shift_procedures
```sql
CREATE TABLE shift_procedures (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shift_id INT NOT NULL,
    procedure_type ENUM('opening', 'closing') NOT NULL,
    items JSON,
    status ENUM('in_progress', 'completed', 'skipped') DEFAULT 'in_progress',
    completed_by INT,
    completed_at DATETIME,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shift_id) REFERENCES cashier_shifts(id) ON DELETE CASCADE,
    FOREIGN KEY (completed_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_shift_id (shift_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### Enhanced Tables

#### cashier_shifts (enhancement)
```sql
ALTER TABLE cashier_shifts ADD COLUMN:
- template_id INT
- expected_sales DECIMAL(10, 2)
- shift_status ENUM('scheduled', 'in_progress', 'completed', 'cancelled')
- manager_notes TEXT
```

---

## 🛠️ Backend Implementation

### New Controllers

#### ShiftController.php
- getShifts() - List shifts
- getShiftById() - Shift details
- createShift() - Create shift
- updateShift() - Update shift
- deleteShift() - Cancel shift
- assignCashier() - Assign cashier
- unassignCashier() - Remove cashier
- getSchedule() - Weekly schedule
- checkScheduleConflicts() - Detect conflicts

#### AttendanceController.php
- clockIn() - Clock in
- clockOut() - Clock out
- getAttendance() - View attendance
- updateManualAttendance() - Manual entry
- getHoursSummary() - Hours worked
- generateAttendanceReport() - Report
- exportAttendance() - Export data

#### BreakController.php
- startBreak() - Start break
- endBreak() - End break
- getBreaks() - View breaks
- updateBreak() - Edit break
- deleteBreak() - Cancel break
- getBreakReport() - Break analytics

#### CashFlowController.php
- recordOpeningCash() - Opening amount
- recordClosingCash() - Closing amount
- getCashFlow() - Flow details
- auditCash() - Perform audit
- reconcileCash() - Reconciliation
- getCashReport() - Cash report
- detectDiscrepancies() - Anomaly detection

#### ProcedureController.php
- getOpeningProcedure() - Opening checklist
- completeOpeningItem() - Mark done
- getClosingProcedure() - Closing checklist
- completeClosingItem() - Mark done
- getProcedureHistory() - Procedure history

#### ShiftTemplateController.php
- getTemplates() - List templates
- getTemplateById() - Template details
- createTemplate() - Create template
- updateTemplate() - Update template
- deleteTemplate() - Delete template
- applyTemplate() - Apply to shifts

#### ShiftReportController.php
- getShiftReport() - Shift summary
- getPerformanceReport() - Performance
- getSalesByShift() - Sales analysis
- getCashierComparison() - Comparison
- getAttendanceReport() - Attendance
- exportReport() - Export

---

## 🎨 Frontend Implementation

### Pages to Build (6)

#### 1. Shift Management Page
**Route:** `/shifts`  
**Access:** Manager/Admin  

**Components:**
- Weekly schedule view
- Calendar picker
- Shift list table
- Create shift button
- Edit shift modal
- Assign cashier dropdown
- Delete confirmation
- Shift details modal

**Features:**
- View weekly schedule
- Create shifts
- Assign cashiers
- Edit shift details
- Detect conflicts
- Bulk operations
- Schedule export

#### 2. Cashier Clock In/Out Page
**Route:** `/my-shift` or `/cashier/clock`  
**Access:** Cashier  

**Components:**
- Current shift display
- Large clock in/out buttons
- Shift timer
- Break start/stop
- Shift details
- Today's sales
- Notes field

**Features:**
- One-click clock in/out
- Shift timer
- Break tracking
- Current sales
- Shift summary
- Quick notes

#### 3. Attendance Tracking Page
**Route:** `/attendance`  
**Access:** Manager/Admin  

**Components:**
- Attendance table
- Date range filter
- Search by cashier
- Status badges
- Manual entry button
- Edit modal
- Export button

**Features:**
- View attendance records
- Filter by cashier/date
- Manual attendance entry
- Edit entries
- Attendance statistics
- Export data

#### 4. Cash Management Page
**Route:** `/cash-management`  
**Access:** Manager/Admin  

**Components:**
- Opening cash form
- Closing cash form
- Cash flow chart
- Discrepancy alerts
- Reconciliation form
- Cash audit log

**Features:**
- Record opening/closing cash
- View cash flow
- Detect discrepancies
- Perform reconciliation
- Alert on anomalies
- Audit trail

#### 5. Opening/Closing Procedures Page
**Route:** `/procedures`  
**Access:** Manager/Cashier  

**Components:**
- Opening checklist
- Closing checklist
- Procedure items
- Completion checkboxes
- Notes field
- Complete button
- Procedure history

**Features:**
- Opening checklist
- Closing checklist
- Item verification
- Photo upload (optional)
- Procedure history
- Completion tracking

#### 6. Shift Reports Page
**Route:** `/reports/shifts`  
**Access:** Manager/Admin  

**Components:**
- Shift summary cards
- Performance chart
- Sales by shift chart
- Attendance table
- Cash accuracy chart
- Filter options
- Export button

**Features:**
- Shift summaries
- Performance comparison
- Sales trends
- Attendance analysis
- Cash accuracy tracking
- Export reports

---

## 📊 Workflow Examples

### Clock In Flow
```
Cashier opens app
    ↓
Clicks "Clock In"
    ↓
System records timestamp
    ↓
API POST /shifts/:id/clock-in
    ↓
Attendance created
    ↓
Shift timer starts
    ↓
Success message
    ↓
Show current shift info
```

### Opening Cash Flow
```
Manager opens app
    ↓
Navigates to "Cash Management"
    ↓
Enters opening cash amount
    ↓
Clicks "Record Opening"
    ↓
API POST /shifts/:id/opening-cash
    ↓
Opens shift officially
    ↓
Locks opening amount
    ↓
Display locked message
```

### Break Management Flow
```
Cashier clicks "Start Break"
    ↓
System records start time
    ↓
API POST /shifts/:id/break-start
    ↓
Break timer starts
    ↓
Display break countdown
    ↓
Cashier clicks "End Break"
    ↓
System records end time
    ↓
API POST /shifts/:id/break-end
    ↓
Break duration calculated
    ↓
Resume shift timer
```

### Cash Reconciliation Flow
```
Manager records opening cash
    ↓
Shift progresses (sales tracked)
    ↓
Manager records closing cash
    ↓
System calculates expected cash
    ↓
API POST /shifts/:id/closing-cash
    ↓
Compares actual vs expected
    ↓
If discrepancy > threshold:
    ↓
Alert manager
    ↓
Manager reviews
    ↓
Approves or escalates
    ↓
API POST /shifts/cash-reconcile
    ↓
Mark reconciliation complete
```

---

## 🔐 Security Considerations

### Clock In/Out
- One entry per shift
- Timestamp must be during shift hours
- Cannot edit without manager approval
- Audit trail of changes

### Cash Management
- Only manager can record opening/closing
- Must have manager approval
- Discrepancies trigger alerts
- Photo evidence optional
- Audit trail mandatory

### Procedures
- Cannot skip critical steps
- Manager approval required
- Photo evidence for critical items
- Completion audit trail

### Access Control
- Cashiers: Clock in/out, breaks, notes
- Managers: Scheduling, cash, procedures
- Admin: Full access, overrides

---

## 📈 API Summary

### Shift Management (10 endpoints)
```
GET    /shifts
GET    /shifts/:id
POST   /shifts
PUT    /shifts/:id
DELETE /shifts/:id
POST   /shifts/:id/assign-cashier
PUT    /shifts/:id/unassign-cashier
GET    /shifts/:cashierId
GET    /shift-templates
POST   /shift-templates
```

### Attendance (8 endpoints)
```
POST   /shifts/:id/clock-in
POST   /shifts/:id/clock-out
GET    /shifts/:id/attendance
GET    /cashier/:id/attendance
PUT    /shifts/:id/manual-attendance
GET    /shifts/:id/hours-summary
GET    /attendance/report
POST   /attendance/export
```

### Breaks (6 endpoints)
```
POST   /shifts/:id/break-start
POST   /shifts/:id/break-end
GET    /shifts/:id/breaks
PUT    /shifts/:id/breaks/:breakId
DELETE /shifts/:id/breaks/:breakId
GET    /shifts/break-report
```

### Cash Flow (8 endpoints)
```
POST   /shifts/:id/opening-cash
POST   /shifts/:id/closing-cash
GET    /shifts/:id/cash-flow
POST   /shifts/:id/cash-audit
GET    /shifts/:id/cash-discrepancy
GET    /shifts/cash-report
POST   /shifts/cash-reconcile
GET    /cashier/:id/cash-accuracy
```

### Procedures (6 endpoints)
```
POST   /shifts/:id/opening-procedure
GET    /shifts/:id/opening-items
PUT    /shifts/:id/opening-items/:itemId
POST   /shifts/:id/closing-procedure
GET    /shifts/:id/closing-items
PUT    /shifts/:id/closing-items/:itemId
```

### Reports (7 endpoints)
```
GET    /reports/shifts
GET    /reports/shifts/:id
GET    /reports/cashier-performance
GET    /reports/shift-sales
GET    /reports/break-compliance
GET    /reports/cash-accuracy
GET    /reports/attendance
```

**Total: 45 New API Endpoints**

---

## 🎯 Success Criteria

✅ Shift scheduling working  
✅ Clock in/out functional  
✅ Break tracking working  
✅ Cash management operational  
✅ Procedures enforced  
✅ Reports accurate  
✅ All 45 APIs functional  
✅ 6 pages built  
✅ No errors on build  
✅ Dark mode supported  
✅ Responsive design  
✅ Documentation complete  

---

## 📋 Implementation Phases

### Week 1: Backend & Database
- Create database migrations
- Build 7 controllers
- Create 45 API endpoints
- Implement security

### Week 2: Frontend & Integration
- Build 6 management pages
- Integrate with APIs
- Add error handling
- Complete documentation

---

## 🚀 Expected Outcomes

After Phase 8:
- **75% Project Completion** (up from 70%)
- **40+ New APIs** (140+ total)
- **6 New Pages** (29 total)
- **Shift management** fully automated
- **Attendance tracking** enabled
- **Cash flow** transparent
- **Performance metrics** available

---

## 📝 Notes

- Builds on existing sales system
- Integrates with user management
- Uses transaction data
- Real-time tracking
- Performance analytics built-in
- Scalable architecture

---

**Ready to build Phase 8: Cashier Shift Management!** ⏰

