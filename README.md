<div align="center">

<img src="docs/assets/hero-banner.svg" alt="AssignDocAI — AI-Powered Document &amp; Report Intelligence Platform" width="100%" />

<br />

# 📄 AssignDocAI

### Next-Generation AI-Powered Document &amp; Report Intelligence SaaS Platform

[![Live App](https://img.shields.io/badge/Live_Demo-assigndocai.qzz.io-EC4899?style=for-the-badge&logo=vercel&logoColor=white)](https://assigndocai.qzz.io)
[![Vercel Mirror](https://img.shields.io/badge/Vercel-assigndocai.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://assigndocai.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_RLS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge)](LICENSE)

<p>
  <a href="https://assigndocai.qzz.io"><strong>Live Demo</strong></a> •
  <a href="#-key-features"><strong>Key Features</strong></a> •
  <a href="#-architecture"><strong>Architecture</strong></a> •
  <a href="#-tech-stack"><strong>Tech Stack</strong></a> •
  <a href="#-getting-started"><strong>Getting Started</strong></a>
</p>

</div>

---

**AssignDocAI** is a full-stack, multi-agent AI SaaS application built for automated academic and enterprise report generation, intelligent document structuring, batch synthesis, real-time split-pane editing, and high-fidelity DOCX, PDF, and HTML exports inside a dark/light **Crystal Glassmorphism UI**.

---

## ✨ Key Features

- 🧙‍♂️ **Multi-Step AI Report Wizard** — Guides users through topic configuration, prompt refinement, section orchestration, and template styling.
- ⚡ **Batch Generation Engine** — Processes multi-section and bulk document generation workflows with live progress updates.
- 🎨 **Crystal Glass UI / UX** — Neon-magenta & cyan dark theme with adaptive light theme, frosted glass cards (`backdrop-filter: blur(24px)`), and smooth motion.
- 📊 **Real-Time Live Split-Pane Preview** — Interactive document editor with instant Markdown/HTML rendering and live formatting controls.
- 📄 **Multi-Format Export** — Native export pipeline to formatted **DOCX**, **PDF**, and **HTML** deliverables.
- 🔐 **Supabase Auth & Multi-Tenant RLS** — Authenticated storage and Row-Level Security policies for user documents and admin dashboards (`src/app/admin786`).

---

## 🧭 Architecture

```mermaid
flowchart LR
  User["Browser Client (Next.js 15 + React 19)"] --> Wizard["AI Wizard & Split-Pane Editor"]
  Wizard --> API["Next.js App Router API (src/app/api)"]
  API --> LLM["Google Gemini / OpenRouter Orchestration"]
  API --> Export["DOCX / PDF / HTML Export Pipeline"]
  API --> DB["Supabase PostgreSQL + RLS"]
```

---

## ⚙️ Tech Stack

| Domain | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router) |
| **Frontend UI** | React 19, Tailwind CSS, Crystal Glass Design System |
| **Database & Auth** | Supabase PostgreSQL, RLS Policies |
| **AI Processing** | Google Gemini API, OpenRouter Orchestration |
| **Document Export** | Docxtemplater, PDFKit / jsPDF, HTML Templates |

---

## 🚀 Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/fazil-dev-tech/assigndocai.git
cd assigndocai

# 2. Install dependencies
npm install

# 3. Configure environment variables (.env.local) and run
npm run dev
```

Additional documentation: [`ARCHITECTURE.md`](ARCHITECTURE.md) · [`SECURITY.md`](SECURITY.md) · [`CONTRIBUTING.md`](CONTRIBUTING.md)

---

<div align="center">
  <sub>Built by <a href="https://github.com/fazil-dev-tech">Mohamed Fazil (@fazil-dev-tech)</a> · Distributed under the <a href="LICENSE">MIT License</a>.</sub>
</div>
