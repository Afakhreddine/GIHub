// ── MONTHLY CALENDAR CONFIG ───────────────────────────────────────────────────
// This is the ONLY file you need to update each month.
// Named lecture topics remain clickable while their approved resources and
// source-based quizzes are pending. Leave non-topic events without a slug.
// Slugs must be lowercase, hyphenated, no special characters.

export const CALENDAR_MONTH = "December 2026";

export const CALENDAR_EVENTS = [
  { date:"2026-12-01", label:"Shoujit Banerjee — MASH/MASLD", topic:"MASH/MASLD", slug:"mash-masld" },
  { date:"2026-12-03", label:"Dr. Hunt, Dr. Duong (R)", topic:null, slug:null },
  { date:"2026-12-04", label:"Jill Lane — Acute Liver Failure", topic:"Acute Liver Failure", slug:"acute-liver-failure" },
  { date:"2026-12-08", label:"Sameer Bhalla — Guyana recap", topic:"Guyana recap", slug:"guyana-recap", resourceSearchDeferred:true },
  { date:"2026-12-10", label:"CCC Meeting", topic:null, slug:null },
  { date:"2026-12-11", label:"Walt Coyle — GI Tract Cancers and Screening", topic:"GI Tract Cancers and Screening", slug:"gi-tract-cancers-screening" },
  { date:"2026-12-15", label:"Liver Board Review", topic:"Liver Board Review", slug:"liver-board-review", resourceSearchDeferred:true },
  { date:"2026-12-17", label:"Surg Path: Pending", topic:null, slug:null },
  { date:"2026-12-18", label:"Fellow Research/QI Update", topic:"Fellow Research/QI Update", slug:"fellow-research-qi-update", resourceSearchDeferred:true },
  { date:"2026-12-22", label:"No conference — winter holidays", topic:null, slug:null },
  { date:"2026-12-24", label:"No surg-path (Holiday)", topic:null, slug:null },
  { date:"2026-12-25", label:"No conference — winter holidays", topic:null, slug:null },
  { date:"2026-12-29", label:"No conference — winter holidays", topic:null, slug:null },
];

export const RESOURCE_TOPICS = CALENDAR_EVENTS
  .filter(e => e.slug || e.resourceSlug)
  .map(e => ({ slug:e.slug || e.resourceSlug, label:e.topic || e.resourceTopic, eventDate:e.date, searchDeferred:!!e.resourceSearchDeferred }));

// A named topic is clickable even when its approved content or quiz is pending.
export const LECTURE_TOPICS = CALENDAR_EVENTS
  .filter(e => e.slug)
  .map(e => ({ slug: e.slug, label: e.topic }));
