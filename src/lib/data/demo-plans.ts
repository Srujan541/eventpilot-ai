import type {
  BudgetCategoryItem,
  ChecklistItem,
  DevilsAdvocateOutput,
  EventInput,
  EventPlanResult,
  MastermindOutput,
  MastermindTask,
  RiskItem,
  TimelineSlot,
  WorkhorseOutput,
} from "@/lib/schemas/event";
import { EventPlanResultSchema } from "@/lib/schemas/event";
import { daysUntilDate, formatInr } from "@/lib/utils/format";

interface ProfileBlueprint {
  venueShare: number;
  cateringShare: number;
  techAvShare: number;
  productionShare: number;
  marketingOpsShare: number;
  reserveShare: number;
  timeline: Array<{
    timeSlot: string;
    durationLabel: string;
    title: string;
    ownerRole: string;
    stageOrArea: string;
    taskRefId: string;
    notes: string;
  }>;
  heroDeliverable: string;
  specialRisk: {
    title: string;
    category: RiskItem["category"];
    description: string;
    impactedItem: string;
    recommendedCorrection: string;
  };
}

function getBlueprintForType(eventType: string): ProfileBlueprint {
  const normalized = eventType.toLowerCase();

  if (normalized.includes("hackathon")) {
    return {
      venueShare: 0.24,
      cateringShare: 0.28,
      techAvShare: 0.2,
      productionShare: 0.1,
      marketingOpsShare: 0.08,
      reserveShare: 0.1,
      heroDeliverable: "High-density Wi-Fi, 24h power backup, and mentor/jury war-room setup",
      timeline: [
        {
          timeSlot: "08:00 AM",
          durationLabel: "60m",
          title: "Venue Load-In, Fiber Link Check & Registration Desks",
          ownerRole: "Ops Lead",
          stageOrArea: "Main Atrium",
          taskRefId: "T-03",
          notes: "Stress-test dual ISP failover and print QR check-in badges before gates open.",
        },
        {
          timeSlot: "09:00 AM",
          durationLabel: "60m",
          title: "Participant Check-In, Swag Kits & Team Formation",
          ownerRole: "Community Host",
          stageOrArea: "Registration Lounge",
          taskRefId: "T-04",
          notes: "Run parallel QR lanes by last name to keep queue wait under 4 minutes.",
        },
        {
          timeSlot: "10:00 AM",
          durationLabel: "45m",
          title: "Opening Keynote, Track Briefings & API Credits Drop",
          ownerRole: "Program Director",
          stageOrArea: "Main Stage",
          taskRefId: "T-05",
          notes: "Distribute Gemini API starter kits and announce judging rubric weights.",
        },
        {
          timeSlot: "11:00 AM",
          durationLabel: "6h",
          title: "Sprint Block I + Mentor Office Hours & Lunch Service",
          ownerRole: "Mentor Coordinator",
          stageOrArea: "Hacking Arena",
          taskRefId: "T-06",
          notes: "Staggered lunch counters from 1:15 PM to avoid 100% seat congestion.",
        },
        {
          timeSlot: "05:30 PM",
          durationLabel: "90m",
          title: "Midpoint Checkpoint, Hardware Audit & Evening Chai",
          ownerRole: "Tech Lead",
          stageOrArea: "Mentorship Bay",
          taskRefId: "T-06",
          notes: "Lock team repo submissions and pre-verify HDMI/USB-C adapters on demo stations.",
        },
        {
          timeSlot: "07:30 PM",
          durationLabel: "90m",
          title: "Top-10 Live Demos, Jury Deliberation & Prize Ceremony",
          ownerRole: "Jury Chair",
          stageOrArea: "Main Stage",
          taskRefId: "T-07",
          notes: "Strict 3-minute pitch + 2-minute Q&A timer displayed on stage confidence monitor.",
        },
        {
          timeSlot: "09:15 PM",
          durationLabel: "45m",
          title: "Networking Dinner, Cleanup & Vendor Sign-Off",
          ownerRole: "Venue Manager",
          stageOrArea: "Dining Hall",
          taskRefId: "T-08",
          notes: "Collect rental AV gear receipts and finalize housekeeping walkthrough.",
        },
      ],
      specialRisk: {
        title: "Peak Bandwidth & Power Socket Saturation",
        category: "Logistics & Capacity",
        description:
          "Simultaneous dev builds and AI demos for all attendees can trip standard hall circuits or saturate single-router Wi-Fi.",
        impactedItem: "Hacking Arena Tech Infrastructure",
        recommendedCorrection:
          "Mandate dedicated dual-ISP enterprise APs plus 16A power distribution strips per 6-seat pod in Workhorse AV budget.",
      },
    };
  }

  if (
    normalized.includes("gala") ||
    normalized.includes("wedding") ||
    normalized.includes("music") ||
    normalized.includes("cultural")
  ) {
    return {
      venueShare: 0.28,
      cateringShare: 0.34,
      techAvShare: 0.14,
      productionShare: 0.11,
      marketingOpsShare: 0.05,
      reserveShare: 0.08,
      heroDeliverable: "Ambient stage lighting, acoustic soundcheck, and plated/buffet hospitality flow",
      timeline: [
        {
          timeSlot: "03:00 PM",
          durationLabel: "2h",
          title: "Stage Rigging, Lighting Focus & Acoustic Soundcheck",
          ownerRole: "Production Director",
          stageOrArea: "Grand Ballroom",
          taskRefId: "T-03",
          notes: "Complete full audio line-check 90 minutes before VIP doors open.",
        },
        {
          timeSlot: "05:30 PM",
          durationLabel: "60m",
          title: "Catering Inspection, Hospitality Briefing & Valet Staging",
          ownerRole: "Hospitality Lead",
          stageOrArea: "Foyer & Kitchen",
          taskRefId: "T-04",
          notes: "Verify vegetarian/Jain/allergen station signage and valet turnaround flow.",
        },
        {
          timeSlot: "06:30 PM",
          durationLabel: "60m",
          title: "Guest Welcome, Red-Carpet Photo Ops & Mocktail Hour",
          ownerRole: "Guest Relations",
          stageOrArea: "Pre-Function Lawn",
          taskRefId: "T-05",
          notes: "Digital RSVP lookup at entrance with dedicated VIP escort lane.",
        },
        {
          timeSlot: "07:30 PM",
          durationLabel: "75m",
          title: "Flagship Showcase, Keynote Toasts & Cultural Set",
          ownerRole: "Show Caller",
          stageOrArea: "Main Stage",
          taskRefId: "T-06",
          notes: "Synchronize wireless mics, walk-on stings, and spotlight cues.",
        },
        {
          timeSlot: "08:45 PM",
          durationLabel: "90m",
          title: "Gourmet Dinner Service & Live Acoustic Ensemble",
          ownerRole: "Catering Lead",
          stageOrArea: "Banquet Floor",
          taskRefId: "T-07",
          notes: "Open 3 mirrored buffet islands per 150 guests to keep queues under 6 minutes.",
        },
        {
          timeSlot: "10:15 PM",
          durationLabel: "45m",
          title: "Closing Celebrations, Return Favors & Strike",
          ownerRole: "Venue Manager",
          stageOrArea: "Main Exit & Stage",
          taskRefId: "T-08",
          notes: "Supervise decor pack-down and confirm zero venue overtime fees.",
        },
      ],
      specialRisk: {
        title: "Catering Queue Bottleneck & Sound Curfew Overtime",
        category: "Schedule Conflict",
        description:
          "Single-sided buffet lines and late dinner transition risk violating local 10:30 PM outdoor/hall acoustic limits.",
        impactedItem: "Dinner Service & Live Performance Block",
        recommendedCorrection:
          "Deploy mirrored double-sided serving stations and lock hard cut-off buffer 15 minutes before venue curfew.",
      },
    };
  }

  return {
    venueShare: 0.25,
    cateringShare: 0.27,
    techAvShare: 0.2,
    productionShare: 0.11,
    marketingOpsShare: 0.08,
    reserveShare: 0.09,
    heroDeliverable: "Multi-track LED stage production, seamless badge check-in, and speaker green-room ops",
    timeline: [
      {
        timeSlot: "08:00 AM",
        durationLabel: "60m",
        title: "AV Calibration, Slide Deck Ingest & Stage Rehearsal",
        ownerRole: "AV Director",
        stageOrArea: "Auditorium",
        taskRefId: "T-03",
        notes: "Test backup presentation laptop, clickers, and livestream encoder.",
      },
      {
        timeSlot: "09:00 AM",
        durationLabel: "60m",
        title: "Delegate Registration, Coffee Bar & Expo Walkthrough",
        ownerRole: "Experience Lead",
        stageOrArea: "Lobby & Expo",
        taskRefId: "T-04",
        notes: "Pre-printed lanyards sorted alphabetically plus fast QR kiosk lane.",
      },
      {
        timeSlot: "10:00 AM",
        durationLabel: "75m",
        title: "Opening Address, Flagship Reveal & Fireside Chat",
        ownerRole: "Program Chair",
        stageOrArea: "Main Stage",
        taskRefId: "T-05",
        notes: "Hold 10-minute transition buffer before parallel breakout sessions.",
      },
      {
        timeSlot: "11:30 AM",
        durationLabel: "90m",
        title: "Deep-Dive Panels, Live Product Demos & Press Q&A",
        ownerRole: "Track Moderator",
        stageOrArea: "Hall A & Demo Pods",
        taskRefId: "T-06",
        notes: "Dedicated stagehand mic runners stationed on left and right aisles.",
      },
      {
        timeSlot: "01:00 PM",
        durationLabel: "75m",
        title: "Curated Networking Lunch & Partner Booth Meetings",
        ownerRole: "Hospitality Lead",
        stageOrArea: "Courtyard Dining",
        taskRefId: "T-06",
        notes: "Separate speaker/VIP table area and vegetarian express counters.",
      },
      {
        timeSlot: "02:30 PM",
        durationLabel: "2h",
        title: "Afternoon Showcase, Interactive Workshops & Closing Panel",
        ownerRole: "Program Director",
        stageOrArea: "Main Stage",
        taskRefId: "T-07",
        notes: "Collect real-time QR audience feedback before final wrap-up.",
      },
      {
        timeSlot: "04:45 PM",
        durationLabel: "45m",
        title: "High-Tea Mixer, Gear Pack-Out & Venue Handover",
        ownerRole: "Ops Manager",
        stageOrArea: "Foyer & Backstage",
        taskRefId: "T-08",
        notes: "Archive raw media recordings and verify AV teardown inventory.",
      },
    ],
    specialRisk: {
      title: "Speaker Deck Delays & Check-In Congestion at 9:30 AM",
      category: "Schedule Conflict",
      description:
        "Peak arrival of 70% of attendees within 25 minutes before keynote risks delaying the 10:00 AM curtain.",
      impactedItem: "Delegate Registration & Opening Address",
      recommendedCorrection:
        "Add 3 mobile QR check-in tablets and enforce mandatory slide-deck lock 18 hours pre-event.",
    },
  };
}

export function generateDeterministicEventPlan(
  input: EventInput,
  options?: {
    id?: string;
    createdAt?: string;
    fallbackReason?: string;
    preCompletedChecklistCount?: number;
  }
): EventPlanResult {
  const blueprint = getBlueprintForType(input.eventType);
  const perGuestBudget = Math.round(input.budgetInr / input.expectedGuests);
  const leadDays = daysUntilDate(input.date);
  const isTightBudget = perGuestBudget < 1200;
  const isShortLeadTime = leadDays >= 0 && leadDays < 21;

  const roundInr = (val: number) => Math.max(500, Math.round(val / 500) * 500);

  const tasks: MastermindTask[] = [
    {
      id: "T-01",
      title: `Lock venue contract & seating capacity for ${input.expectedGuests} guests`,
      phase: "Pre-Event",
      priority: "Critical",
      ownerRole: "Program Director",
      dependencies: [],
      estimatedDurationHours: 6,
      rationale: "Venue availability, power capacity, and acoustics anchor every downstream vendor quote.",
    },
    {
      id: "T-02",
      title: `Finalize INR budget ceiling & vendor advance schedule (${formatInr(input.budgetInr)})`,
      phase: "Pre-Event",
      priority: "Critical",
      ownerRole: "Finance Lead",
      dependencies: ["T-01"],
      estimatedDurationHours: 4,
      rationale: "Locks GST-inclusive pricing and protects the contingency reserve from late scope creep.",
    },
    {
      id: "T-03",
      title: "Book AV, stage lighting, backup generator & high-speed internet",
      phase: "Pre-Event",
      priority: "High",
      ownerRole: "AV & Tech Lead",
      dependencies: ["T-01", "T-02"],
      estimatedDurationHours: 5,
      rationale: blueprint.heroDeliverable,
    },
    {
      id: "T-04",
      title: `Confirm catering headcount, dietary splits & registration workflow`,
      phase: "Pre-Event",
      priority: "High",
      ownerRole: "Hospitality Lead",
      dependencies: ["T-02"],
      estimatedDurationHours: 4,
      rationale: `Calibrated to ${input.expectedGuests} guests (~${formatInr(perGuestBudget)} total budget per guest).`,
    },
    {
      id: "T-05",
      title: "Publish run-of-show, speaker/VIP briefs & signage pack",
      phase: "Setup",
      priority: "High",
      ownerRole: "Experience Lead",
      dependencies: ["T-03", "T-04"],
      estimatedDurationHours: 6,
      rationale: "Aligns all stage managers, emcees, and volunteers on one minute-by-minute cue sheet.",
    },
    {
      id: "T-06",
      title: "Execute venue load-in, dress rehearsal & check-in dry run",
      phase: "Setup",
      priority: "Critical",
      ownerRole: "Ops Lead",
      dependencies: ["T-03", "T-05"],
      estimatedDurationHours: 3.5,
      rationale: "Catches HDMI, audio hum, or QR scanner glitches before guests arrive.",
    },
    {
      id: "T-07",
      title: `Run live operations for ${input.eventName}`,
      phase: "Live Operations",
      priority: "Critical",
      ownerRole: "Show Caller",
      dependencies: ["T-06"],
      estimatedDurationHours: 8,
      rationale: "Manages real-time stage transitions, meal waves, and contingency responses.",
    },
    {
      id: "T-08",
      title: "Complete gear strike, vendor reconciliations & post-event wrap",
      phase: "Teardown",
      priority: "Medium",
      ownerRole: "Venue Manager",
      dependencies: ["T-07"],
      estimatedDurationHours: 2.5,
      rationale: "Ensures clean venue handover without security deposit deductions.",
    },
  ];

  const mastermind: MastermindOutput = {
    strategicSummary: `Decomposed ${input.eventName} (${input.eventType}) for ${input.expectedGuests} guests on ${input.date} into an 8-workstream dependency graph anchored on venue lock, GST-inclusive INR allocation (${formatInr(perGuestBudget)}/guest), and zero-overlap stage ops.`,
    criticalPathInsight: isShortLeadTime
      ? `Lead time is compressed (${leadDays} days); parallelize T-03 (AV/Power) and T-04 (Catering) immediately after T-01 venue lock.`
      : `Critical path runs T-01 (Venue) -> T-02 (INR Cap) -> T-03 (AV/Infra) -> T-06 (Dress Rehearsal) -> T-07 (Live Run).`,
    tasks,
  };

  // Initial allocations before revision: intentionally slightly tighter or refined if budget is tight
  const rawVenue = roundInr(input.budgetInr * blueprint.venueShare);
  const rawCatering = roundInr(input.budgetInr * blueprint.cateringShare);
  const rawTech = roundInr(input.budgetInr * blueprint.techAvShare);
  const rawProduction = roundInr(input.budgetInr * blueprint.productionShare);
  const rawMarketing = roundInr(input.budgetInr * blueprint.marketingOpsShare);
  const rawReserve = roundInr(input.budgetInr * blueprint.reserveShare);

  // Ensure post-revision total stays cleanly under or within 94-96% of budget so remaining buffer is visible
  const targetAllocated = Math.round(input.budgetInr * 0.92);
  const rawSum =
    rawVenue + rawCatering + rawTech + rawProduction + rawMarketing + rawReserve;
  const scale = rawSum > 0 ? targetAllocated / rawSum : 1;

  const venueInr = roundInr(rawVenue * scale);
  const cateringInr = roundInr(rawCatering * scale);
  const techInr = roundInr(rawTech * scale);
  const productionInr = roundInr(rawProduction * scale);
  const marketingInr = roundInr(rawMarketing * scale);
  const reserveInr = Math.max(
    roundInr(input.budgetInr * 0.08),
    targetAllocated - (venueInr + cateringInr + techInr + productionInr + marketingInr)
  );

  const budgetRows: Array<Omit<BudgetCategoryItem, "percentage">> = [
    {
      id: "B-01",
      category: "Venue & Utilities",
      allocatedInr: venueInr,
      rationale: `Hall rental, green rooms, security & 24kVA DG power backup for ${input.expectedGuests} attendees.`,
      vendorTip: "Negotiate bundled setup hours (3h prior) to avoid early load-in surcharges.",
    },
    {
      id: "B-02",
      category: "Catering & Hospitality",
      allocatedInr: cateringInr,
      rationale: `Meals, hydration stations & service crew at ~${formatInr(Math.round(cateringInr / input.expectedGuests))}/guest.`,
      vendorTip: "Lock confirmed headcount 72h prior with a 5% buffer clause instead of full extra plates.",
    },
    {
      id: "B-03",
      category: "AV, Stage & Connectivity",
      allocatedInr: techInr,
      rationale: "Sound array, LED/projection wall, wireless mics, and redundant dual-band Wi-Fi.",
      vendorTip: "Require spare mic packs and dual HDMI/USB-C switcher included in base quote.",
    },
    {
      id: "B-04",
      category: "Decor, Branding & Print",
      allocatedInr: productionInr,
      rationale: "Stage backdrop, directional wayfinding standees, badges/lanyards, and photo wall.",
      vendorTip: "Use modular fabric backdrops instead of single-use flex printing to save 15-20%.",
    },
    {
      id: "B-05",
      category: "Ops, Staff & Marketing",
      allocatedInr: marketingInr,
      rationale: "Check-in coordinators, photography/reel coverage, and digital invite reminders.",
      vendorTip: "Deploy QR check-in volunteers from partner teams to trim staffing overhead.",
    },
    {
      id: "B-06",
      category: "Contingency Reserve",
      allocatedInr: reserveInr,
      rationale: "Dedicated ring-fenced emergency reserve added after Devil's Advocate audit.",
      vendorTip: "Keep untouched until event morning for last-minute transport, cables, or guest overflow.",
    },
  ];

  const totalAllocatedInr = budgetRows.reduce(
    (sum, item) => sum + item.allocatedInr,
    0
  );

  const budgetBreakdown: BudgetCategoryItem[] = budgetRows.map((item) => ({
    ...item,
    percentage: Number(((item.allocatedInr / input.budgetInr) * 100).toFixed(1)),
  }));

  const timeline: TimelineSlot[] = blueprint.timeline.map((slot, index) => ({
    id: `TL-0${index + 1}`,
    ...slot,
  }));

  const preDone = options?.preCompletedChecklistCount ?? 0;
  const rawChecklist: Array<Omit<ChecklistItem, "completed">> = [
    {
      id: "CHK-01",
      title: `Sign venue booking & confirm ${input.expectedGuests}-pax fire exit compliance`,
      category: "Venue",
      dueWindow: "T-21 Days",
      priority: "Critical",
      ownerRole: "Program Director",
      estimatedCostInr: Math.round(venueInr * 0.4),
    },
    {
      id: "CHK-02",
      title: "Collect GST invoices & lock vendor milestone payout caps",
      category: "Finance",
      dueWindow: "T-18 Days",
      priority: "Critical",
      ownerRole: "Finance Lead",
      estimatedCostInr: 0,
    },
    {
      id: "CHK-03",
      title: "Finalize catering menu, dietary labels & mirrored buffet layout",
      category: "Catering",
      dueWindow: "T-10 Days",
      priority: "High",
      ownerRole: "Hospitality Lead",
      estimatedCostInr: Math.round(cateringInr * 0.5),
    },
    {
      id: "CHK-04",
      title: "Verify AV rider, backup generator & redundant Wi-Fi SLA",
      category: "Tech & AV",
      dueWindow: "T-7 Days",
      priority: "Critical",
      ownerRole: "AV Director",
      estimatedCostInr: techInr,
    },
    {
      id: "CHK-05",
      title: "Send QR tickets, arrival map & parking advisory to all guests",
      category: "Communications",
      dueWindow: "T-3 Days",
      priority: "High",
      ownerRole: "Experience Lead",
      estimatedCostInr: Math.round(marketingInr * 0.4),
    },
    {
      id: "CHK-06",
      title: "Lock all speaker/presenter slide decks & local offline backups",
      category: "Program",
      dueWindow: "T-1 Day",
      priority: "High",
      ownerRole: "Show Caller",
      estimatedCostInr: 0,
    },
    {
      id: "CHK-07",
      title: "Run 45-minute full technical rehearsal & badge scanner check",
      category: "Operations",
      dueWindow: "Event Morning",
      priority: "Critical",
      ownerRole: "Ops Lead",
      estimatedCostInr: 0,
    },
    {
      id: "CHK-08",
      title: "Confirm emergency medical kit, power extension reels & reserve cash",
      category: "Safety",
      dueWindow: "Event Morning",
      priority: "High",
      ownerRole: "Venue Manager",
      estimatedCostInr: Math.round(reserveInr * 0.2),
    },
    {
      id: "CHK-09",
      title: "Complete venue damage walkthrough & final vendor settlement",
      category: "Wrap-Up",
      dueWindow: "Post-Event",
      priority: "Medium",
      ownerRole: "Finance Lead",
      estimatedCostInr: Math.round(venueInr * 0.6),
    },
  ];

  const checklist: ChecklistItem[] = rawChecklist.map((item, idx) => ({
    ...item,
    completed: idx < preDone,
  }));

  const workhorse: WorkhorseOutput = {
    executionSummary: `Built a ${timeline.length}-slot operational schedule, 6-category INR budget (${formatInr(totalAllocatedInr)} allocated including ${formatInr(reserveInr)} contingency reserve), and ${checklist.length}-item execution checklist.`,
    timeline,
    budgetBreakdown,
    totalAllocatedInr,
    contingencyReserveInr: reserveInr,
    checklist,
  };

  const remainingBudgetInr = input.budgetInr - totalAllocatedInr;
  const risks: RiskItem[] = [
    {
      id: "RSK-01",
      title: isTightBudget
        ? `Tight Per-Guest Economics (${formatInr(perGuestBudget)}/guest)`
        : "GST & Late Catering Headcount Creep",
      category: "Budget Overrun",
      severity: isTightBudget ? "Critical" : "High",
      description: isTightBudget
        ? `At ${formatInr(perGuestBudget)} per guest across ${input.expectedGuests} attendees, un-capped decor or F&B add-ons could push total spend 12-18% over budget.`
        : "Unbilled 18% GST on AV/venue and +10% walk-in catering extras commonly breach unguarded event budgets.",
      impactedItem: "Catering & Production Categories",
      recommendedCorrection:
        "Cap decor to modular print, enforce 72-hour catering headcount freeze, and ring-fence an 8-10% Contingency Reserve.",
      resolvedByRevision: true,
    },
    {
      id: "RSK-02",
      title: blueprint.specialRisk.title,
      category: blueprint.specialRisk.category,
      severity: "High",
      description: blueprint.specialRisk.description,
      impactedItem: blueprint.specialRisk.impactedItem,
      recommendedCorrection: blueprint.specialRisk.recommendedCorrection,
      resolvedByRevision: true,
    },
    {
      id: "RSK-03",
      title: "Missing Pre-Show Offline Slide & Power Failover Check",
      category: "Missing Task",
      severity: "Medium",
      description:
        "Initial draft lacked an explicit pre-doors offline media lock and backup power/safety checklist item before guest arrival.",
      impactedItem: "Setup Phase & Event Morning Operations",
      recommendedCorrection:
        "Added mandatory T-1 Day offline deck lock and Event Morning safety/power audit items to checklist.",
      resolvedByRevision: true,
    },
    {
      id: "RSK-04",
      title: isShortLeadTime
        ? `Compressed ${leadDays}-Day Lead Window`
        : "Last-Mile Vendor Arrival Overlap at Loading Bay",
      category: "Safety & Compliance",
      severity: isShortLeadTime ? "High" : "Medium",
      description: isShortLeadTime
        ? `Only ${leadDays} days remain before ${input.date}, leaving zero slack for multi-round venue RFPs.`
        : "AV, decor, and catering trucks arriving simultaneously at 8:00 AM can block freight lifts and delay stage calibration.",
      impactedItem: "08:00 AM Load-In Window",
      recommendedCorrection:
        "Issue staggered 20-minute dock-in passes to AV first, decor second, and catering third.",
      resolvedByRevision: false,
    },
  ];

  const correctionDirectives = [
    `Enforce hard budget cap at ${formatInr(totalAllocatedInr)} leaving ${formatInr(remainingBudgetInr)} unallocated buffer plus ${formatInr(reserveInr)} contingency.`,
    blueprint.specialRisk.recommendedCorrection,
    "Inject T-1 Day offline slide backup and Event Morning safety/power verification into operational checklist.",
  ];

  const devilsAdvocate: DevilsAdvocateOutput = {
    overallVerdict: "APPROVED",
    confidenceScore: isTightBudget || isShortLeadTime ? 86 : 93,
    executiveCritique: `Audited ${input.eventName} against ${formatInr(input.budgetInr)} budget and ${input.expectedGuests} guest capacity. Flagged ${risks.length} operational risks, issued ${correctionDirectives.length} correction directives, and verified Workhorse's revised allocation keeps ${formatInr(remainingBudgetInr)} clear remaining buffer.`,
    correctionsRequired: true,
    budgetAudit: {
      status: remainingBudgetInr >= input.budgetInr * 0.05 ? "BALANCED" : "TIGHT",
      totalAllocatedInr,
      budgetInr: input.budgetInr,
      deltaInr: remainingBudgetInr,
      auditNote: `${formatInr(totalAllocatedInr)} allocated across 6 categories (${Math.round((totalAllocatedInr / input.budgetInr) * 100)}%), preserving ${formatInr(remainingBudgetInr)} unallocated headroom plus ${formatInr(reserveInr)} emergency contingency.`,
    },
    risks,
    correctionDirectives,
  };

  const result: EventPlanResult = {
    id: options?.id ?? `evt_${Date.now().toString(36)}`,
    createdAt: options?.createdAt ?? new Date().toISOString(),
    mode: "demo",
    modelUsed: "EventPilot Deterministic Engine (Demo Fallback)",
    fallbackReason: options?.fallbackReason,
    input,
    agentTrace: [
      {
        agent: "MASTERMIND",
        stepNumber: 1,
        title: "Strategic Decomposition & Dependency Mapping",
        status: "completed",
        durationMs: 420,
        summary: mastermind.strategicSummary,
        highlights: [
          `${tasks.length} prioritized tasks across 4 execution phases`,
          mastermind.criticalPathInsight,
        ],
      },
      {
        agent: "WORKHORSE",
        stepNumber: 2,
        title: "Schedule, INR Budget & Checklist Synthesis",
        status: "completed",
        durationMs: 510,
        summary: workhorse.executionSummary,
        highlights: [
          `${timeline.length} timed run-of-show slots mapped`,
          `${budgetBreakdown.length} INR cost buckets totaling ${formatInr(totalAllocatedInr)}`,
        ],
      },
      {
        agent: "DEVILS_ADVOCATE",
        stepNumber: 3,
        title: "Adversarial Risk, Budget & Conflict Audit",
        status: "warning",
        durationMs: 390,
        summary: devilsAdvocate.executiveCritique,
        highlights: [
          `${risks.length} risks detected (${risks.filter((r) => r.severity === "Critical" || r.severity === "High").length} high/critical)`,
          `${correctionDirectives.length} correction directives dispatched to Workhorse`,
        ],
      },
      {
        agent: "REVISION_SYNC",
        stepNumber: 4,
        title: "Workhorse Revision & Plan Lock",
        status: "revised",
        durationMs: 310,
        summary: `Applied ${correctionDirectives.length} audit corrections, locked ${formatInr(reserveInr)} contingency reserve, and preserved ${formatInr(remainingBudgetInr)} remaining budget.`,
        highlights: correctionDirectives,
      },
    ],
    mastermind,
    workhorse,
    devilsAdvocate,
    revisionApplied: {
      triggered: true,
      summary: `Devil's Advocate triggered a targeted Workhorse revision pass to ring-fence contingency funds, mitigate ${blueprint.specialRisk.title.toLowerCase()}, and plug pre-event safety gaps.`,
      changesApplied: correctionDirectives,
    },
    metrics: {
      totalAllocatedInr,
      remainingBudgetInr,
      contingencyInr: reserveInr,
      utilizationPercent: Number(
        ((totalAllocatedInr / input.budgetInr) * 100).toFixed(1)
      ),
      taskCount: checklist.length,
      criticalRisksCount: risks.filter(
        (r) => r.severity === "Critical" || r.severity === "High"
      ).length,
    },
  };

  return EventPlanResultSchema.parse(result);
}

export const EVENT_PRESETS: Array<{
  label: string;
  badge: string;
  input: EventInput;
}> = [
  {
    label: "AI Builders Hackathon",
    badge: "₹4.5L • 250 Guests",
    input: {
      eventName: "BuildSprint AI Hackathon 2027",
      eventType: "Hackathon",
      date: "2027-01-24",
      budgetInr: 450000,
      expectedGuests: 250,
    },
  },
  {
    label: "SaaS Product Launch",
    badge: "₹12L • 400 Guests",
    input: {
      eventName: "NebulaOS India Launch Summit",
      eventType: "Product Launch",
      date: "2027-02-14",
      budgetInr: 1200000,
      expectedGuests: 400,
    },
  },
  {
    label: "Annual Tech Conference",
    badge: "₹18L • 750 Guests",
    input: {
      eventName: "Bengaluru Cloud & Agents Conf",
      eventType: "Tech Conference",
      date: "2027-03-06",
      budgetInr: 1800000,
      expectedGuests: 750,
    },
  },
];

export const INITIAL_SAMPLE_PLANS: EventPlanResult[] = [
  generateDeterministicEventPlan(
    {
      eventName: "BuildSprint AI Hackathon 2027",
      eventType: "Hackathon",
      date: "2027-01-24",
      budgetInr: 450000,
      expectedGuests: 250,
    },
    {
      id: "evt_seed_hackathon",
      createdAt: "2026-12-08T10:30:00.000Z",
      fallbackReason:
        "Pre-loaded sample workspace. Submit a new event above to run the Agent Trio live.",
      preCompletedChecklistCount: 4,
    }
  ),
  generateDeterministicEventPlan(
    {
      eventName: "NebulaOS India Launch Summit",
      eventType: "Product Launch",
      date: "2027-02-14",
      budgetInr: 1200000,
      expectedGuests: 400,
    },
    {
      id: "evt_seed_launch",
      createdAt: "2026-12-07T15:15:00.000Z",
      fallbackReason:
        "Pre-loaded sample workspace. Submit a new event above to run the Agent Trio live.",
      preCompletedChecklistCount: 3,
    }
  ),
];
