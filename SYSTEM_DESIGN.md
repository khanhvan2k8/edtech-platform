# System Configuration & Design

## 1. Flow & Logic Overview

### A. User Management
- **Registration**: Captures `name`, `email`, `password`, `phoneNumber`.
- **Profile**: Stores `points`, `balance` (cash), `purchaseHistory`, `streakCount`, `spinCount`.
- **Data Persistence**: All critical data is stored in PostgreSQL via Prisma ORM.

### B. Dynamic Pricing Logic
Price is calculated based on the number of courses in a single order:
- **1 Course**: 39,000 VND
- **2 Courses**: 59,000 VND
- **3 Courses**: 99,000 VND
- **4 Courses**: 139,000 VND
- **5+ Courses**: 30,000 VND per course
- **Logic Location**: `PaymentService.createPaymentOrder`

### C. Lucky Spin (Vòng Quay)
- **Trigger**: Purchasing >= 4 courses grants +1 Spin.
- **Spin Logic**: Random number generator (0-100) with weighted probabilities.
    - 0-45%: 100 Points
    - 45-80%: 200 Points
    - 80-95%: Mystery Gift (Random 100-400 Points)
    - 95-98%: 500 Points
    - 98-99.5%: 1000 Points
    - 99.5-100%: 10000 Points
- **Reward**: Added directly to `User.points`. Logged in `PointHistory`.

### D. Login Streak
- **Daily Check-in**:
    - **Logic**: Compares `lastLogin` date with `today`.
    - **Consecutive**: `streakCount`++, Reward = 100 Points (Day 2+).
    - **Missed**: `streakCount` = 1, Reward = 50 Points.
    - **First Time**: Reward = 50 Points.
- **Reset Rule**: If > 24h (gap of 1 full day) has passed, reset to Day 1.
- **30-Day Milestone**:
    - If `streakCount % 30 == 0`, generate a **Voucher** (20k discount).

### E. Points & Withdrawal
- **Conversion**: Points -> Cash (Balance) at defined rate (e.g. 1 Point = 10 VND).
- **Withdrawal**:
    - **Min Limit**: 10,000 VND.
    - **Condition**: First withdrawal requires at least 1 PAID order history.
    - **Process**: User requests -> Deduct Balance -> Create `WithdrawalRequest` (Pending).

## 2. Database Schema (Prisma)

```prisma
model User {
  id            String       @id @default(uuid())
  email         String       @unique
  password      String
  name          String?
  phoneNumber   String?
  
  // Gamification
  points        Int          @default(0)
  balance       Float        @default(0)
  spinCount     Int          @default(0)
  streakCount   Int          @default(0)
  lastLogin     DateTime?
  
  // Relations
  orders        Order[]
  enrollments   Enrollment[]
  pointHistory  PointHistory[]
  withdrawals   WithdrawalRequest[]
  vouchers      Voucher[]
}

model PointHistory {
  id          String   @id @default(uuid())
  userId      String
  amount      Int
  type        String   // "STREAK", "SPIN", "PURCHASE_BONUS", "CONVERT"
  description String?
  createdAt   DateTime @default(now())
}

model WithdrawalRequest {
  id          String   @id @default(uuid())
  userId      String
  amount      Float
  status      String   @default("PENDING")
}
```

## 3. Pseudo-Code: Lucky Spin

```javascript
function spinWheel(user) {
    if (user.spinCount <= 0) return Error("No spins");
    
    user.spinCount--;
    rand = random(0, 100);
    
    if (rand < 45) return 100 Points;
    if (rand < 80) return 200 Points;
    if (rand < 95) return Random(100, 400) Points; // Mystery
    if (rand < 98) return 500 Points;
    if (rand < 99.5) return 1000 Points;
    return 10000 Points;
}
```

## 4. Pseudo-Code: Login Streak

```javascript
function checkStreak(user) {
    today = new Date().setHours(0,0,0,0);
    lastLogin = user.lastLogin.setHours(0,0,0,0);
    
    diffDays = (today - lastLogin) / (24*60*60*1000);
    
    if (diffDays == 0) return "Already Claimed";
    
    if (diffDays == 1) {
        user.streakCount++;
        points = 100; // Day 2+
    } else {
        user.streakCount = 1; // Missed a day
        points = 50; // Reset
    }
    
    user.points += points;
    user.lastLogin = now();
    
    if (user.streakCount % 30 == 0) {
        generateVoucher(user.id, 20000);
    }
}
```
