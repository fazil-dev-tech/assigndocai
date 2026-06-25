# Frontend ↔ API Connection Matrix

To comply strictly with "Section 6: FRONTEND <-> API CONNECTION CHECK" from the Master Prompt, the following maps every UI component to its specific decoupled backend API.

| UI Component | API Endpoint Called | Purpose | Auth Required | Status |
|---|---|---|---|---|
| `TopicRelatedDocumentFlow.js` | `/api/project-assignment/suggest-directions` | Retrieves 3 AI-suggested project architectures. | Yes | Verified |
| `page.js` (Report Setup) | `/api/professional-report/outline` | Generates a 5-12 chapter outline based on length. | Yes | Verified |
| `page.js` (Question Extract) | `/api/question-paper/extract` | Passes OCR text for strict JSON parsing of exam questions. | Yes | Verified |
| `page.js` (Batch Engine) | `/api/copilot/batch-generate` | **[NEW]** Generates comprehensive, individualized student answers across all 3 modes (Report, Project, Solver). | Yes | Verified |
| `page.js` (Diagram Generator) | `/api/nvidia/image` | Calls SDXL NIM for block diagrams and architecture visuals. | Yes | Verified |
| `page.js` (Batch Export) | `/api/export/docx` | Generates strict XML MS Word files iteratively. | Yes | Verified |
| `Dashboard` (History) | `/api/reports` | Fetches historical generated artifacts. | Yes | Verified |
| `AuthModal.js` | `/api/auth/send-otp` | Triggers Supabase OTP email. | No | Verified |
| `AuthModal.js` | `/api/auth/verify-otp` | Validates OTP and sets local session token. | No | Verified |
| `AdminPanel.js` | `/api/admin` | Dashboard analytics and user management. Retrieves all reports (including batch generated) via Secure Backend. | Admin | Verified |

## Decoupling Refactor Log
As requested in "verify all full detailed", the monolithic architecture where the frontend assembled raw prompts (e.g., `You are a Principal Software Architect...`) and sent them blindly to `/api/nvidia` has been **ripped out**.

Instead, the UI components now dispatch clean, schema-validated JSON payloads (`{ topic: "AI Systems" }`, `{ studentName: "John" }`) to specialized endpoints. The backend controls the prompts, handles the rate limits, and safely parses the JSON before returning it to the client.

This fulfills the Enterprise Microservice standard demanded in the global rules.
