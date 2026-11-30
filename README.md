# FinBridge: Privacy-First AI-Assisted Customer Onboarding

**Team:** Stack Surge

> Extract with OCR, evaluate with deterministic backend logic, explain with Claude, and decide with a human.

FinBridge Financial Services is a fictional Indian fintech company. This repository contains a MERN + Claude API prototype of its digital customer onboarding and document review platform. All documents, customers and data in this repository are synthetic.

---

## Team Members

| Member | GitHub | Role |
|---|---|---|
| | | Frontend: customer portal, login, application form, upload, status tracking |
| | | Backend: Express APIs, auth, MongoDB, application workflow, document storage |
| | | Document processing: OCR, parsing, field-level confidence, validation, privacy filtering |
| | | AI and employee dashboard: Claude integration, guardrails, dashboard, AI response validation |

---

## The Problem We Chose

Fintech companies onboarding customers digitally still rely on employees manually reviewing identity documents such as Aadhaar and PAN. Reviewers read each document by eye, compare details across documents and decide whether an application can proceed.

This affects two groups:

- **Onboarding employees** spend most of their time on repetitive review of applications that are routine, and judge small differences such as name variations or unclear scans inconsistently.
- **Customers** wait without visibility into where their application stands and often learn about a problem with their documents late.

Identity documents are highly sensitive, so any automation must keep personal data away from external services.

Full problem framing, including what is evidence and what is assumption, is in [`docs/problem-framing.md`](docs/problem-framing.md).

---

## Solution Summary

Customers register, submit an application and upload synthetic Aadhaar and PAN images. The backend runs OCR, parses each document with a layout-specific parser and scores OCR confidence **separately for every extracted field**. Deterministic backend rules then check formats, required fields and consistency between documents and the application.

A privacy filter builds an allowlisted, non-identifying payload of findings. Claude turns these findings into an employee-facing summary, explains uncertain fields and recommends next steps. Claude never sees documents, names, ID numbers or raw OCR text, and its output is schema-validated before it is stored.

Employees see each field's extracted value, confidence level, format validity and match status side by side with the original document. They can correct OCR errors with a recorded reason, while the original OCR value is preserved in an audit trail. The employee always makes the final decision, and the customer tracks status in their own portal.

### What makes it different

| Principle | How it is applied |
|---|---|
| Privacy-first | Allowlist-only AI payloads; documents stay in private backend storage |
| Confidence-aware | Per-field OCR confidence, kept separate from format validity and match status |
| Human-in-the-loop | AI recommends, employee decides; manual corrections are audited |

### Architecture

```mermaid
flowchart LR
    A[React Client] --> B[Express API<br/>Auth + RBAC]
    B --> C[Private Storage]
    B --> D[OCR<br/>Tesseract.js]
    D --> E[Parser]
    E --> F[Field Confidence]
    F --> G[Validation]
    G --> H[Privacy Filter]
    H -- findings only --> I[Claude API]
    I --> J[AI Response Validator]
    J --> K[(MongoDB)]
    G --> K
```

Detailed architecture, data model and API design are in [`docs/architecture.md`](docs/architecture.md). The AI design note is in [`docs/ai-design.md`](docs/ai-design.md).

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), Tailwind CSS, React Router, Axios, Recharts |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Auth | JWT, bcrypt |
| Uploads | Multer |
| OCR | Tesseract.js, pdf-parse |
| AI | Anthropic Claude API, called only from the backend |
| Testing | Jest, Supertest, mongodb-memory-server |
| Tooling | Git, GitHub, Postman |

---

## Setup and Run

### Prerequisites

- Node.js 18 or later
- MongoDB running locally, or a MongoDB Atlas connection string
- An Anthropic API key (optional: the app falls back to a rule-based summary without one)

### 1. Clone

```bash
git clone https://github.com/Krishnna1909/Stack-Surge-hackathon.git
cd Stack-Surge-hackathon
```

### 2. Backend

```bash
cd server
npm install
cp .env.example .env
```

Open `server/.env` and fill in your own values:

| Variable | Purpose |
|---|---|
| `PORT` | API port, e.g. `5000` |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Any long random string |
| `ANTHROPIC_API_KEY` | Your Claude API key |
| `CLAUDE_MODEL` | Claude model name |
| `UPLOAD_DIR` | Private folder for uploaded documents |
| `MAX_FILE_SIZE_MB` | Upload size limit |
| `OCR_HIGH_AVG` / `OCR_HIGH_MIN_WORD` / `OCR_MEDIUM_AVG` | Confidence thresholds, default `80` / `60` / `60` |
| `CLIENT_URL` | Frontend URL for CORS |

Seed the synthetic employee account and demo data, then start the server:

```bash
npm run seed
npm run dev
```

### 3. Frontend

In a new terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL` in `client/.env` to the backend URL, e.g. `http://localhost:5000/api`. Open the URL Vite prints, usually `http://localhost:5173`.

### 4. Demo accounts

Created by `npm run seed`. All credentials are synthetic and for local use only.

| Role | Email | Password |
|---|---|---|
| Employee | `employee@finbridge.test` | `Employee@123` |
| Customer | `customer@finbridge.test` | `Customer@123` |

Synthetic sample documents for testing are in `samples/`.

### 5. Run the tests

```bash
cd server
npm test
```

Tests use an in-memory MongoDB and a mocked Claude client, so no database or API key is needed.

---

## Automated Tests

The test suite covers the core flow and cases outside the normal path:

| # | Scenario | Expected result |
|---|---|---|
| 1 | Both documents readable, all checks pass | Routine review priority |
| 2 | Name variation between documents | `POSSIBLE_VARIATION`, flagged for inspection |
| 3 | Invalid PAN format | Format check fails, field flagged |
| 4 | Low-confidence field | Marked `LOW`, re-upload or inspection suggested, not auto-rejected |
| 5 | Required field not extracted | `NOT_EXTRACTED`, correction or inspection required |
| 6 | Employee corrects an OCR value | Correction saved, original value preserved in audit trail |
| 7 | Unsupported or empty file upload | Rejected with a clear error |
| 8 | Claude timeout or invalid JSON | Fallback summary used, application unaffected |
| 9 | Claude returns an unsupported status | Response rejected by the validator |
| 10 | Prompt-injection text in a document | Text never reaches Claude payload |
| 11 | Customer requests another customer's application | `403 Forbidden` |
| 12 | Invalid status transition | Rejected by the backend |
| 13 | Rejection without a reason | Rejected by the backend |

Actual results and observations are recorded in [`docs/test-results.md`](docs/test-results.md).

---

## Implemented vs Simulated vs Mocked

| Area | Status | Notes |
|---|---|---|
| Registration, login, JWT, role-based access | Implemented | |
| Application form and status workflow | Implemented | Status transitions enforced in backend |
| Document upload and private storage | Implemented | Stored in a local private folder, not cloud storage |
| OCR and document parsing | Implemented | Tuned to the synthetic layouts in `samples/` |
| Field-level OCR confidence | Implemented | Thresholds configurable via `.env` |
| Backend validation | Implemented | |
| Privacy filtering | Implemented | Allowlist-based |
| Claude review summary | Implemented | Rule-based fallback when the API is unavailable |
| AI response validation | Implemented | |
| Employee dashboard and manual correction | Implemented | |
| Customer status tracking and re-upload | Implemented | |
| Aadhaar / PAN authenticity verification | Simulated | No UIDAI or NSDL integration; out of scope |
| Employee accounts | Simulated | Seeded, no employee self-registration |
| Customer notifications | Not implemented | Status visible in portal only |
| Claude API in tests | Mocked | Tests use a mock client with fixed responses |

> Update this table before final submission so it reflects exactly what was built.

---

## Assumptions

- FinBridge and all customer data are fictional. Only synthetic Aadhaar and PAN samples are used.
- Documents are clear images in a known set of layouts. Arbitrary real-world layouts are not supported.
- A PAN number that matches the expected format is treated as well-formed, not as genuine.
- Employees are trusted users with authorised access to original documents.
- Initial confidence thresholds (HIGH: average ≥ 80 and lowest word ≥ 60; MEDIUM: average ≥ 60; LOW: average < 60) are heuristics, not calibrated probabilities.
- The prototype runs locally; HTTPS and production deployment are out of scope for the demo.

---

## Known Limitations

- OCR accuracy depends on image quality and layout. A high-confidence field can still be wrong.
- The system cannot prove a document is authentic or belongs to the applicant.
- Name comparison uses rule-based heuristics and can misclassify unusual name formats.
- Scanned PDF support depends on page-to-image conversion and may be slow.
- Minimising data sent to Claude reduces privacy exposure but does not guarantee anonymity.
- Claude summaries can still be imperfect; they are advisory and always reviewed by an employee.
- No retention job is automated yet; retention and deletion rules are documented only.

---

## Repository Hygiene

- No secrets are committed. Use `.env.example` files as templates; real `.env` files are ignored by git.
- Only synthetic data appears in the repository and in demo inputs.
- `.gitignore` excludes `node_modules`, build output, uploaded documents and large data files.
- Each member commits from their own GitHub account with meaningful messages. History on `main` is never rewritten.

---

## Repository Structure

```
├── client/                 React frontend
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── hooks/
│       └── App.jsx
├── server/                 Express backend
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   ├── services/
│   │   ├── ocrService.js
│   │   ├── documentParser.js
│   │   ├── confidenceService.js
│   │   ├── validationService.js
│   │   ├── privacyService.js
│   │   ├── claudeService.js
│   │   └── aiResponseValidator.js
│   ├── tests/
│   └── server.js
├── samples/                Synthetic Aadhaar and PAN images
├── docs/
│   ├── problem-framing.md
│   ├── architecture.md
│   ├── ai-design.md
│   └── test-results.md
├── .gitignore
└── README.md
```
