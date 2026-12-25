# My Hostel Management
## Database Design Document (DBDD V1.0)

### 1. Purpose

This document defines the MongoDB database structure for My Hostel Management.

It covers:
- Database collections.
- Fields and data types.
- Relationships between collections.
- Important indexes.
- Data validation.
- Financial data consistency.
- Business and branch data isolation.

### 2. Database Technology

| Item | Decision |
|---|---|
| Database | MongoDB Atlas |
| Database type | NoSQL |
| Backend integration | Mongoose |
| Primary identifier | MongoDB ObjectId |
| Database structure | Shared database |
| Multi-tenancy | businessId |
| Branch separation | branchId |
| Data access | NestJS backend |

Use one database for all businesses.

Every business-owned record must contain `businessId`.

Every branch-specific record must contain `branchId`.

### 3. Collection Overview

The database will contain these collections:

| No. | Collection | Purpose |
|---:|---|---|
| 1 | businesses | Business information |
| 2 | users | Owner and manager accounts |
| 3 | sessions | Login sessions |
| 4 | branches | Hostel branches |
| 5 | managerAssignments | Manager assignment history |
| 6 | rooms | Room information |
| 7 | beds | Bed information |
| 8 | guests | Basic guest details |
| 9 | stays | Guest stay records |
| 10 | bedTransfers | Bed transfer history |
| 11 | invoices | Monthly rent invoices |
| 12 | payments | Received payments |
| 13 | paymentAllocations | Payment-to-invoice records |
| 14 | guestCredits | Guest credit transactions |
| 15 | deposits | Guest deposits |
| 16 | settlements | Checkout settlements |
| 17 | expenses | Business expenses |
| 18 | workers | Worker information |
| 19 | salaryPayments | Salary payments |
| 20 | reminders | Reminder records |
| 21 | auditLogs | Important activity history |
| 22 | counters | Invoice number sequences |

Receipt PDFs will be generated from payment records when requested. They do not need a separate file collection.

### 4. Common Data Rules

Use these rules across the database:

- `_id`: MongoDB ObjectId.
- `businessId`: ObjectId referencing businesses.
- `branchId`: ObjectId referencing branches.
- `createdAt`: Date.
- `updatedAt`: Date.
- Money: store as integer paise to avoid floating-point calculation errors.
- Dates: store as MongoDB Date values and display using IST.
- Status: use predefined values, not arbitrary text.

Example:

₹1,500 = `150000` paise.

### 5. Collection Designs

#### 5.1 businesses

Stores owner business information.

```json
{
  "_id": "ObjectId",
  "ownerUserId": "ObjectId",
  "businessName": "ABC Hostels",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

#### 5.2 users

Stores owner and manager login details.

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "name": "Owner Name",
  "email": "owner@example.com",
  "passwordHash": "hashed_password",
  "role": "OWNER",
  "assignedBranchId": null,
  "permissions": [],
  "isActive": true,
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

Allowed roles:
- `OWNER`
- `MANAGER`

For a manager, `assignedBranchId` identifies their currently assigned branch.

The owner does not need a branch assignment.

#### 5.3 sessions

Stores active login sessions.

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId",
  "expiresAt": "Date",
  "createdAt": "Date"
}
```

Use an expiry index to remove expired sessions.

#### 5.4 branches

Stores branch details.

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchName": "Hyderabad Branch",
  "branchCode": "HYD01",
  "isActive": true,
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

#### 5.5 managerAssignments

Stores current and previous manager assignments.

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "managerUserId": "ObjectId",
  "assignedBy": "ObjectId",
  "startDate": "Date",
  "endDate": null,
  "status": "ACTIVE"
}
```

When replacing a manager:
1. Mark the previous assignment as `ENDED`.
2. Set its `endDate`.
3. Create a new assignment.
4. Update the manager's current branch assignment.

Do not delete previous assignments.

#### 5.6 rooms

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "roomNumber": "101",
  "floor": 1,
  "isActive": true,
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

#### 5.7 beds

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "roomId": "ObjectId",
  "bedNumber": "A",
  "status": "AVAILABLE",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

Allowed statuses:
- `AVAILABLE`
- `OCCUPIED`
- `MAINTENANCE`
- `INACTIVE`

#### 5.8 guests

Only basic operational information is stored.

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "name": "Guest Name",
  "phone": "9876543210",
  "isArchived": false,
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

No Aadhaar, government ID, photos, documents or address fields.

#### 5.9 stays

Stores each guest's stay.

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "guestId": "ObjectId",
  "bedId": "ObjectId",
  "checkInDate": "Date",
  "checkOutDate": null,
  "monthlyRent": 800000,
  "status": "ACTIVE",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

`monthlyRent` is stored in paise.

Allowed statuses:
- `ACTIVE`
- `COMPLETED`
- `CANCELLED`

A guest can have multiple stays over time.

A bed can have only one active stay.

#### 5.10 bedTransfers

Stores bed transfer history.

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "stayId": "ObjectId",
  "fromBedId": "ObjectId",
  "toBedId": "ObjectId",
  "transferDate": "Date",
  "createdBy": "ObjectId"
}
```

#### 5.11 invoices

Stores monthly rent invoices.

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "guestId": "ObjectId",
  "stayId": "ObjectId",
  "invoiceNumber": "MHM-HYD01-2026-27-0001",
  "billingPeriodStart": "Date",
  "billingPeriodEnd": "Date",
  "dueDate": "Date",
  "rentAmount": 800000,
  "paidAmount": 300000,
  "balance": 500000,
  "status": "PARTIAL",
  "createdAt": "Date"
}
```

Allowed statuses:
- `UNPAID`
- `PARTIAL`
- `PAID`
- `VOID`

The backend calculates the balance from the invoice amount and valid allocations.

#### 5.12 payments

Stores money received from guests.

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "guestId": "ObjectId",
  "stayId": "ObjectId",
  "amount": 500000,
  "paymentMethod": "UPI",
  "paymentDate": "Date",
  "reference": "UPI_REFERENCE",
  "status": "COMPLETED",
  "createdBy": "ObjectId",
  "createdAt": "Date"
}
```

Allowed payment methods:
- `CASH`
- `UPI`
- `BANK_TRANSFER`
- `OTHER`

Payment status:
- `COMPLETED`
- `VOID`

#### 5.13 paymentAllocations

Connects payments to invoices.

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "paymentId": "ObjectId",
  "invoiceId": "ObjectId",
  "allocatedAmount": 300000,
  "createdAt": "Date"
}
```

One payment can have multiple allocation records.

This allows partial and multiple-invoice payments.

#### 5.14 guestCredits

Stores guest credit transactions.

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "guestId": "ObjectId",
  "paymentId": "ObjectId",
  "type": "CREDIT_ADDED",
  "amount": 200000,
  "createdAt": "Date"
}
```

Allowed transaction types:
- `CREDIT_ADDED`
- `CREDIT_APPLIED`
- `CREDIT_REFUNDED`
- `CREDIT_REVERSED`

Credit balance:

`Total credits added - credits applied - credits refunded`

Reversed transactions must be handled so the original financial history remains traceable.

#### 5.15 deposits

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "guestId": "ObjectId",
  "stayId": "ObjectId",
  "amount": 2000000,
  "status": "HELD",
  "createdAt": "Date"
}
```

Allowed statuses:
- `HELD`
- `SETTLED`
- `REFUNDED`

#### 5.16 settlements

Stores checkout deposit settlement information.

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "stayId": "ObjectId",
  "depositId": "ObjectId",
  "deductions": 500000,
  "refundAmount": 1500000,
  "settledAt": "Date",
  "createdBy": "ObjectId"
}
```

#### 5.17 expenses

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "category": "ELECTRICITY",
  "amount": 250000,
  "date": "Date",
  "description": "Monthly electricity bill",
  "sourceType": "MANUAL",
  "sourceId": null,
  "createdBy": "ObjectId",
  "createdAt": "Date"
}
```

#### 5.18 workers

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "name": "Worker Name",
  "phone": "9876543210",
  "isActive": true,
  "createdAt": "Date"
}
```

#### 5.19 salaryPayments

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "workerId": "ObjectId",
  "amount": 1200000,
  "paymentDate": "Date",
  "expenseId": "ObjectId",
  "createdAt": "Date"
}
```

Every salary payment must create exactly one linked Salaries expense.

#### 5.20 reminders

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "guestId": "ObjectId",
  "invoiceId": "ObjectId",
  "reminderType": "BEFORE_DUE_DATE",
  "scheduledAt": "Date",
  "status": "PENDING",
  "sentAt": null,
  "createdAt": "Date"
}
```

Reminder types:
- `BEFORE_DUE_DATE`
- `DUE_DATE`

Statuses:
- `PENDING`
- `SENT`
- `FAILED`
- `SKIPPED`

Only schedule reminders for guests who have provided WhatsApp consent. Since the current guest collection stores only name and phone, the consent decision and its storage must be resolved before enabling automated WhatsApp messages. Do not send messages without a recorded consent mechanism.

#### 5.21 auditLogs

Stores important actions.

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "userId": "ObjectId",
  "action": "PAYMENT_CREATED",
  "entityType": "PAYMENT",
  "entityId": "ObjectId",
  "createdAt": "Date"
}
```

Do not store passwords, session tokens or unnecessary guest information in logs.

#### 5.22 counters

Stores invoice number sequences.

```json
{
  "_id": "ObjectId",
  "businessId": "ObjectId",
  "branchId": "ObjectId",
  "financialYear": "2026-27",
  "lastNumber": 1
}
```

Update this counter atomically when generating an invoice number.

Never reuse an issued invoice number, including when an invoice is voided.

### 6. Collection Relationships

```text
BUSINESS
  |
  |---- USERS
  |---- BRANCHES
           |
           |---- MANAGER ASSIGNMENTS
           |---- ROOMS
           |      |
           |      |---- BEDS
           |
           |---- GUESTS
           |      |
           |      |---- STAYS
           |              |
           |              |---- BED TRANSFERS
           |              |---- INVOICES
           |              |---- PAYMENTS
           |              |       |
           |              |       |---- PAYMENT ALLOCATIONS
           |              |       |---- GUEST CREDITS
           |              |
           |              |---- DEPOSITS
           |                      |
           |                      |---- SETTLEMENTS
           |
           |---- EXPENSES
           |---- WORKERS
           |      |
           |      |---- SALARY PAYMENTS
           |
           |---- REMINDERS
           |---- AUDIT LOGS
           |---- COUNTERS
```

References are stored using MongoDB ObjectIds. Do not duplicate complete documents inside other collections unless there is a specific reporting or historical requirement.

### 7. Important Database Indexes

Create these indexes:

| Collection | Index | Purpose |
|---|---|---|
| users | email (unique) | Prevent duplicate login accounts |
| branches | businessId + branchCode (unique) | Prevent duplicate branch codes |
| rooms | businessId + branchId + roomNumber | Room lookup |
| beds | businessId + branchId + roomId + bedNumber | Bed lookup |
| guests | businessId + phone | Guest search |
| stays | businessId + guestId | Guest stay history |
| stays | bedId + status | Active bed lookup |
| invoices | businessId + invoiceNumber (unique) | Unique invoices |
| payments | businessId + guestId + paymentDate | Payment history |
| paymentAllocations | paymentId + invoiceId | Allocation lookup |
| guestCredits | businessId + guestId + createdAt | Credit history |
| expenses | businessId + branchId + date | Expense reports |
| salaryPayments | workerId + paymentDate | Salary history |
| sessions | expiresAt (TTL) | Expired session cleanup |
| managerAssignments | branchId + status | Current manager lookup |

Additional constraints:
- Use a partial unique index or equivalent transaction-safe rule to allow only one active stay per bed.
- Allow only one active manager assignment per branch.
- Ensure a salary payment cannot create duplicate linked salary expenses.
- Ensure invoice counter updates are atomic.

### 8. Data Validation Rules

Validate data in NestJS and, where useful, with Mongoose schemas.

Examples:

1. Guest name cannot be empty.
2. Phone number must follow the accepted Indian phone format.
3. Rent and payment amounts must be positive.
4. Invoice balance cannot be negative.
5. A bed cannot be assigned to two active stays.
6. A manager cannot access an unassigned branch.
7. Payment allocations cannot exceed the valid payment amount.
8. Credit applications cannot exceed available credit.
9. A checkout settlement cannot exceed the deposit amount.
10. Invoice numbers must be unique.

### 9. Financial Consistency

Use MongoDB transactions for operations that update multiple related collections.

**Payment example**

When a guest pays ₹5,000:
1. Create the payment record.
2. Allocate ₹3,000 to the oldest unpaid invoice.
3. Create a guest credit transaction for the remaining ₹2,000.
4. Update invoice balances.
5. Commit the transaction.

If any required step fails, roll back the transaction.

**Salary example**

When a salary payment is recorded:
1. Create salary payment.
2. Create one Salaries expense.
3. Link the expense to the salary payment.
4. Commit both records together.

**Checkout example**

When a guest checks out:
1. Close the active stay.
2. Calculate outstanding rent.
3. Record deposit settlement.
4. Release the bed.
5. Commit the related changes together.

### 10. Multi-Tenant Security

Every database query must enforce business ownership.

For example:

```typescript
const guest = await this.guestModel.findOne({
  _id: guestId,
  businessId: currentUser.businessId
});
```

For branch managers, also check the assigned branch:

```typescript
const guest = await this.guestModel.findOne({
  _id: guestId,
  businessId: currentUser.businessId,
  branchId: currentUser.assignedBranchId
});
```

These checks must happen on the backend, not only in the frontend.

### 11. Backup and Recovery

- Enable MongoDB Atlas backups.
- Keep database credentials outside source code.
- Test database restoration.
- Restrict database access to authorized services.
- Do not expose database credentials to the frontend.

### 12. Final Database Decisions

The V1 database will use:

- MongoDB Atlas.
- Mongoose schemas.
- ObjectId references.
- Shared collections.
- businessId for business isolation.
- branchId for branch isolation.
- Integer paise for financial amounts.
- MongoDB transactions for important financial operations.
- Indexes for frequently used queries.
- No Aadhaar or document storage.
- No separate file-storage database or service.

**Design principle:** Keep the database easy to understand, maintain and extend. Add collections or fields only when a real product requirement needs them.