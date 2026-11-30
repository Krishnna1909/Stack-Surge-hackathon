# FinBridge: Privacy-First AI-Assisted Customer Onboarding

A MERN + Claude API prototype that helps a fintech company onboard customers faster. Customers upload Aadhaar and PAN, the backend extracts and validates the details, and employees review each application with an AI-generated explanation of what needs attention. The employee always makes the final decision.

> FinBridge Financial Services is a fictional company. All documents and customer details used in this project are synthetic.

---

## 1. Problem Statement

Customer onboarding at fintech companies depends on manual document review. Employees open every Aadhaar and PAN, read the details by eye, compare names and dates across documents, and decide whether the application can proceed. This creates three problems:

- **Slow and repetitive review.** Most applications are routine, but each one takes the same manual effort.
- **Inconsistent decisions.** Small differences such as a missing middle name or an OCR typo are judged differently by different reviewers.
- **No visibility for customers.** Customers cannot see where their application stands and have to contact support to find out.

At the same time, identity documents are highly sensitive, so any automation must avoid exposing personal data, especially to external AI services.

### Our goal

Build an onboarding workflow where:

1. Deterministic backend rules extract and validate document data.
2. An AI layer explains the findings and tells employees what to look at, without ever seeing raw documents or personal identifiers.
3. Employees keep full control over approval, rejection and correction requests.
4. Customers can track their application status in real time.

### Assumptions and scope

- Supported documents: Aadhaar and PAN, as JPG or PNG images with a controlled set of synthetic layouts.
- OCR and format checks do not prove a document is genuine. Real identity verification through authorised government channels is out of scope and is simulated.
- Two roles only: customer and employee. Employee accounts are seeded, not self-registered.

---

## 2. System Architecture

```mermaid
flowchart TD
    subgraph Client["React Frontend"]
        CP[Customer Portal]
        ED[Employee Dashboard]
    end

    subgraph API["Node.js + Express API"]
        AUTH[Auth & Role Middleware]
        APP[Application Workflow]
        UP[Upload Handler - Multer]
    end

    subgraph Processing["Backend Processing Services"]
        OCR[OCR Service<br/>Tesseract.js]
        PARSE[Document Parser<br/>Aadhaar / PAN]
        VAL[Validation Service<br/>Rule-based checks + priority]
        PRIV[Privacy Service<br/>Allowlist filter]
        AIV[AI Response Validator<br/>Schema checks]
    end

    CLAUDE[(Claude API)]
    DB[(MongoDB)]
    STORE[(Private Document Storage)]

    CP --> AUTH
    ED --> AUTH
    AUTH --> APP
    APP --> UP
    UP --> STORE
    UP --> OCR --> PARSE --> VAL --> PRIV
    PRIV -- minimised findings only --> CLAUDE
    CLAUDE --> AIV
    AIV --> DB
    VAL --> DB
    APP --> DB
```

### Core design principle

| Layer | Responsibility |
|---|---|
| Backend rules | Extract data, run validation checks, assign review priority |
| Claude | Interpret findings, explain issues, suggest what the employee should inspect |
| Employee | Make the final decision: approve, reject or request correction |

Claude never approves or rejects a customer, and an AI response can never change an application's status.

---

## 3. Application Flow

```mermaid
sequenceDiagram
    actor C as Customer
    participant FE as React
    participant BE as Express API
    participant PS as Processing Services
    participant AI as Claude API
    actor E as Employee

    C->>FE: Register / Login
    C->>FE: Create application, upload Aadhaar + PAN
    FE->>BE: POST /applications/:id/documents
    BE->>PS: OCR → Parse → Validate
    PS->>PS: Privacy filter (allowlist)
    PS->>AI: Minimised validation findings
    AI-->>PS: Structured review JSON
    PS->>BE: Validated AI report
    BE-->>C: Status: UNDER_REVIEW
    E->>FE: Open application
    FE->>BE: Fetch details, findings, AI summary
    E->>BE: Approve / Reject / Request correction
    BE-->>C: Status updated (APPROVED / REJECTED / ACTION_REQUIRED)
```

### Step by step

1. **Register and log in.** The customer creates an account. Passwords are hashed with bcrypt.
2. **Create application.** The customer fills in basic details.
3. **Upload documents.** Aadhaar and PAN are checked for file type, size and corruption, then stored privately.
4. **OCR.** Tesseract.js extracts text and confidence scores.
5. **Parsing.** Separate parsers convert text into structured fields for each document type.
6. **Validation.** Rule-based checks run and the backend assigns a review priority.
7. **Privacy filtering.** Only allowlisted, non-identifying findings are passed on.
8. **AI review.** Claude generates a summary, explains issues and suggests employee actions.
9. **Employee decision.** The employee inspects documents and findings and records a decision with a reason.
10. **Customer tracking.** The customer sees the current status, timeline and any required action.

### Validation checks

| Check | Rule |
|---|---|
| Document presence | Both Aadhaar and PAN uploaded |
| PAN format | Matches `^[A-Z]{5}[0-9]{4}[A-Z]$` |
| PAN holder type | 4th character is `P` for an individual |
| PAN surname initial | 5th character matches first letter of surname on the PAN |
| Required fields | Name and DOB extracted with sufficient OCR confidence |
| DOB comparison | DOB matches across documents, or year only if Aadhaar shows year of birth |
| Name comparison | `EXACT_MATCH`, `POSSIBLE_VARIATION`, `POSSIBLE_MISMATCH` or `UNABLE_TO_COMPARE` |

### Application statuses

| Status | Meaning |
|---|---|
| `SUBMITTED` | Customer submitted the application |
| `PROCESSING` | Backend is processing documents |
| `UNDER_REVIEW` | Awaiting employee review |
| `ACTION_REQUIRED` | Customer must provide clarification or corrected documents |
| `APPROVED` | Employee approved the application |
| `REJECTED` | Employee rejected the application |

Allowed transitions are enforced in the backend. Rejection and correction requests require a reason.

---

## 4. Database Schema

MongoDB collections. Original documents are kept in private file storage, and only references are stored in the database.

```mermaid
erDiagram
    USERS ||--o{ APPLICATIONS : creates
    APPLICATIONS ||--o{ DOCUMENTS : has
    APPLICATIONS ||--o| EXTRACTED_DATA : produces
    APPLICATIONS ||--o{ AI_REPORTS : receives
    APPLICATIONS ||--o{ STATUS_HISTORY : tracks
    USERS ||--o{ AUDIT_LOGS : performs
```

### Users

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `fullName` | String | |
| `email` | String | Unique |
| `phone` | String | |
| `passwordHash` | String | bcrypt |
| `role` | String | `CUSTOMER` or `EMPLOYEE` |
| `createdAt` | Date | |

### Applications

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `applicationRef` | String | e.g. `APP-101` |
| `customerId` | ObjectId | Ref: Users |
| `status` | String | See status table |
| `reviewPriority` | String | Set by backend rules |
| `assignedEmployeeId` | ObjectId | Ref: Users, optional |
| `createdAt` / `updatedAt` | Date | |

### Documents

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `applicationId` | ObjectId | Ref: Applications |
| `documentType` | String | `AADHAAR` or `PAN` |
| `storageRef` | String | Private path, never a public URL |
| `mimeType` | String | Verified by file content |
| `processingStatus` | String | `UPLOADED`, `PROCESSED`, `FAILED` |
| `uploadedAt` | Date | |

### ExtractedData

| Field | Type | Notes |
|---|---|---|
| `applicationId` | ObjectId | Ref: Applications |
| `aadhaarMasked` | String | Last 4 digits only, e.g. `XXXX XXXX 1234` |
| `panMasked` | String | Partially masked |
| `ocrConfidence` | Object | Per document and field |
| `validationResults` | Object | Output of the validation service |

### AIReports

| Field | Type | Notes |
|---|---|---|
| `applicationId` | ObjectId | Ref: Applications |
| `summary` | String | Length-limited |
| `issues` | Array | `{ field, severity, explanation, suggestedAction }` |
| `payloadSent` | Object | The exact minimised payload, for audit |
| `model` | String | |
| `createdAt` | Date | |

### StatusHistory

| Field | Type | Notes |
|---|---|---|
| `applicationId` | ObjectId | Ref: Applications |
| `fromStatus` / `toStatus` | String | |
| `changedBy` | ObjectId | Ref: Users |
| `reason` | String | Required for rejection and correction |
| `customerMessage` | String | Customer-facing instruction |
| `changedAt` | Date | |

### AuditLogs

| Field | Type | Notes |
|---|---|---|
| `actorId` | ObjectId | Ref: Users |
| `action` | String | e.g. `DOCUMENT_VIEWED`, `STATUS_CHANGED` |
| `applicationId` | ObjectId | |
| `timestamp` | Date | No document contents are logged |

---

## 5. Privacy and AI Safety

- **Allowlist, not blocklist.** Only predefined fields reach Claude. Names, full ID numbers, DOB, phone, email and document images are never sent.
- **Pseudonymised name comparison.** For name reasoning, the backend replaces name tokens with placeholders such as `[T1, T2, T3]`, so Claude can judge a likely variation without seeing a real name.
- **Untrusted input.** Document text is never passed to Claude, which blocks prompt injection from uploaded files.
- **Output validation.** Claude's JSON response is schema-checked, statuses are restricted to an allowed list, and unexpected fields are rejected. A fallback message is used if the AI call fails.
- **API key safety.** The Claude API key lives only in the server `.env` and is never committed or sent to the frontend.
- **Access control.** Every protected route checks authentication, role and application ownership on the server.

---

## 6. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register customer |
| POST | `/api/auth/login` | Login |
| POST | `/api/applications` | Create application |
| GET | `/api/applications/my` | Customer's applications |
| POST | `/api/applications/:id/documents` | Upload documents |
| GET | `/api/applications/:id/status` | Customer checks status |
| GET | `/api/employee/applications` | Employee application list |
| GET | `/api/employee/applications/:id` | Application details |
| GET | `/api/employee/applications/:id/documents/:docId` | Protected document access |
| POST | `/api/employee/applications/:id/review` | Record employee decision |
| POST | `/api/employee/applications/:id/ai-review` | Generate or regenerate AI report |

---

## 7. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Backend | Node.js, Express |
| Database | MongoDB |
| File upload | Multer |
| OCR | Tesseract.js |
| AI | Claude API |
| Auth | JWT, bcrypt |

---

## 8. Repository Structure

```
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── App.jsx
├── server/
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   ├── services/
│   │   ├── ocrService.js
│   │   ├── documentParser.js
│   │   ├── validationService.js
│   │   ├── privacyService.js
│   │   ├── claudeService.js
│   │   └── aiResponseValidator.js
│   └── server.js
├── docs/
│   ├── 01-problem-framing.md
│   ├── 02-design.md
│   ├── ai-design.md
│   └── test-results.md
├── .env.example
└── README.md
```

---

## 9. Setup

Setup instructions will be added as the build progresses.

```bash
git clone https://github.com/Krishnna1909/Stack-Surge-hackathon.git
cd Stack-Surge-hackathon
```

---

## 10. Team

| Member | Role |
|---|---|
| | Frontend: customer flow and tracking |
| | Backend: APIs, auth, database, storage |
| | Document processing: OCR, parsing, validation, privacy |
| | AI integration and employee dashboard |

---

## 11. Known Limitations

- OCR accuracy depends on image quality and is tuned for a fixed set of synthetic layouts.
- Format and consistency checks do not verify that a document is authentic.
- Minimised data reduces privacy exposure but does not guarantee anonymity.
