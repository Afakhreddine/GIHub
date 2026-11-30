import { test } from "node:test";
import assert from "node:assert/strict";
import { CALENDAR_MONTH, CALENDAR_EVENTS, LECTURE_TOPICS, RESOURCE_TOPICS } from "../src/scheduleConfig.js";

test("December 2026 calendar follows the dated source image in chronological order", () => {
  assert.equal(CALENDAR_MONTH, "December 2026");
  assert.deepEqual(CALENDAR_EVENTS.map(({ date, label, topic, slug }) => [date, label, topic, slug]), [
    ["2026-12-01", "Shoujit Banerjee — MASH/MASLD", "MASH/MASLD", "mash-masld"],
    ["2026-12-03", "Dr. Hunt, Dr. Duong (R)", null, null],
    ["2026-12-04", "Jill Lane — Acute Liver Failure", "Acute Liver Failure", "acute-liver-failure"],
    ["2026-12-08", "Sameer Bhalla — Guyana recap", "Guyana recap", "guyana-recap"],
    ["2026-12-10", "CCC Meeting", null, null],
    ["2026-12-11", "Walt Coyle — GI Tract Cancers and Screening", "GI Tract Cancers and Screening", "gi-tract-cancers-screening"],
    ["2026-12-15", "Liver Board Review", "Liver Board Review", "liver-board-review"],
    ["2026-12-17", "Surg Path: Pending", null, null],
    ["2026-12-18", "Fellow Research/QI Update", "Fellow Research/QI Update", "fellow-research-qi-update"],
    ["2026-12-22", "No conference — winter holidays", null, null],
    ["2026-12-24", "No surg-path (Holiday)", null, null],
    ["2026-12-25", "No conference — winter holidays", null, null],
    ["2026-12-29", "No conference — winter holidays", null, null],
  ]);
});

test("December named lecture topics are clickable; people-only and canceled events are not", () => {
  const expected = ["mash-masld", "acute-liver-failure", "guyana-recap", "gi-tract-cancers-screening", "liver-board-review", "fellow-research-qi-update"];
  assert.deepEqual(RESOURCE_TOPICS.map(({ slug }) => slug), expected);
  assert.deepEqual(LECTURE_TOPICS.map(({ slug }) => slug), expected);
  assert.ok(CALENDAR_EVENTS.filter(event => !event.slug).every(event => !event.topic));
  for (const slug of expected) assert.ok(CALENDAR_EVENTS.some(event => event.slug === slug));
  for (const slug of ["guyana-recap", "liver-board-review", "fellow-research-qi-update"]) {
    assert.equal(RESOURCE_TOPICS.find(topic => topic.slug === slug).searchDeferred, true);
  }
});
