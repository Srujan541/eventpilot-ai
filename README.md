# EventPilot AI — The Agent Trio – AI Event Planner

**EventPilot AI** is a dark-themed SaaS command center powered by three collaborating AI agents built with **Next.js App Router, TypeScript, Tailwind CSS, Zod, Lucide React, and the Google Gemini API**, ready for **Netlify** deployment.

## The Agent Trio Architecture

1. **MASTERMIND (`src/lib/agents/mastermind.ts`)**: Decomposes an event brief into prioritized workstreams (`Pre-Event`, `Setup`, `Live Operations`, `Teardown`), owner roles, and an acyclic task dependency graph.
2. **WORKHORSE (`src/lib/agents/workhorse.ts`)**: Converts Mastermind's tasks into a chronological run-of-show timeline, an INR budget breakdown (with Contingency Reserve), and an interactive execution checklist.
3. **DEVIL'S ADVOCATE (`src/lib/agents/devils-advocate.ts`)**: Stress-tests the draft plan for budget overruns, schedule conflicts, and missing operational tasks. When issues are flagged, it triggers a **Workhorse Revision Pass** (`src/lib/agents/orchestrator.ts`) before locking the final blueprint.

## Key Features

- **Portfolio KPI Dashboard**: Live tracking of Total Events, Budget Managed (INR), Tasks Completed, and Active Agents.
- **Mission Briefing Form**: Zod-validated inputs for Event Name, Event Type, Date, Budget in INR, and Expected Guests, plus quick-fill presets.
- **Interactive Results Dashboard**:
  - Real-time Agent Execution Status & Mastermind Task Dependency Graph
  - Event Timeline with stage, duration, and owner tags
  - Interactive SVG Budget Donut Visualization & Remaining Budget Tracker
  - Interactive Checklist with live KPI sync, filters, and custom task creation
  - Devil's Advocate Risk Report with severity badges and applied revision summary
- **Secure API & Demo Fallback**: Gemini runs strictly on the server via `/api/plan` and `/api/plan/stream`. If `GEMINI_API_KEY` is unavailable or unreachable, the app switches seamlessly to `src/lib/data/demo-plans.ts`.

## Local Development

```bash
npm install
cp .env.example .env.local
# Optional: set GEMINI_API_KEY in .env.local for live Gemini synthesis
npm run dev
```

## Production Build & Netlify Deployment

```bash
npm run lint
npm run build
```

Deploy directly to **Netlify** using `netlify.toml` (`@netlify/plugin-nextjs`). Configure `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) inside **Netlify Site Settings → Environment Variables**.
