# kiranaAI --- Product Requirements & Project Plan

**Document version:** 1.0\
**Date:** 24 November 2026\
**Product:** kiranaAI\
**Market:** Nepal-first, designed for small businesses across categories

------------------------------------------------------------------------

## 1. Product vision

**kiranaAI is a personalized AI business manager for small
businesses.** It helps an owner understand and manage day-to-day
business operations through natural voice and text conversations, while
maintaining reliable business records and keeping the owner in control
of every consequential action.

### Product promise

"Every shop owner gets a personal AI business manager who understands
their shop, maintains their business records, performs authorized
operations, and helps them make better decisions."

### Core principles

1.  **Conversation-first:** voice and text are equally important ways to
    interact.
2.  **Business-aware:** the assistant uses the selected business's
    products, customers, suppliers, transactions, tasks, and preferences
    as context.
3.  **Action-oriented:** the assistant can propose controlled business
    operations, not merely answer questions.
4.  **Owner in control:** every business-changing action requires
    explicit user confirmation.
5.  **Accessible UX:** interfaces should work for non-technical owners
    and busy operators.
6.  **Nepal-first:** NPR, Asia/Kathmandu, Nepali, English, and mixed
    Nepali-English are first-class.
7.  **Reliable records:** the backend is the source of truth for
    financial, inventory, and operational data.
8.  **Tenant isolation:** each business's information and AI context
    remain isolated.

------------------------------------------------------------------------

## 2. Target users and market

### Initial target market

Small businesses across categories, not limited to kirana shops. The
product should be configurable for retail, grocery, clothing,
electronics, stationery, service businesses, and other small operators.

### Primary user

A business owner who needs a simple way to: - Record sales, purchases,
expenses, and payments. - Track stock and low-stock products. - Track
customers, suppliers, and outstanding credit (udhar). - Remember
follow-ups, tasks, and orders. - Ask questions about business
performance. - Get useful summaries without manually navigating complex
reports.

### UX implications

-   Minimize setup and bookkeeping friction.
-   Use familiar language and clear labels.
-   Make high-frequency tasks fast.
-   Support keyboard/mouse workflows on desktop and touch/voice
    workflows on mobile.
-   Show clear previews before committing changes.
-   Make errors, uncertainty, and missing information visible.

------------------------------------------------------------------------

## 3. Product scope

### 3.1 Core modules

1.  Authentication and account management
2.  Multiple businesses per user account
3.  Business profile and settings
4.  Subscription and plan management
5.  AI assistant (text and voice)
6.  Conversation history
7.  Inventory and product categories
8.  Inventory movements and stock adjustments
9.  Customers
10. Customer credit / udhar ledger
11. Sales and sale items
12. Payments
13. Suppliers
14. Purchases and purchase items
15. Expenses
16. Tasks, to-dos, orders, and follow-ups
17. Reports and business insights
18. Notifications
19. Global search
20. Attachments and document storage
21. Audit logs and security controls

### 3.2 Future enhancements

-   Invoice and bill scanning
-   Barcode and QR workflows
-   Smart reorder suggestions
-   Drafting customer/supplier communications
-   Daily opening and closing reports
-   Advisor-style business insights
-   Offline-first workflows and synchronization
-   Employee roles and granular permissions
-   QR payment reconciliation
-   Receipts and invoice templates
-   Customer loyalty
-   Demand forecasting

Future enhancements should not delay a secure, useful MVP.

------------------------------------------------------------------------

## 4. Platforms and technology decisions

  Layer                       Selected technology
  --------------------------- ------------------------------------
  Mobile app                  React Native + TypeScript
  Web app                     Next.js + TypeScript
  Core backend                Java 21 + Spring Boot
  AI orchestration service    Python + FastAPI
  Primary database            PostgreSQL
  Cache / short-lived state   Redis
  Object storage              S3-compatible storage
  Packaging                   Docker
  CI/CD                       GitHub Actions
  Observability               OpenTelemetry, Prometheus, Grafana

### Architecture approach

Use a **modular monolith** for the core Java backend initially, with a
separately deployed Python AI orchestration service. This keeps the
initial system understandable and maintainable while preserving clear
module boundaries and the option to split services later when scale or
team structure justifies it.

### High-level architecture

``` text
Web app (Next.js)             Mobile app (React Native)
         \                         /
          \                       /
             HTTPS / API layer
                     |
          Java 21 / Spring Boot
       (auth, tenant, business logic,
        transactions, permissions,
        reports, audit, subscriptions)
             |              |
         PostgreSQL        Redis
             |
       Object storage (S3-compatible)

             Java backend
                  |
       controlled AI tool interface
                  |
        Python / FastAPI AI service
       (intent, context, orchestration,
        model calls, speech integrations)
                  |
             LLM providers
```

The AI service must not connect directly to PostgreSQL or perform
unrestricted database operations. It calls narrowly scoped backend
tools.

------------------------------------------------------------------------

## 5. Web application UX/UI requirements

The web app is a full business-management workspace, not a stretched
mobile app.

### 5.1 Main layout

-   Persistent left sidebar for primary navigation.
-   Top bar containing business switcher, global search, notifications,
    and account menu.
-   Main workspace for dashboards, tables, forms, and reports.
-   Persistent or expandable AI assistant panel on the right.
-   Dedicated AI workspace for longer conversations and action review.
-   Responsive behavior for laptop, desktop, and tablet widths.

### 5.2 Navigation

Recommended primary navigation: - Overview - AI Assistant - Sales -
Inventory - Customers - Credit / Udhar - Suppliers - Purchases -
Expenses - Tasks - Reports

Secondary navigation: - Notifications - Subscription - Business
settings - Account settings

### 5.3 Web design goals

-   Calm, trustworthy, modern business software.
-   Strong information hierarchy and readable data tables.
-   Avoid visual clutter and excessive dashboard cards.
-   Use clear status labels for paid, pending, overdue, low stock, and
    draft.
-   Use consistent spacing, typography, color tokens, form controls, and
    table patterns.
-   Make important actions discoverable without overwhelming new users.
-   Provide empty states with useful next steps.
-   Include loading, success, validation, permission-denied, and error
    states.
-   Confirm destructive and financially consequential actions.
-   Use accessible contrast, focus states, labels, and keyboard
    navigation.

### 5.4 Web screen inventory

  -----------------------------------------------------------------------
  ID                      Screen                  Primary requirements
  ----------------------- ----------------------- -----------------------
  W01                     Login                   Email/phone login,
                                                  password, recovery,
                                                  clear validation

  W02                     Registration            Create account, verify
                                                  contact, terms consent

  W03                     Business onboarding     Business name,
                                                  category, address,
                                                  currency, language,
                                                  timezone

  W04                     Business switcher       List businesses,
                                                  current selection, add
                                                  business

  W05                     Dashboard               Revenue, sales,
                                                  expenses, cash/credit
                                                  overview, low stock,
                                                  due payments, recent
                                                  activity

  W06                     AI workspace            Conversation,
                                                  voice/text entry,
                                                  business context,
                                                  action preview and
                                                  confirmation

  W07                     Sales list              Search, filters, date
                                                  range, status, totals,
                                                  create sale

  W08                     Sale details            Items, quantities,
                                                  payments, balance,
                                                  customer,
                                                  audit/activity,
                                                  reversal workflow

  W09                     Inventory               Product table, stock,
                                                  category, price,
                                                  low-stock filter,
                                                  import/export

  W10                     Product details         Product information,
                                                  stock history,
                                                  movements, edit

  W11                     Customers               Search, customer list,
                                                  outstanding balance,
                                                  create customer

  W12                     Customer profile        Contact details, sales,
                                                  payment history, notes

  W13                     Credit ledger           Customer balances, due
                                                  dates, payment
                                                  recording, aging

  W14                     Suppliers               Supplier list,
                                                  balances, contact
                                                  details

  W15                     Purchases               Purchase list,
                                                  supplier, items,
                                                  payment status

  W16                     Expenses                Expense list,
                                                  categories, date
                                                  filters, attachments

  W17                     Tasks                   To-dos, follow-ups, due
                                                  dates, priorities,
                                                  completion

  W18                     Reports                 Sales, profit/cost
                                                  views where supported
                                                  by data, expenses,
                                                  inventory, receivables,
                                                  date filters, export

  W19                     Notifications           Low stock, due
                                                  payments, reminders,
                                                  system alerts

  W20                     Subscription            Current plan,
                                                  per-business billing,
                                                  usage, invoices,
                                                  upgrade flow

  W21                     Business settings       Business profile,
                                                  preferences, team/roles
                                                  when enabled

  W22                     Account settings        Profile, security,
                                                  sessions, language,
                                                  notification
                                                  preferences
  -----------------------------------------------------------------------

### 5.5 Key web screen behavior

**Dashboard** - Default date range with an easy date selector. - Clearly
distinguish sales, collections, expenses, and outstanding credit. -
Every metric should link to its underlying records. - Avoid presenting
estimated profit as authoritative unless cost data is complete.

**AI workspace** - Show the selected business and context. - Display
voice transcription before execution; allow editing. - Distinguish
informational answers from proposed actions. - Show a human-readable
action preview with affected records and values. - Require explicit
confirmation for every write action. - Support cancel, clarify, and edit
before confirmation. - Show execution result and link to the resulting
record.

**Tables** - Search, sorting, filters, pagination, and clear empty
states. - Preserve filters when navigating to a record and back. - Bulk
actions only where permissions and safety rules allow. - Export/import
must be permission checked and auditable.

**Reports** - Clearly label the selected date range and business. - Use
backend-calculated figures. - Explain unavailable or incomplete metrics
rather than fabricating values. - Allow export where authorized.

------------------------------------------------------------------------

## 6. Mobile application UX requirements

Mobile prioritizes fast daily operations, voice interaction, and quick
review.

### Primary navigation

-   Home
-   Inventory
-   AI Assistant (prominent central action)
-   Ledger
-   Reports

### Mobile screen inventory

M01 Splash\
M02 Welcome / authentication\
M03 Account registration\
M04 Business setup\
M05 Business switcher\
M06 Home dashboard\
M07 AI assistant\
M08 Conversation history\
M09 Inventory overview\
M10 Product details\
M11 Add/edit product\
M12 Inventory movement\
M13 Customer list\
M14 Customer details\
M15 Credit ledger\
M16 Sales ledger\
M17 Sale creation\
M18 Expense management\
M19 Purchase management\
M20 Supplier management\
M21 Task manager\
M22 Reports\
M23 Notifications\
M24 Settings\
M25 Subscription\
M26 Add business

Mobile and web must share the same business rules, permission model, and
data definitions.

------------------------------------------------------------------------

## 7. AI assistant requirements

### 7.1 Supported interaction

-   Text and voice are equally supported.
-   Support Nepali, English, and mixed Nepali-English.
-   Resolve references using the selected business's data.
-   Ask clarifying questions when the requested product, customer,
    supplier, date, amount, or operation is ambiguous.
-   Make it clear which business is being discussed.

### 7.2 AI action lifecycle

``` text
User voice/text request
        |
Intent and entity extraction
        |
Retrieve selected-business context
        |
Create structured action proposal
        |
Backend validates tenant, permission,
business rules, and current state
        |
Show human-readable preview
        |
User explicitly confirms or cancels
        |
Backend revalidates proposal and state
        |
Execute transaction safely
        |
Return authoritative result
        |
Write audit record
```

### 7.3 Mandatory safety rules

1.  Every business-changing action requires explicit confirmation.
2.  Confirmation is bound to the exact proposed action and expires when
    material data changes or the proposal expires.
3.  Revalidate permissions and business state at execution time.
4.  Do not treat silence, ambiguous speech, or a model-generated
    assumption as confirmation.
5.  Show and allow editing of voice transcription before confirmation.
6.  Ask for clarification when entity matching is uncertain.
7.  Deletion and reversal require stronger safeguards and clear
    consequences.
8.  Use idempotency keys to prevent duplicate writes.
9.  Record actor, business, action, timestamp, outcome, and relevant
    before/after references in the audit trail.
10. The AI must never calculate authoritative financial totals when the
    backend can calculate them.

### 7.4 AI boundaries

-   AI does not execute SQL.
-   AI does not write directly to the database.
-   AI does not bypass backend authorization.
-   AI does not invent missing transaction data.
-   AI proposes operations through controlled backend tools.
-   Backend validation and calculations are authoritative.
-   AI responses must distinguish verified facts, estimates, and missing
    data.

------------------------------------------------------------------------

## 8. Backend business rules and data requirements

### 8.1 Core entities

-   User
-   Business
-   BusinessMembership
-   Subscription
-   Plan
-   Product
-   ProductCategory
-   InventoryMovement
-   Customer
-   CustomerLedgerEntry
-   Supplier
-   SupplierLedgerEntry
-   Sale
-   SaleItem
-   Payment
-   Expense
-   Purchase
-   PurchaseItem
-   Task
-   Conversation
-   Message
-   AIAction
-   AuditLog
-   Notification
-   Attachment

### 8.2 Data rules

-   Use UUID identifiers.
-   Store timestamps consistently and render using the business/user
    timezone.
-   Default timezone: `Asia/Kathmandu`.
-   Default currency: `NPR`; currency must remain explicit on monetary
    records.
-   Store money using exact decimal types, never binary floating point.
-   Use database constraints and indexes for integrity and common query
    paths.
-   Preserve financial and inventory history; correct mistakes through
    reversal/adjustment entries rather than silently rewriting history.
-   Keep each business's data independent.
-   One user account may have access to multiple businesses.
-   Subscription is per business initially; future bundles may be added.
-   Store attachments in object storage and enforce business-level
    authorization on every access.

### 8.3 Transaction integrity

A sale must be handled atomically. Depending on the sale, one
transaction may need to coordinate: - Sale header - Sale items -
Payments - Inventory movements - Customer credit ledger - Audit record

If any required operation fails, the transaction must not leave partial
business state.

### 8.4 Roles

Initial release: business owner.

Future roles: - Manager - Accountant - Inventory manager - Sales
employee - Read-only

Authorization must be enforced by the backend, not merely hidden in the
UI.

------------------------------------------------------------------------

## 9. Security, privacy, and reliability

-   Secure authentication and session management.
-   Backend-enforced role and tenant authorization.
-   Strict tenant isolation across APIs, database queries, cache keys,
    files, AI context retrieval, logs, and exports.
-   TLS for data in transit and encryption at rest where supported.
-   Secrets stored outside source control.
-   Input validation and output encoding.
-   Rate limiting and abuse controls.
-   Audit logging for sensitive and business-changing actions.
-   Backup and restore procedures with tested recovery.
-   Observability with correlation IDs and structured logs.
-   Avoid logging secrets, credentials, or unnecessary sensitive
    business data.
-   Define retention and deletion policies before production launch.
-   Test cross-tenant access explicitly.

------------------------------------------------------------------------

## 10. API and integration principles

-   Version APIs deliberately.
-   Use DTOs and validation at API boundaries.
-   Keep domain/business logic out of controllers.
-   Use consistent error response formats.
-   Support pagination and filtering for large lists.
-   Use idempotency for retryable write operations.
-   Use explicit transaction boundaries.
-   AI tools should map to narrow, documented backend capabilities.
-   Every AI tool call must carry authenticated user and
    selected-business context from trusted server-side state; never
    trust tenant identifiers supplied only by the model.

------------------------------------------------------------------------

## 11. Non-functional requirements

  -----------------------------------------------------------------------
  Area                                Requirement
  ----------------------------------- -----------------------------------
  Correctness                         Backend is authoritative for stock,
                                      balances, totals, and reports

  Security                            Tenant isolation and server-side
                                      authorization

  Usability                           Common daily tasks should require
                                      minimal steps

  Accessibility                       Keyboard navigation, visible focus,
                                      labels, readable contrast

  Performance                         Paginated queries; avoid loading
                                      entire ledgers into the browser

  Reliability                         Atomic writes, idempotency,
                                      backup/restore, clear failure
                                      handling

  Observability                       Structured logs, traces, metrics,
                                      correlation IDs

  Maintainability                     Modular code, tests, documented
                                      boundaries

  Localization                        Nepali, English, mixed-language
                                      support

  Time/currency                       NPR default and Asia/Kathmandu
                                      timezone, with explicit stored
                                      currency
  -----------------------------------------------------------------------

Performance targets should be established through measurement and load
testing before being treated as contractual SLAs.

------------------------------------------------------------------------

## 12. Testing and acceptance strategy

### 12.1 Testing layers

-   Unit tests for domain rules and calculations.
-   Integration tests for database transactions and repository behavior.
-   API tests for validation, authorization, and error contracts.
-   Contract tests between Java backend and Python AI service.
-   End-to-end tests for critical web and mobile workflows.
-   Security tests for tenant isolation, IDOR, authentication, and
    authorization.
-   AI evaluation tests for intent extraction, ambiguity, tool
    selection, and refusal to act without confirmation.
-   Load tests for expected concurrent users and large ledgers.
-   Backup/restore and failure-recovery tests.

### 12.2 MVP acceptance criteria

The MVP is not ready until: - A user can register and create or access a
business. - A user can switch between businesses without data leakage. -
A user can manage products and stock movements. - A user can record
sales, payments, expenses, purchases, customers, suppliers, and
credit. - Backend totals and balances reconcile with ledger entries. -
AI can answer questions using the selected business's authorized
context. - AI write actions always show a preview and require explicit
confirmation. - Duplicate retries do not create duplicate financial or
inventory records. - Audit history is available for important changes. -
Web and mobile enforce the same business rules. - Cross-tenant security
tests pass. - Core user flows have automated regression coverage.

------------------------------------------------------------------------

## 13. Delivery plan and milestones

The plan is staged to reduce risk. Each phase should end with a
demonstrable, tested increment.

### Phase 0 --- Product and technical foundation

**Deliverables** - Confirm MVP scope and user journeys. - Design system
and navigation. - Repository structure and coding standards. -
Architecture decision records. - Development, staging, and production
environment plan. - CI pipeline and baseline observability.

**Exit criteria:** team can build, test, and deploy a minimal vertical
slice.

### Phase 1 --- Identity, business, and tenant foundation

**Deliverables** - Registration, login, session handling. - Business
creation and switching. - Business membership model. - Tenant-aware API
and database access. - Initial subscription model scaffolding.

**Exit criteria:** automated tests prove users cannot access another
business's records.

### Phase 2 --- Core business records

**Deliverables** - Products, categories, inventory movements. -
Customers and customer ledger. - Suppliers and supplier ledger. - Sales,
sale items, payments. - Purchases and expenses. - Tasks and activity
history.

**Exit criteria:** core records can be created, viewed, corrected
safely, and reconciled.

### Phase 3 --- Web and mobile workflows

**Deliverables** - Web dashboard and management workspace. - Mobile
daily-use workflows. - Tables, filters, forms, empty/loading/error
states. - Search, notifications, and settings. - Responsive and
accessibility pass.

**Exit criteria:** users can complete the primary business workflows
without AI.

### Phase 4 --- AI assistant read capabilities

**Deliverables** - Python AI orchestration service. - Business-scoped
context retrieval. - Text assistant. - Read-only backend tools for
inventory, sales, credit, expenses, and reports. - Evaluation set for
common Nepali, English, and mixed-language questions.

**Exit criteria:** AI answers are grounded in backend data and respect
business boundaries.

### Phase 5 --- Controlled AI write actions and voice

**Deliverables** - Structured action proposals. - Preview, edit,
confirm, and cancel UI. - Expiring action confirmation. - Backend
revalidation and idempotency. - Audit events. - Voice input,
transcription review, and multilingual evaluation.

**Exit criteria:** no business-changing action can execute without
explicit confirmation and backend validation.

### Phase 6 --- Reports, subscriptions, and operational hardening

**Deliverables** - Reports and exports. - Per-business subscription
lifecycle. - Monitoring, alerting, backup/restore. - Security review and
penetration testing. - Performance and reliability testing. - Support
and incident runbooks.

**Exit criteria:** production readiness review is passed.

### Phase 7 --- Pilot launch and iteration

**Deliverables** - Small-business pilot cohort in Nepal. - Onboarding
and support process. - Usage and quality analytics. - Feedback triage
and prioritized fixes. - Release and rollback process.

**Exit criteria:** pilot users can complete core jobs reliably; major
correctness, trust, and usability issues are resolved.

------------------------------------------------------------------------

## 14. Initial development backlog

### P0 --- Must have for MVP

-   Authentication and business onboarding
-   Tenant isolation
-   Business switcher
-   Product and inventory management
-   Customer and credit ledger
-   Sales and payment recording
-   Supplier and purchase management
-   Expense tracking
-   Tasks and reminders
-   Dashboard and essential reports
-   AI read-only assistant
-   Confirmed AI write-action workflow
-   Audit logs
-   Core web and mobile flows
-   Automated tests and deployment pipeline

### P1 --- Important after core MVP

-   Voice assistant improvements
-   Attachments and invoice capture
-   Import/export
-   More detailed reporting
-   Employee roles and permissions
-   Subscription billing automation
-   Advanced notifications

### P2 --- Later

-   Barcode/QR workflows
-   Offline synchronization
-   Forecasting and recommendations
-   Loyalty features
-   Payment reconciliation integrations
-   Advanced multi-location operations

------------------------------------------------------------------------

## 15. Key risks and mitigations

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Incorrect AI interpretation changes Preview, explicit confirmation,
  business records                    clarification, backend validation

  Cross-business data leakage         Tenant context from trusted auth
                                      state; automated isolation tests

  Financial or stock mismatch         Exact decimal arithmetic,
                                      append-only ledgers, atomic
                                      transactions

  Duplicate writes after retries      Idempotency keys and unique
                                      constraints

  Voice transcription errors          Show editable transcript before
                                      action proposal

  Scope expansion                     Protect MVP priorities; defer P1/P2
                                      features

  Over-engineered services            Start with modular monolith plus
                                      separate AI service

  Misleading reports                  Backend calculations, explicit date
                                      ranges, disclose incomplete data

  Low adoption                        Fast onboarding, simple language,
                                      pilot with real owners
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 16. Product decisions register

These decisions are considered established unless deliberately
revisited:

-   Initial market includes small businesses across categories.
-   Voice and text are equally supported.
-   One account can manage multiple businesses.
-   Mobile: React Native + TypeScript.
-   Web: Next.js + TypeScript.
-   Core backend: Java 21 + Spring Boot.
-   AI orchestration: Python + FastAPI.
-   Data: PostgreSQL, Redis, S3-compatible object storage.
-   Deployment: Docker and GitHub Actions.
-   Observability: OpenTelemetry, Prometheus, Grafana.
-   Architecture: modular monolith plus separate AI service.
-   Nepal-first defaults: NPR, Asia/Kathmandu, Nepali/English/mixed.
-   Subscription: per business initially.
-   Backend is the source of truth.
-   AI cannot directly access SQL/database writes.
-   Every business-changing AI action requires explicit user
    confirmation.

------------------------------------------------------------------------

## 17. Open decisions to resolve before production

These are implementation decisions, not reasons to block early design
and prototyping:

-   Exact authentication method and supported login identifiers.
-   Payment gateway and subscription collection approach for Nepal.
-   LLM and speech-to-text providers, fallback strategy, and
    data-processing terms.
-   Hosting region, data residency, and backup region.
-   Tax/VAT and invoice requirements for supported business categories.
-   Offline synchronization scope and conflict resolution.
-   Data retention, account deletion, and business closure policies.
-   Final performance targets and service-level objectives.
-   Whether the first pilot requires employee accounts or owner-only
    access.

------------------------------------------------------------------------

## 18. Definition of done

A feature is complete when: 1. Its user journey and edge cases are
documented. 2. UI states include loading, empty, success, validation,
and error behavior. 3. Backend authorization and tenant boundaries are
enforced. 4. Business rules are implemented server-side. 5. Unit and
relevant integration/API tests pass. 6. Audit and observability
requirements are met. 7. Accessibility and responsive behavior are
checked. 8. Documentation is updated. 9. The feature is demonstrated in
a staging environment. 10. No unresolved critical security or
data-integrity issue remains.
