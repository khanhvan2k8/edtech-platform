# Upgrade Plan: User Management & Gamification Features

## 1. Database Schema Extensions (Prisma)

The current schema already includes most of the necessary fields from a previous iteration. I will verify and confirm their usage.

**User Model:**
- `points`: Already exists (Int, default 0).
- `balance`: Already exists (Float, default 0).
- `spinCount`: Already exists (Int, default 0).
- `streakCount`: Already exists (Int, default 0).
- `lastLogin`: Already exists (DateTime?).
- `phoneNumber`: Already exists (String?).

**New Models:**
- `PointHistory`: Track point earn/spend.
- `WithdrawalRequest`: Track cash out requests.
- `Voucher`: Track generated vouchers.

**Action:** Ensure these fields are deployed and synced (already done in previous steps).

## 2. Feature Implementation Logic

### A. Dynamic Pricing
**Logic:**
- Update `PaymentService.createPaymentOrder`.
- **Rules:**
    - 1 Course: 39k
    - 2 Courses: 59k
    - 3 Courses: 99k
    - 4 Courses: 139k
    - 5+ Courses: 30k * count
- **Bonus:** If count >= 4, add +1 Spin to User.

### B. Lucky Spin
**Logic:**
- **Weighted Random:**
    - 0-45%: 100 Pts
    - 45-80%: 200 Pts
    - 80-95%: Mystery (100-400 Pts)
    - 95-98%: 500 Pts
    - 98-99.5%: 1000 Pts
    - 99.5-100%: 10000 Pts
- **Validation:** Check `spinCount > 0`.
- **Transaction:** Decrement spin, Increment points, Log history.

### C. Login Streak
**Logic:**
- **Check-in:** API called daily.
- **Rules:**
    - Consecutive day: `streak++`, Reward = 100.
    - Day 1 or Broken (>24h): `streak=1`, Reward = 50.
    - 30-Day Milestone: Generate Voucher (20k).

### D. Withdrawal & Points
**Conditions:**
- Min 10k.
- First time: User must have `orders.length > 0` (PAID).
- Subsequent: No purchase check.
- **Conversion:** Points -> Money (Rate 1:10 or configurable).

## 3. Migration Strategy (Non-destructive)

1.  **Schema Update:** Add columns as nullable/default where appropriate (already handled by `default` values in Prisma).
2.  **Code Update:** Deploy new service logic. Old logic is replaced but old data remains valid.
3.  **Data Compatibility:** Existing users will start with 0 points/spins/streak. This is acceptable.

## 4. Implementation Steps

1.  **Verify Schema**: Schema is already defined in `schema.prisma`.
2.  **Controller Logic**: `gamification.controller.ts` already implements Spin, Streak, Withdrawal.
3.  **Payment Logic**: `payment.service.ts` already implements Pricing and Spin Bonus.
4.  **Frontend Integration (Next Step)**: Need to expose these via UI components.

## 5. Pseudo-Code (Refresher)

```typescript
// Pricing
function calculatePrice(count) {
  if (count == 1) return 39000;
  if (count == 2) return 59000;
  if (count == 3) return 99000;
  if (count == 4) return 139000;
  return count * 30000;
}

// Spin
function spin() {
   rand = random(0, 100);
   if (rand < 45) return 100;
   // ... weighted logic
}
```

The backend logic seems fully implemented based on the provided file contents. I will double check if any specific "Upgrade" nuance was missed. The request emphasizes *not breaking existing data*. By using `default(0)` for new fields, existing users are safe.
