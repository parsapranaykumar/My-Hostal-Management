# My Hostel Management
## System Design and Architecture Document (SDAD V1.1)

### 1. Architecture Overview

Use a **Modular Monolith**.

This means one backend application containing separate modules for different business features. We do not need microservices for V1.

### 2. Simple System Architecture

```text
                 USER
                   |
                   v
          React Web Application
               (Vercel)
                   |
              HTTPS REST API
                   |
                   v
           NestJS Backend
               (Render)
                   |
                   v
             MongoDB Atlas
```

The backend also handles scheduled jobs and application logs.

### 3. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript |
| UI | Tailwind CSS + shadcn/ui |
| Backend | NestJS + Node.js + TypeScript |
| API | REST |
| Database | MongoDB Atlas |
| Database access | Mongoose |
| Data fetching | TanStack Query |
| Form handling | React Hook Form |
| Validation | Zod |
| Authentication | Email and password |
| Sessions | Secure cookies + MongoDB session storage |
| Scheduled jobs | NestJS Schedule |
| API testing | Postman |
| Frontend hosting | Vercel |
| Backend hosting | Render |

No separate file-storage service is required.

### 4. Application Modules

Keep the backend organized into these modules:

1. Auth
2. Users
3. Businesses
4. Branches
5. Rooms
6. Beds
7. Guests
8. Stays
9. Invoices
10. Payments
11. Guest Credits
12. Deposits
13. Expenses
14. Workers
15. Reports
16. Receipts
17. Reminders
18. Audit Logs

Each module should handle its own business logic and communicate through the backend application.

### 5. Multi-Tenant Design

Use one shared MongoDB database.

Every business-owned record must contain a `businessId`.

Branch-specific records must also contain a `branchId`.

Example:

```json
{
  "businessId": "business_001",
  "branchId": "branch_001"
}
```

Access rules:

- Owner: can access all branches belonging to their business.
- Branch Manager: can access only their assigned branch.
- Backend: checks business and branch access on every protected request.

Never trust a `businessId` or `branchId` supplied by the frontend without checking the logged-in user's access.

### 6. Authentication

Both Owner and Branch Manager use:

- Email.
- Password.

Basic flow:

1. User logs in.
2. Backend verifies credentials.
3. Backend creates a session.
4. Browser receives a secure session cookie.
5. Backend checks the session on protected requests.
6. User logs out and the session is revoked.

Additional requirements:
- Store passwords using a secure password-hashing algorithm.
- Use HTTP-only, secure cookies in production.
- Apply CSRF protection where required.
- Use email reset links for password recovery.
- Expire inactive sessions.

MongoDB Atlas stores session records. No separate authentication service is required.

### 7. Database Collections

Use these main collections:

| Collection | Purpose |
|---|---|
| businesses | Owner business information |
| users | Owner and manager accounts |
| sessions | Login sessions |
| branches | Branch information |
| managerAssignments | Current and previous manager assignments |
| rooms | Room records |
| beds | Bed records |
| guests | Guest name and phone |
| stays | Guest stay information |
| bedTransfers | Bed transfer history |
| invoices | Rent invoices |
| payments | Payment records |
| paymentAllocations | Payments applied to invoices |
| guestCredits | Guest credit transactions |
| deposits | Deposit records |
| settlements | Checkout settlement records |
| expenses | Expense records |
| workers | Worker records |
| salaryPayments | Salary payment records |
| reminders | Reminder status and history |
| auditLogs | Important activity history |

Do not create guest document or photo collections.

### 8. Important Data Relationships

```text
Business
  |
  |--- Users
  |
  |--- Branches
          |
          |--- Manager Assignments
          |
          |--- Rooms
          |      |
          |      |--- Beds
          |
          |--- Guests
          |      |
          |      |--- Stays
          |              |
          |              |--- Invoices
          |              |
          |              |--- Payments
          |              |
          |              |--- Deposits
          |
          |--- Expenses
          |
          |--- Workers
                  |
                  |--- Salary Payments
```

A guest can have multiple stays over time.

A bed can have only one active stay at a time.

### 9. Important Collection Fields

**businesses**
- `_id`
- `ownerUserId`
- `businessName`
- `createdAt`

**users**
- `_id`
- `businessId`
- `name`
- `email`
- `passwordHash`
- `role`
- `assignedBranchId`
- `permissions`
- `isActive`

**branches**
- `_id`
- `businessId`
- `branchName`
- `branchCode`
- `isActive`

**managerAssignments**
- `_id`
- `businessId`
- `branchId`
- `managerUserId`
- `assignedBy`
- `startDate`
- `endDate`
- `status`

Keep old assignments when a manager is replaced.

**rooms**
- `_id`
- `businessId`
- `branchId`
- `roomNumber`
- `floor`
- `isActive`

**beds**
- `_id`
- `businessId`
- `branchId`
- `roomId`
- `bedNumber`
- `status`

**guests**
- `_id`
- `businessId`
- `branchId`
- `name`
- `phone`
- `isArchived`

**stays**
- `_id`
- `businessId`
- `branchId`
- `guestId`
- `bedId`
- `checkInDate`
- `checkOutDate`
- `monthlyRent`
- `status`

**invoices**
- `_id`
- `businessId`
- `branchId`
- `guestId`
- `stayId`
- `invoiceNumber`
- `billingPeriodStart`
- `billingPeriodEnd`
- `dueDate`
- `rentAmount`
- `paidAmount`
- `balance`
- `status`

**payments**
- `_id`
- `businessId`
- `branchId`
- `guestId`
- `stayId`
- `amount`
- `paymentDate`
- `paymentMethod`
- `reference`
- `status`

**paymentAllocations**
- `_id`
- `businessId`
- `paymentId`
- `invoiceId`
- `allocatedAmount`

**guestCredits**
- `_id`
- `businessId`
- `branchId`
- `guestId`
- `paymentId`
- `type`
- `amount`
- `createdAt`

Credit transaction types:
- `CREDIT_ADDED`
- `CREDIT_APPLIED`
- `CREDIT_REFUNDED`
- `CREDIT_REVERSED`

Calculate the current credit balance from these transactions, or maintain a balance that is updated safely in the same database transaction.

**deposits**
- `_id`
- `businessId`
- `branchId`
- `guestId`
- `stayId`
- `amount`
- `status`

**settlements**
- `_id`
- `businessId`
- `branchId`
- `stayId`
- `deductions`
- `refundAmount`
- `settledAt`

**expenses**
- `_id`
- `businessId`
- `branchId`
- `category`
- `amount`
- `date`
- `description`
- `sourceType`
- `sourceId`

**workers**
- `_id`
- `businessId`
- `branchId`
- `name`
- `phone`
- `isActive`

**salaryPayments**
- `_id`
- `businessId`
- `branchId`
- `workerId`
- `amount`
- `paymentDate`
- `expenseId`

### 10. Invoice Number Generation

Use this format:

`MHM-HYD01-2026-27-0001`

Rules:
- Include the branch code.
- Include the financial year.
- Maintain a sequence for each branch and financial year.
- Generate the number safely on the backend.
- Never reuse a previously issued number.
- Enforce uniqueness with a database index.

### 11. Payment and Credit Logic

When a payment is received:

1. Save the payment.
2. Find the guest's oldest unpaid invoice.
3. Allocate payment to that invoice.
4. Continue to the next unpaid invoice if money remains.
5. If all outstanding invoices are paid, record the remaining amount as guest credit.
6. Update invoice balances and payment status.
7. Save the related records together in a MongoDB transaction.

Example:

```text
Payment received: ₹5,000

Oldest unpaid invoice: ₹3,000

Allocated to invoice: ₹3,000

Remaining guest credit: ₹2,000
```

When credit is applied to a future invoice, create a credit transaction and payment allocation record.

Do not directly overwrite the credit history.

For payment voids, reverse the allocations and related credit entries safely. Only an authorized owner can perform this operation.

### 12. Receipt Generation

Do not store receipt PDF files.

Generate the PDF using saved payment information when the user requests a receipt.

Suggested endpoint:

```http
GET /payments/:paymentId/receipt
```

Before generating the receipt:
- Check business and branch access.
- Check payment status.
- Do not generate a valid receipt for a voided payment.

### 13. Manager Permissions

Keep permissions simple.

Store the allowed permission names in the manager's user record or branch-level permission configuration.

Example:

```json
{
  "permissions": [
    "MANAGE_ROOMS",
    "MANAGE_GUESTS",
    "MANAGE_PAYMENTS",
    "VIEW_REPORTS"
  ]
}
```

The backend checks permissions before allowing an action.

The owner has full business access.

### 14. REST API Structure

**Authentication**
```http
POST /auth/register
POST /auth/login
POST /auth/logout
POST /auth/forgot-password
POST /auth/reset-password
GET  /auth/me
```

**Branches**
```http
POST /branches
GET  /branches
GET  /branches/:id
PATCH /branches/:id
```

**Rooms and Beds**
```http
POST /rooms
GET  /rooms
PATCH /rooms/:id

POST /beds
GET  /beds
PATCH /beds/:id
```

**Guests and Stays**
```http
POST /guests
GET  /guests
GET  /guests/:id
PATCH /guests/:id

POST /stays/check-in
POST /stays/:id/check-out
POST /stays/:id/transfer
```

**Invoices and Payments**
```http
GET  /invoices
GET  /invoices/:id
POST /payments
GET  /payments
POST /payments/:id/void
GET  /payments/:id/receipt
GET  /guests/:id/credits
```

**Deposits and Expenses**
```http
POST /deposits
POST /settlements
POST /expenses
GET  /expenses
```

**Workers**
```http
POST /workers
GET  /workers
POST /workers/:id/salary-payments
```

**Reports**
```http
GET /reports/dashboard
GET /reports/occupancy
GET /reports/finance
```

### 15. Important Database Rules

Create indexes for:

- Unique user email.
- Unique branch code within a business.
- Business and branch lookups.
- Guest searches by phone within a business.
- Stay searches by guest and bed.
- Unique invoice number within a business.
- Payment searches by guest and date.
- Credit transactions by guest and date.

Enforce one active stay per bed using a suitable database constraint or transaction-safe application logic.

Ensure salary payments cannot create duplicate expense records. Use a unique source reference for the linked salary expense.

### 16. Scheduled Jobs

Use NestJS Schedule inside the same backend application.

Scheduled tasks:

- Generate invoices five days before their due dates.
- Send WhatsApp reminders one day before the due date.
- Send WhatsApp reminders on the due date.
- Clean up expired sessions.

Record job status so failed jobs can be retried without creating duplicate invoices or reminders.

### 17. Security

- Use HTTPS.
- Hash passwords securely.
- Use secure HTTP-only cookies.
- Validate API input.
- Check business and branch access on every protected operation.
- Check manager permissions on the backend.
- Keep secrets in deployment environment variables.
- Do not log passwords, session tokens or unnecessary guest information.
- Maintain audit logs for important financial and administrative actions.

### 18. Deployment

Use only these three services:

**Vercel**
- Hosts the React frontend.

**Render**
- Hosts the NestJS backend.

**MongoDB Atlas**
- Hosts the application database and session records.

Use separate environment configurations for development and production.

### 19. Error Handling

Return consistent API errors.

Examples:
- `400`: Invalid input.
- `401`: Not logged in.
- `403`: Access denied.
- `404`: Record not found.
- `409`: Duplicate or conflicting operation.
- `500`: Unexpected server error.

Show understandable error messages in the frontend.

### 20. Testing

Use Postman to test:

- Login and logout.
- Owner and manager access.
- Branch isolation.
- Room and bed management.
- Check-in and checkout.
- Invoice generation.
- Full and partial payments.
- Advance payment and guest credit.
- Payment void.
- Deposit settlement.
- Salary expense creation.
- Receipt generation.

Automated test suites are not included in the agreed V1 testing scope. This is a known quality risk and can be added later.

### 21. Performance and Backups

Planning target:
- 100 owners.
- 10 branches per owner.
- 200 beds per branch.

Use database indexes and pagination.

Enable daily database backups and verify that recovery is possible.

### 22. Development Phases

**Phase 1: Foundation**
- Project setup.
- Authentication.
- Business and branch management.
- User roles and permissions.

**Phase 2: Hostel Operations**
- Rooms and beds.
- Guests.
- Stays.
- Check-in and checkout.
- Bed transfers.

**Phase 3: Finance**
- Rent cycles.
- Invoices.
- Payments.
- Guest credits.
- Deposits.
- Expenses.
- Worker salaries.
- Receipts.

**Phase 4: Reports and Reminders**
- Dashboard.
- Financial reports.
- Occupancy reports.
- WhatsApp reminders.

**Phase 5: Finalization**
- Postman testing.
- Security checks.
- Deployment.
- Backup and recovery checks.

### 23. Final Architecture Decision

My Hostel Management V1 will use:

- One React frontend.
- One NestJS backend.
- One MongoDB Atlas database.
- One shared multi-tenant database structure.
- One modular monolith.
- REST APIs.
- Secure cookie-based sessions.
- Scheduled jobs inside the backend.
- Vercel, Render and MongoDB Atlas only.

The architecture is intentionally simple. New services should be added only when a real product requirement needs them.