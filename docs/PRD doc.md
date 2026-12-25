# My Hostel Management
## Product Requirements Document (PRD V1.3)

### 1. Product Overview

My Hostel Management is a web application for hostel, PG and co-living owners to manage their daily operations from one place.

The system helps owners manage branches, rooms, beds, guests, stays, rent, payments, expenses and reports.

The application will be simple to use, responsive and suitable for desktop, tablet and mobile browsers.

### 2. Product Goals

- Manage multiple hostel branches from one owner account.
- Manage rooms and bed availability.
- Record guest stays and check-in/check-out.
- Manage monthly rent and invoices.
- Record full, partial and advance payments.
- Track expenses and worker salaries.
- View branch-wise and overall financial reports.
- Control branch manager access.

### 3. User Roles

**Owner**
- Has access to all branches under their business.
- Can create and manage branches.
- Can assign or replace branch managers.
- Can manage financial records and reports.
- Can configure manager permissions.
- Can correct or void payment records.

**Branch Manager**
- Can access only their assigned branch.
- Can perform activities allowed by the owner.
- Cannot access other branches.
- Cannot void or correct payments unless explicitly permitted by the owner.

Guests do not need an application login.

### 4. Business and Branch Management

- One owner account manages one business workspace.
- An owner can create multiple branches.
- Each branch can have one active manager.
- A branch can operate without a manager.
- The owner can replace a manager.
- Previous manager assignments must remain available in history.
- Branch data must remain separate from other businesses.

### 5. Room and Bed Management

- Add, edit and deactivate rooms.
- Add and manage beds within rooms.
- Track bed availability.
- Display occupied, vacant and maintenance beds.
- A bed cannot have more than one active stay.
- Record bed transfers when a guest moves to another bed.
- Keep previous stay and transfer history.

### 6. Guest and Stay Management

Store only the minimum operational information:

- Guest name.
- Guest phone number.

Do not collect or store:
- Aadhaar numbers.
- Other government identification numbers.
- Identity document photos.
- Rental agreement files.
- Guest photographs.
- Address or emergency-contact details.

Guest records can have multiple stays over time.

Guest records should be archived rather than permanently deleted during normal operations.

### 7. Check-in and Check-out

**Check-in**
- Select a guest or create a guest record.
- Select an available bed.
- Enter check-in date.
- Set monthly rent.
- Set deposit amount, if applicable.
- Create the stay record.

**Check-out**
- Record the checkout date.
- Calculate outstanding rent.
- Record deposit deductions or refunds.
- Release the bed.
- Close the stay while preserving its history.

### 8. Rent and Invoice Management

- Rent is calculated monthly.
- The rent cycle starts on the guest's check-in day.
- The monthly due date follows that cycle.
- Generate the invoice five days before the due date.
- No late fees in V1.
- Each invoice contains only the rent for that billing period.
- Older unpaid amounts are displayed separately as outstanding dues.

**Invoice number format**

`MHM-HYD01-2026-27-0001`

Rules:
- Financial year runs from April to March.
- Invoice numbers must be unique within the business.
- Used invoice numbers must never be reused.

### 9. Payment Management

Support:
- Full payments.
- Partial payments.
- Advance payments.

Payment allocation:
- Apply payments to the oldest unpaid invoice first.
- If money remains after unpaid invoices are covered, keep it as guest credit.
- Apply available guest credit to future invoices.
- Show payment history and remaining balances.

Only the owner can void or correct a payment.

Every payment correction must be recorded in the audit history.

### 10. Guest Credit

Maintain a simple credit balance for each guest.

Example:
- Guest pays ₹5,000.
- Outstanding rent is ₹3,000.
- ₹3,000 is allocated to rent.
- Remaining ₹2,000 becomes guest credit.

When a future invoice is generated, available credit can be applied to it.

Credit additions, applications and refunds must be recorded so the balance can be checked.

### 11. Deposit Management

- Record deposits separately from rent.
- Track deposit amount for each stay.
- At checkout, record deductions and refund amount.
- Deposit refunds and deductions must not be counted as normal rent income.

### 12. Expense Management

Owners and permitted managers can record expenses.

Examples:
- Electricity bill.
- Water bill.
- Repairs.
- Cleaning.
- Maintenance.

Expenses should include amount, category, date and branch.

### 13. Worker and Salary Management

- Add and manage worker records.
- Record salary payments.
- Each salary payment automatically creates exactly one corresponding Salaries expense.
- Avoid duplicate salary expenses.

### 14. Receipts

- Generate a payment receipt as a PDF when required.
- Receipt details come from the saved payment record.
- Users can download and manually share the receipt.
- No separate document-storage service is required.
- Voided payments must not produce valid receipts.

### 15. WhatsApp Reminders

- Send rent reminders one day before the due date.
- Send another reminder on the due date.
- Send reminders only when the guest has given WhatsApp consent.
- Do not send overdue reminders in V1.
- WhatsApp provider selection is a pending implementation decision.

### 16. Dashboard and Reports

The dashboard should show:

- Total beds.
- Occupied beds.
- Vacant beds.
- Occupancy percentage.
- Rent billed.
- Rent collected.
- Pending rent.
- Total expenses.
- Operating balance.

**Financial definitions**
- Rent billed: rent invoices generated for the selected period.
- Rent collected: payments allocated to rent for the selected period.
- Pending rent: unpaid invoice balances.
- Operating balance: rent collected minus recorded expenses.
- Occupancy: occupied beds divided by total active beds.

Reports should support daily, weekly and monthly views, with branch-wise and overall views for the owner.

### 17. Manager Permissions

The owner can control a simple set of permissions for each branch manager:

- Manage rooms and beds.
- Manage guest and stay records.
- Manage rent and invoices.
- Record payments.
- Manage expenses and workers.
- View reports.

The owner always retains full access to the business.

### 18. Security and Privacy

- Secure email and password login.
- Passwords stored as secure hashes.
- Cookie-based sessions.
- Owners can access only their own business data.
- Managers can access only their assigned branch.
- Financial actions must be checked on the backend.
- Maintain an audit history for important actions.
- Do not store Aadhaar numbers or guest documents.

### 19. Non-Functional Requirements

- Responsive website for desktop, tablet and mobile.
- English language in V1.
- Indian Rupees (INR).
- Indian Standard Time (IST).
- Daily database backups.
- Owner data export.
- Target response time under three seconds for normal operations at a branch with up to 200 beds.

### 20. Expected Scale

Initial planning target:

- 100 owner accounts.
- 10 branches per owner.
- 200 beds per branch.

This is a planning target, not a guaranteed performance result.

### 21. Technology

- Frontend: React + TypeScript.
- Backend: Node.js + NestJS + TypeScript.
- Database: MongoDB Atlas.
- API: REST.
- UI: Tailwind CSS + shadcn/ui.
- Frontend hosting: Vercel.
- Backend hosting: Render.
- Database hosting: MongoDB Atlas.
- Data fetching: TanStack Query.
- Forms and validation: React Hook Form + Zod.
- Testing during V1 development: Postman API testing.

### 22. Out of Scope for V1

- Native Android and iOS applications.
- Guest login or guest portal.
- Aadhaar or other government ID collection.
- Document and photo uploads.
- Online payment gateway.
- Subscription billing.
- Advanced AI features.
- Additional languages.
- Automated overdue WhatsApp reminders.

### 23. Open Decisions Before Release

- Select a WhatsApp provider.
- Confirm GST and invoice requirements with an appropriate tax professional.
- Finalize record-retention and deletion rules.
- Review privacy and legal requirements before launch.