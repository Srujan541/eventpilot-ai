# EventPilot AI — The Agent Trio: AI Event Planner

**Three agents. One flawless event.**

EventPilot AI is an AI-powered event planning command centre built using Next.js, TypeScript, Tailwind CSS, Zod, Lucide React and Google's Gemini API.

## 🚀 Live Deployment

**Live Application:** https://eventpilot-ai-one.vercel.app

**GitHub Repository:** https://github.com/Srujan541/eventpilot-ai

## The Agent Trio Architecture

1. **MASTERMIND** (`src/lib/agents/mastermind.ts`): Decomposes an event brief into prioritized workstreams (Pre-Event, Setup, Live Operations and Teardown), owner roles and an acyclic task dependency graph.

2. **WORKHORSE** (`src/lib/agents/workhorse.ts`): Converts Mastermind's tasks into a chronological run-of-show timeline, an INR budget breakdown with contingency reserve, and an interactive execution checklist.

3. **DEVIL'S ADVOCATE** (`src/lib/agents/devils-advocate.ts`): Stress-tests the draft plan for budget overruns, schedule conflicts and missing operational tasks. When issues are flagged, it triggers a Workhorse Revision Pass before finalising the plan.

## Key Features

- **Portfolio KPI Dashboard:** Tracks total events, budget managed, completed tasks and active agents.
- **Mission Briefing Form:** Validated inputs for event name, event type, date, budget and expected guests.
- **AI-Powered Event Planning:** Generates event strategies, tasks, schedules and budgets.
- **Multi-Agent Collaboration:** Three specialised agents work together to create and validate event plans.
- **Interactive Results Dashboard:** Includes agent execution status and task dependency visualisation.
- **Event Timeline:** Displays stages, durations and owner roles.
- **Budget Visualisation:** Interactive budget donut chart and remaining budget tracker.
- **Execution Checklist:** Interactive task completion, filters and custom task creation.
- **Risk Analysis:** Devil's Advocate identifies risks and summarises applied revisions.
- **Secure Gemini Integration:** Gemini runs server-side through `/api/plan` and `/api/plan/stream`.
- **Demo Fallback:** Deterministic sample plans remain available when Gemini is unavailable.

## Technology Stack

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- Google Gemini API
- Zod
- Lucide React
- Vercel Deployment

## Local Development

Clone the repository:

```bash
git clone https://github.com/Srujan541/eventpilot-ai.git
cd eventpilot-ai
npm install
```

Create your environment file:

```powershell
Copy-Item .env.example .env.local
```

Add your Gemini API key to `.env.local`:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

## Production Build

Run the following commands:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Vercel Deployment

EventPilot AI is deployed on Vercel.

To deploy your own version:

1. Import the GitHub repository into Veps://eventpilot-ai-one.vercel.app
- **Source Code:** rcel.
2. Configure `GEMINI_API_KEY` in Project Settings → Environment Variables.
3. Select the required deployment environments.
4. Deploy the application.
5. Verify the live application and Gemini integration.

Never commit `.env.local` or expose your Gemini API key.

## Project Links

- **Live Demo:** htthttps://github.com/Srujan541/eventpilot-ai

---

**EventPilot AI — Plan intelligently. Execute confidently. Adapt continuously.**
