# AssignAI: Enterprise Architecture & Production Guidelines

## System Overview
AssignAI is a Next.js 14+ (App Router) based SaaS application designed to autonomously generate, typeset, and export rigorous academic documents compliant with university standards (SIT, VTU, NITs, IITs).

The core processing engine relies on highly optimized prompt chaining powered by **NVIDIA NIMs (google/gemma-4-31b-it)**.

## Core Stack
- **Frontend Framework:** Next.js 14+ (React 19)
- **Styling:** CSS Modules / Vanilla CSS (Glassmorphism & Neumorphism aesthetics)
- **Animation:** Framer Motion & React Three Fiber (WebGL)
- **Database / Auth:** Supabase (PostgreSQL, RLS enabled)
- **AI Engine:** NVIDIA API (axios proxy via `src/utils/aiServer.js`)
- **Document Export:** html2pdf.js, html-docx-js

## Database Schema (Supabase)
1. **profiles**: Extends `auth.users` with `plan_type` (FREE, PRO, ENTERPRISE).
2. **reports**: Stores `html_content`, `report_data` JSON for user retrieval.
3. **usage_ledger**: Logs `word_count` and `engine_used` for hard limits and billing.

## Application Architecture

### 1. Presentation Layer (`src/app/`, `src/components/`)
The UI is strictly isolated into high-fidelity decoupled components:
- `LandingPage.js`: Marketing layer, 3D WebGL background, Framer motion triggers.
- `AuthModal.js`: Magic links, OTP, and password auth handlers mapped to Supabase.
- `ReportWizard.js` / `ProjectWizard.js`: Step-by-step state accumulators capturing `subject`, `questions`, and `fontFamily`.
- `GenerationTerminal.js`: SSE-simulation terminal showing live AI status (Drafting, Polishing).
- `ReportEditor.js`: The final A4-ratio workspace for manual overrides.

### 2. State Management
State is localized inside `page.js` (currently) or respective parent contexts using React `useState` and `useEffect`. 
- `form`: Accumulates configuration (Header, Footer, Subject).
- `report`: Accumulates the AI-generated JSON array of answers.

### 3. AI Generation Pipeline (`src/utils/aiServer.js`)
All AI generation bypasses external heavyweight SDKs (like Langchain or Puter.js) in favor of a hyper-optimized `axios` proxy hitting NVIDIA directly.
**Pipeline Execution:**
1. **Extraction:** Raw text/PDF -> JSON Array of questions.
2. **Generation:** Each question is mapped asynchronously to the Gemma model.
3. **Optimization:** A secondary AI pass strictly enforces HTML typesetting (`<h4>`, `<p align="justify">`).

### 4. Security & Rate Limiting
- **RLS (Row Level Security):** Strictly enforces isolation in Supabase. Users cannot read/write outside their UUID.
- **Client Side Bypass Prevention:** `aiServer.js` is the sole gateway to the NVIDIA API.
- **Plan Enforcement:** `src/utils/planConfig.js` is evaluated at the start of generation to prevent FREE users from using PRO engines.

## Deployment Guidelines
1. Ensure the following ENV variables are securely injected via Vercel/Render:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NVIDIA_API_KEY`
2. Run Database Migrations located in `supabase/migrations/001_initial_schema.sql` via the Supabase Dashboard.
3. Use `npm run build` and monitor Next.js static vs dynamic rendering outputs. `src/utils/aiServer.js` should not be statically compiled if keys are injected at runtime.
