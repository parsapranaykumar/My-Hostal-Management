# My Hostel Management
## API Design Document (API DDB V1.0)

### 1. Purpose

This document defines how the React frontend communicates with the NestJS backend.

It specifies:
- API endpoints.
- HTTP methods.
- Request and response formats.
- Authentication.
- Authorization.
- Validation.
- Error handling.
- Business rules.

### 2. API Architecture

```text
React Frontend
     |
     | HTTPS REST API
     v
NestJS Backend
     |
     | Mongoose
     v
MongoDB Atlas
```

All database operations must happen through the NestJS backend.

The frontend must never connect directly to MongoDB Atlas.

### 3. API Base URL

Development:

```text
http://localhost:3000/api/v1
```

Production:

```text
https://your-backend-domain.com/api/v1
```

All API endpoints use the `/api/v1` prefix.

### 4. Standard API Response

Successful response:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Invalid request",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": []
  }
}
```

Use consistent response structures across all modules.

### 5. Authentication APIs

Both Owner and Branch Manager use email and password.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register owner |
| POST | `/auth/login` | Login |
| POST | `/auth/logout` | Logout |
| GET | `/auth/me` | Get logged-in user |
| POST | `/auth/forgot-password` | Request password reset |
| POST | `/auth/reset-password` | Reset password |

#### Register Owner

`POST /auth/register`

Request:

```json
{
  "name": "Owner Name",
  "email": "owner@example.com",
  "password": "SecurePassword123",
  "businessName": "ABC Hostels"
}
```

Response:

```json
{
  "success": true,
  "message": "Owner registered successfully",
  "data": {
    "userId": "USER_ID",
    "role": "OWNER"
  }
}
```

Only owner accounts can register publicly. Managers are created or invited by an owner.

#### Login

`POST /auth/login`

Request:

```json
{
  "email": "owner@example.com",
  "password": "SecurePassword123"
}
```

The backend creates a session and sends a secure HTTP-only cookie.

#### Get Current User

`GET /auth/me`

Response:

```json
{
  "success": true,
  "data": {
    "id": "USER_ID",
    "name": "Owner Name",
    "role": "OWNER",
    "businessId": "BUSINESS_ID",
    "assignedBranchId": null,
    "permissions": []
  }
}
```

### 6. Branch Management APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/branches` | Create branch |
| GET | `/branches` | List branches |
| GET | `/branches/:id` | Get branch |
| PATCH | `/branches/:id` | Update branch |
| PATCH | `/branches/:id/status` | Activate or deactivate branch |

Create branch:

`POST /branches`

```json
{
  "branchName": "Hyderabad Branch",
  "branchCode": "HYD01"
}
```

Only the owner can create, update or deactivate branches.

### 7. Manager Management APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/branches/:branchId/managers` | Assign manager |
| GET | `/branches/:branchId/managers` | View assignment history |
| PATCH | `/branches/:branchId/managers/:managerId` | Update manager permissions |
| DELETE | `/branches/:branchId/managers/:managerId` | End manager assignment |

Assign manager:

```json
{
  "name": "Manager Name",
  "email": "manager@example.com",
  "temporaryPassword": "SecurePassword123",
  "permissions": [
    "MANAGE_ROOMS",
    "MANAGE_GUESTS",
    "MANAGE_PAYMENTS",
    "VIEW_REPORTS"
  ]
}
```

Rules:
- Only the owner can assign or replace managers.
- Only one active manager per branch.
- Previous assignments must remain in history.
- Ending an assignment must revoke access to that branch.
- Manager permissions are checked by the backend.

### 8. Room APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/rooms` | Create room |
| GET | `/rooms` | List rooms |
| GET | `/rooms/:id` | Get room |
| PATCH | `/rooms/:id` | Update room |
| PATCH | `/rooms/:id/status` | Activate or deactivate room |

Create room:

```json
{
  "roomNumber": "101",
  "floor": 1
}
```

The backend automatically applies the logged-in user's business and permitted branch context.

### 9. Bed APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/beds` | Create bed |
| GET | `/beds` | List beds |
| GET | `/beds/:id` | Get bed |
| PATCH | `/beds/:id` | Update bed |
| PATCH | `/beds/:id/status` | Change bed status |

Create bed:

```json
{
  "roomId": "ROOM_ID",
  "bedNumber": "A"
}
```

A bed cannot be marked available while it has an active stay.

### 10. Guest APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/guests` | Create guest |
| GET | `/guests` | List guests |
| GET | `/guests/:id` | Get guest |
| PATCH | `/guests/:id` | Update guest |
| PATCH | `/guests/:id/archive` | Archive guest |

Create guest:

```json
{
  "name": "Guest Name",
  "phone": "9876543210"
}
```

Rules:
- Store only guest name and phone.
- No Aadhaar or identity documents.
- Validate phone number.
- Do not allow a guest from another business to be accessed.

### 11. Stay APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/stays/check-in` | Check in guest |
| GET | `/stays` | List stays |
| GET | `/stays/:id` | Get stay |
| POST | `/stays/:id/check-out` | Check out guest |
| POST | `/stays/:id/transfer` | Transfer guest to another bed |

Check-in:

```json
{
  "guestId": "GUEST_ID",
  "bedId": "BED_ID",
  "checkInDate": "2026-12-22",
  "monthlyRent": 800000,
  "depositAmount": 2000000
}
```

Amounts are in paise.

Rules:
- Bed must be available.
- Guest must belong to the same business.
- Create the stay and update bed occupancy together.
- Prevent two active stays for the same bed.

Checkout:

```json
{
  "checkOutDate": "2027-06-22",
  "deductions": 500000,
  "refundAmount": 1500000
}
```

The backend validates the deposit settlement and closes the stay.

### 12. Invoice APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/invoices` | List invoices |
| GET | `/invoices/:id` | Get invoice |
| GET | `/invoices/:id/pdf` | Generate invoice PDF |
| POST | `/invoices/:id/void` | Void an invoice |

Example query:

```text
GET /invoices?branchId=BRANCH_ID&status=UNPAID
```

Invoice generation follows the monthly billing cycle.

Rules:
- Generate five days before the due date.
- Use the agreed invoice number format.
- Apply unique invoice numbering.
- Never reuse an issued invoice number.
- Older dues must remain separately visible.
- Do not create duplicate invoices for the same stay and billing period.

### 13. Payment APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/payments` | Record payment |
| GET | `/payments` | List payments |
| GET | `/payments/:id` | Get payment |
| POST | `/payments/:id/void` | Void payment |
| GET | `/payments/:id/receipt` | Generate receipt PDF |

Record payment:

`POST /payments`

```json
{
  "guestId": "GUEST_ID",
  "stayId": "STAY_ID",
  "amount": 500000,
  "paymentMethod": "UPI",
  "paymentDate": "2026-12-22",
  "reference": "UPI_REFERENCE"
}
```

Rules:
- Allocate payment to the oldest unpaid invoice first.
- Support partial payments.
- Remaining money becomes guest credit.
- Save allocations and credit transactions.
- Only the owner can void or correct payments.
- Use an idempotency key to prevent duplicate payment records if the client retries a request.

### 14. Guest Credit APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/guests/:guestId/credits` | Get credit balance |
| GET | `/guests/:guestId/credits/history` | View credit transactions |

Credit balance response:

```json
{
  "success": true,
  "data": {
    "guestId": "GUEST_ID",
    "balance": 200000
  }
}
```

Credit should be applied through the payment allocation process. Do not expose an unrestricted API that directly changes the credit balance.

### 15. Deposit APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/deposits` | Record deposit |
| GET | `/deposits` | List deposits |
| GET | `/deposits/:id` | Get deposit |
| GET | `/settlements/:id` | Get checkout settlement |

Deposit and rent records must remain separate.

Checkout settlement must validate:
- Deposit amount.
- Deductions.
- Refund amount.

The total deductions and refund must not exceed the deposit.

### 16. Expense APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/expenses` | Create expense |
| GET | `/expenses` | List expenses |
| GET | `/expenses/:id` | Get expense |
| PATCH | `/expenses/:id` | Update expense |
| DELETE | `/expenses/:id` | Delete expense, subject to permissions |

Create expense:

```json
{
  "category": "ELECTRICITY",
  "amount": 250000,
  "date": "2026-12-22",
  "description": "Monthly electricity bill"
}
```

Amounts are in paise.

### 17. Worker APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/workers` | Create worker |
| GET | `/workers` | List workers |
| GET | `/workers/:id` | Get worker |
| PATCH | `/workers/:id` | Update worker |
| POST | `/workers/:id/salary-payments` | Record salary payment |
| GET | `/workers/:id/salary-payments` | Salary history |

Salary payment:

```json
{
  "amount": 1200000,
  "paymentDate": "2026-12-22"
}
```

When a salary payment is created, the backend automatically creates exactly one linked Salaries expense.

Both records must be saved in one transaction.

### 18. Reports APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/reports/dashboard` | Dashboard summary |
| GET | `/reports/occupancy` | Occupancy report |
| GET | `/reports/finance` | Financial report |
| GET | `/reports/expenses` | Expense report |

Example:

```text
GET /reports/dashboard?branchId=BRANCH_ID&from=2026-12-01&to=2026-12-31
```

Dashboard response:

```json
{
  "success": true,
  "data": {
    "totalBeds": 100,
    "occupiedBeds": 75,
    "vacantBeds": 25,
    "occupancyPercentage": 75,
    "rentBilled": 80000000,
    "rentCollected": 60000000,
    "pendingRent": 20000000,
    "expenses": 15000000,
    "operatingBalance": 45000000
  }
}
```

All monetary values are in paise.

The report calculations must follow the definitions in the PRD.

### 19. Reminder APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/reminders` | List reminder records |
| GET | `/reminders/:id` | Get reminder details |

Scheduled reminder creation and delivery are handled by backend jobs.

Do not expose an unrestricted endpoint that allows a manager to send arbitrary WhatsApp messages.

Automated reminders remain disabled until the guest-consent field and WhatsApp provider are finalized.

### 20. Audit APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/audit-logs` | List activity records |
| GET | `/audit-logs/:id` | Get activity details |

Only authorized users can access audit history.

Owners can view their business history. Managers can view permitted activity within their assigned branch.

### 21. API Authentication and Authorization

Use cookie-based session authentication.

For browser requests:
- Send credentials with requests.
- Use HTTP-only cookies.
- Use HTTPS in production.
- Configure CORS for the approved frontend origin.
- Apply CSRF protection.

Authorization rules:

| Action | Owner | Manager |
|---|---|---|
| View all branches | Yes | No |
| Manage branches | Yes | No |
| Assign managers | Yes | No |
| Manage rooms and beds | Yes | If permitted |
| Manage guests and stays | Yes | If permitted |
| Record payments | Yes | If permitted |
| Void payments | Yes | No |
| Manage expenses | Yes | If permitted |
| View reports | Yes | If permitted |

Every protected API must verify business ownership and branch access.

### 22. Pagination and Search

List APIs should support pagination.

Example:

```text
GET /guests?page=1&limit=20&search=9876543210
```

Suggested defaults:
- Page: 1.
- Limit: 20.
- Maximum limit: 100.

Use filters where appropriate:
- `branchId`
- `status`
- `from`
- `to`
- `search`

### 23. Error Codes

| HTTP Status | Error Code | Meaning |
|---:|---|---|
| 400 | VALIDATION_ERROR | Invalid input |
| 401 | UNAUTHORIZED | Login required |
| 403 | FORBIDDEN | Permission denied |
| 404 | NOT_FOUND | Record not found |
| 409 | CONFLICT | Duplicate or conflicting operation |
| 429 | TOO_MANY_REQUESTS | Too many requests |
| 500 | INTERNAL_SERVER_ERROR | Unexpected server error |

Never return database credentials, password hashes, session tokens or internal stack traces to the frontend.

### 24. API Development Order

Build APIs in this order:

**Phase 1: Authentication and foundation**
- Register.
- Login.
- Logout.
- Current user.
- Business and branch.
- Manager assignment and permissions.

**Phase 2: Hostel operations**
- Rooms.
- Beds.
- Guests.
- Stays.
- Check-in.
- Checkout.
- Bed transfers.

**Phase 3: Financial operations**
- Invoices.
- Payments.
- Payment allocations.
- Guest credits.
- Deposits.
- Settlements.
- Expenses.
- Workers and salary payments.
- Receipts.

**Phase 4: Reporting and reminders**
- Dashboard.
- Occupancy reports.
- Financial reports.
- Reminder records and scheduled jobs.

**Phase 5: Final checks**
- API validation.
- Authorization.
- Postman testing.
- Error handling.
- Deployment.

### 25. Final API Design Rules

1. Use REST APIs.
2. Use NestJS controllers and services.
3. Keep database operations in backend services.
4. Use Mongoose for database access.
5. Validate every request.
6. Enforce business and branch isolation.
7. Check manager permissions on the backend.
8. Use MongoDB transactions for related financial operations.
9. Use pagination for list endpoints.
10. Keep API responses consistent.
11. Never expose sensitive internal information.
12. Avoid unnecessary services and integrations.

**Final decision:** One frontend, one backend, one database and one REST API. Keep the API modular inside the NestJS application.