import { loadPrChecksState } from "../src/githubChecks.js";
import { validCommunityApprovals, validCommunitySource } from "../src/communityReviewMatch.js";
import { validGuidelineEvidence, verifyGuidelineSource } from "../src/guidelineLinkQuality.js";

const DEFAULT_OWNER = "Afakhreddine";
const DEFAULT_REPO = "GIHub";

function json(res, status, body) {
  return res.status(status).json(body);
}

export function resolveSchedulePublishConfig(env = process.env, payload = {}) {
  const rawPullNumber = payload.pullNumber || payload.pr || env.VERCEL_GIT_PULL_REQUEST_ID || env.GITHUB_PULL_REQUEST_ID || "";
  const pullNumber = Number.parseInt(rawPullNumber, 10);
  return {
    owner: env.GITHUB_OWNER || DEFAULT_OWNER,
    repo: env.GITHUB_REPO || DEFAULT_REPO,
    pullNumber: Number.isFinite(pullNumber) ? pullNumber : null,
    token: env.GITHUB_TOKEN || env.GH_TOKEN || "",
    reviewToken: env.WEEKLY_REVIEW_PUBLISH_TOKEN || env.SCHEDULE_REVIEW_PUBLISH_TOKEN || env.GUIDELINE_REVIEW_PUBLISH_TOKEN || "",
  };
}

export function validateSchedulePublishRequest(req, env = process.env) {
  const config = resolveSchedulePublishConfig(env, req?.body || {});
  const suppliedToken = String(req?.body?.token || req?.headers?.["x-schedule-review-token"] || req?.headers?.["x-guideline-review-token"] || "");
  const isGuidelines = String(req?.body?.workflow || "").toLowerCase() === "guidelines";
  if (!config.reviewToken) return { ok:false, status:503, error:`${isGuidelines ? "Guideline" : "Schedule"} review publishing is not configured.` };
  if (!config.token) return { ok:false, status:503, error:"GitHub publishing token is not configured." };
  if (suppliedToken !== config.reviewToken) return { ok:false, status:401, error:"Invalid review publish token." };
  if (!config.pullNumber) return { ok:false, status:400, error:`Publishing is only available from a ${isGuidelines ? "guideline-review" : "schedule"} PR preview deployment.` };
  if (!req?.body?.approved) return { ok:false, status:400, error:`At least one ${isGuidelines ? "guideline" : "card"} must be approved, and every ${isGuidelines ? "candidate" : "card"} must be reviewed before publishing.` };
  if (isGuidelines) {
    if (!Array.isArray(req?.body?.supplements) || req.body.supplements.length === 0) return { ok:false, status:400, error:"No approved guideline supplements were provided for publication." };
    if (req.body.supplements.some(item => !validGuidelineEvidence(item))) return { ok:false, status:400, error:"Guideline source verification required: exact title, PMID, date, and item-level evidence URL." };
  } else if (!Array.isArray(req?.body?.approvedItems) || req.body.approvedItems.length === 0) {
    return { ok:false, status:400, error:"No approved schedule cards were provided for publication." };
  }
  if (!isGuidelines) {
    const selected = req.body.approvedItems;
    if (!validCommunityApprovals(selected, Object.fromEntries(selected.map((_, index) => [index, "Approve"])), (_, index) => index)) {
      return { ok:false, status:400, error:"Approve at most one verified PubMed match per reader suggestion." };
    }
  }
  return { ok:true, config, workflow:isGuidelines ? "guidelines" : "schedule" };
}

function identity(item) {
  return `${item?.slug || ""}|${item?.kind || ""}|${item?.title || ""}|${item?.url || item?.pmid || item?.doi || ""}${item?.sourceRepository === "community-suggestion" ? `|community-suggestion|${item?.suggestionId || ""}|${item?.pmid || "unresolved"}` : ""}`;
}

function isReviewableNewSearchItem(item) {
  return ["targeted-online-pull", "community-suggestion"].includes(item?.sourceRepository) && item?.status === "candidate";
}

export function validateScheduleCommunityBranch(branch = {}, base = {}, approvedItems = []) {
  const approved = new Set(approvedItems.filter((item) => item.sourceRepository === "community-suggestion" && validCommunitySource(item)).map(identity));
  const existing = new Set(Object.entries(base).flatMap(([slug, resource]) => (resource.newsAndArticles || []).filter((item) => item.sourceRepository === "community-suggestion" && item.status === "approved" && validCommunitySource(item)).map((item) => identity({ ...item, slug, kind:"News and Articles" }))));
  for (const [slug, resource] of Object.entries(branch)) {
    for (const item of resource.newsAndArticles || []) {
      if (item.sourceRepository !== "community-suggestion" || item.status === "candidate") continue;
      const key = identity({ ...item, slug, kind:"News and Articles" });
      if (item.status !== "approved" || !validCommunitySource(item) || (!approved.has(key) && !existing.has(key))) return false;
    }
  }
  return true;
}

export function parseScheduleResourcesSource(source) {
  const match = String(source || "").match(/const\s+scheduleResources\s*=\s*([\s\S]*?);\s*export\s+default\s+scheduleResources\s*;/);
  if (!match) throw new Error("Could not find scheduleResources object export.");
  const parsed = JSON.parse(match[1]);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Schedule resources module did not contain an object.");
  return parsed;
}

export function buildScheduleResourcesFile(resources) {
  return `// Repo-managed Schedule tab resources.\n// Built by Hermes from guidelines, weekly updates, weeklyArchive, targeted pulls, and AutoContent quizzes.\n\nconst scheduleResources = ${JSON.stringify(resources, null, 2)};\n\nexport default scheduleResources;\n`;
}

export function filterScheduleResourcesToApproved(resources = {}, approvedItems = []) {
  for (const resource of Object.values(resources)) {
    if ((resource.newsAndArticles || []).some((item) => item.sourceRepository === "community-suggestion" && item.status !== "candidate" && !validCommunitySource(item))) {
      throw new Error("Cannot publish an unverified reader suggestion.");
    }
  }
  const approved = new Set((approvedItems || []).map(identity));
  const next = structuredClone(resources || {});
  for (const [slug, resource] of Object.entries(next)) {
    resource.guidelines = (resource.guidelines || [])
      .filter((item) => item.status !== "candidate" || approved.has(identity({ ...item, slug, kind:"Guideline", title:item.title || "", url:item.url || "" })))
      .map((item) => ({ ...item, status:"approved" }));
    resource.newsAndArticles = (resource.newsAndArticles || [])
      .filter((item) => {
        if (!isReviewableNewSearchItem(item)) return true;
        return approved.has(identity({ ...item, slug, kind:"News and Articles", title:item.title || item.headline || "", url:item.url || "", pmid:item.pmid || "", doi:item.doi || "" }));
      })
      .map((item) => isReviewableNewSearchItem(item) ? ({ ...item, status:"approved" }) : item);
    if (resource.resourceStatus !== "awaiting-conference-sources") {
      resource.resourceStatus = "approved";
      resource.resourceNotes = "Previously approved cards were preserved; new article and guideline candidates were filtered through Schedule Review. Lecture activation still requires a source-PDF quiz.";
    }
  }
  return next;
}

function stableScheduleResources(resources = {}) {
  return Object.fromEntries(Object.entries(resources).map(([slug, resource]) => [slug, {
    guidelines:(resource.guidelines || []).map((item) => ({ title:item.title || "", url:item.url || "", org:item.org || "", status:item.status || "approved" })),
    newsAndArticles:(resource.newsAndArticles || []).map((item) => ({ title:item.title || item.headline || "", url:item.url || "", pmid:item.pmid || "", doi:item.doi || "", status:item.status || "approved" })),
  }]));
}

export function scheduleResourcesMatchApproved(resources = {}, approvedItems = []) {
  const approved = filterScheduleResourcesToApproved(resources, approvedItems);
  return JSON.stringify(stableScheduleResources(resources)) === JSON.stringify(stableScheduleResources(approved));
}

export function parseGuidelineSupplementsSource(source) {
  const match = String(source || "").match(/const\s+GUIDELINE_SUPPLEMENTS\s*=\s*([\s\S]*?);\s*export\s+default\s+GUIDELINE_SUPPLEMENTS\s*;/);
  if (!match) return [];
  const parsed = Function(`"use strict"; return (${match[1]});`)();
  return Array.isArray(parsed) ? parsed : [];
}

export function buildGuidelineSupplementsFile(items) {
  return `// Append-only historical repair supplement for guideline repository/cache gaps.\n// The live \`gihub:guidelines:repo\` cache remains authoritative; these records\n// are merged into API responses only when not already present.\n\nconst GUIDELINE_SUPPLEMENTS = ${JSON.stringify(items, null, 2)};\n\nexport default GUIDELINE_SUPPLEMENTS;\n`;
}

function guidelineKey(item) {
  const url = String(item?.url || "").toLowerCase();
  const pmid = url.match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/)?.[1];
  if (pmid) return `pmid:${pmid}`;
  const doi = url.match(/10\.\d{4,9}\/[^?#\s]+/i)?.[0];
  if (doi) return `doi:${doi.toLowerCase()}`;
  return `title:${String(item?.org || "").toUpperCase()}|${String(item?.title || "").toLowerCase().replace(/\s+/g, " ").trim()}`;
}

export function mergeGuidelineSupplements(existing = [], additions = []) {
  if (additions.some(item => !validGuidelineEvidence(item))) throw new Error("Guideline source verification required before publishing.");
  const merged = [...(existing || [])];
  const seen = new Set(merged.map(guidelineKey));
  for (const item of additions || []) {
    const normalized = {
      org:String(item?.org || "").trim(),
      year:String(item?.year || "").trim(),
      month:String(item?.month || "").trim(),
      topic:String(item?.topic || "").trim(),
      urgency:String(item?.urgency || "Routine").trim(),
      title:String(item?.title || "").trim(),
      summary:String(item?.summary || "").trim(),
      url:String(item?.url || "").trim(),
      verifiedTitle:String(item?.verifiedTitle || "").trim(),
      verifiedPmid:String(item?.verifiedPmid || "").trim(),
      verifiedAt:String(item?.verifiedAt || "").trim(),
      evidenceUrl:String(item?.evidenceUrl || "").trim(),
    };
    if (!normalized.org || !normalized.year || !normalized.title || !normalized.url) continue;
    const key = guidelineKey(normalized);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(normalized);
  }
  return merged;
}

async function githubFetch(config, path, options = {}) {
  const response = await fetch(`https://api.github.com/repos/${config.owner}/${config.repo}${path}`, {
    ...options,
    headers: {
      "Accept":"application/vnd.github+json",
      "Authorization":`Bearer ${config.token}`,
      "Content-Type":"application/json",
      "X-GitHub-Api-Version":"2022-11-28",
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = { raw:text }; }
  if (!response.ok) throw Object.assign(new Error(body?.message || body?.raw || `GitHub API failed with HTTP ${response.status}`), { status:response.status, body });
  return body;
}

async function loadScheduleResourcesFromRef(config, ref) {
  const file = await githubFetch(config, "/contents/src/data/scheduleResources.js?ref=" + encodeURIComponent(ref));
  const source = Buffer.from(file.content || "", file.encoding || "base64").toString("utf8");
  return { resources:parseScheduleResourcesSource(source), sha:file.sha };
}

async function updateScheduleResourcesOnBranch(config, pull, approvedItems, summary) {
  const { resources, sha } = await loadScheduleResourcesFromRef(config, pull.head.ref);
  const filtered = filterScheduleResourcesToApproved(resources, approvedItems);
  const body = {
    message:"chore: publish approved schedule resource cards",
    content:Buffer.from(buildScheduleResourcesFile(filtered), "utf8").toString("base64"),
    sha,
    branch:pull.head.ref,
    committer:{ name:"GIHub Review Bot", email:"review@gihub.local" },
    author:{ name:"GIHub Review Bot", email:"review@gihub.local" },
  };
  const result = await githubFetch(config, "/contents/src/data/scheduleResources.js", { method:"PUT", body:JSON.stringify(body) });
  return {
    ok:true,
    published:false,
    updated:true,
    commitSha:result?.commit?.sha,
    message:"Updated the PR branch to contain only approved Schedule resource cards. Wait for preview checks to pass, then click Publish approved again to merge.",
    summary,
  };
}

export async function publishScheduleReview(config, payload) {
  const pull = await githubFetch(config, `/pulls/${config.pullNumber}`);
  if (pull.state !== "open") return { ok:false, published:false, reason:`PR #${config.pullNumber} is ${pull.state}.` };

  const { resources } = await loadScheduleResourcesFromRef(config, pull.head.ref);
  const { resources:baseResources } = await loadScheduleResourcesFromRef(config, pull.base.ref);
  if (!validateScheduleCommunityBranch(resources, baseResources, payload.approvedItems || [])) {
    return { ok:false, published:false, reason:"PR contains an unselected or unverified reader suggestion." };
  }
  const branchAlreadyPrepared = scheduleResourcesMatchApproved(resources, payload.approvedItems || []);
  if (!branchAlreadyPrepared) return updateScheduleResourcesOnBranch(config, pull, payload.approvedItems || [], payload.summary);

  const checksState = await loadPrChecksState(githubFetch, config, pull.head.sha);
  if (checksState !== "success") return { ok:false, published:false, reason:`PR checks are ${checksState}; not publishing.` };
  const result = await githubFetch(config, `/pulls/${config.pullNumber}/merge`, {
    method:"PUT",
    body:JSON.stringify({ merge_method:"squash", commit_title:`chore: publish schedule resource cards (#${config.pullNumber})`, commit_message:payload?.summary || "Approved in Schedule Review sandbox." }),
  });
  return { ok:true, published:true, pullNumber:config.pullNumber, merged:result.merged, sha:result.sha, message:result.message };
}

async function loadGuidelineSupplementsFromRef(config, ref) {
  const file = await githubFetch(config, "/contents/src/data/guidelineSupplements.js?ref=" + encodeURIComponent(ref));
  const source = Buffer.from(file.content || "", file.encoding || "base64").toString("utf8");
  return { supplements:parseGuidelineSupplementsSource(source), sha:file.sha };
}

async function updateGuidelineSupplementsOnBranch(config, pull, supplements, summary) {
  const { supplements:existing, sha } = await loadGuidelineSupplementsFromRef(config, pull.head.ref);
  const merged = mergeGuidelineSupplements(existing, supplements);
  const result = await githubFetch(config, "/contents/src/data/guidelineSupplements.js", {
    method:"PUT",
    body:JSON.stringify({
      message:"chore: publish approved guideline candidates",
      content:Buffer.from(buildGuidelineSupplementsFile(merged), "utf8").toString("base64"),
      sha,
      branch:pull.head.ref,
      committer:{ name:"GIHub Review Bot", email:"review@gihub.local" },
      author:{ name:"GIHub Review Bot", email:"review@gihub.local" },
    }),
  });
  return {
    ok:true,
    published:false,
    updated:true,
    commitSha:result?.commit?.sha,
    message:"Updated the PR branch by appending approved guideline candidates. Wait for preview checks to pass, then click Publish approved again to merge.",
    summary,
  };
}

export async function publishGuidelineReview(config, payload) {
  for (const item of payload.supplements || []) {
    if (!await verifyGuidelineSource(item)) return { ok:false, published:false, reason:"Independent PubMed title/year verification failed; no guideline published." };
  }
  const pull = await githubFetch(config, `/pulls/${config.pullNumber}`);
  if (pull.state !== "open") return { ok:false, published:false, reason:`PR #${config.pullNumber} is ${pull.state}.` };

  const { supplements:existing } = await loadGuidelineSupplementsFromRef(config, pull.head.ref);
  const merged = mergeGuidelineSupplements(existing, payload.supplements || []);
  const branchAlreadyPrepared = merged.length === existing.length;
  if (!branchAlreadyPrepared) return updateGuidelineSupplementsOnBranch(config, pull, payload.supplements || [], payload.summary);

  const checksState = await loadPrChecksState(githubFetch, config, pull.head.sha);
  if (checksState !== "success") return { ok:false, published:false, reason:`PR checks are ${checksState}; not publishing.` };
  const result = await githubFetch(config, `/pulls/${config.pullNumber}/merge`, {
    method:"PUT",
    body:JSON.stringify({ merge_method:"squash", commit_title:`chore: publish approved guideline candidates (#${config.pullNumber})`, commit_message:payload?.summary || "Approved in Guidelines Review sandbox." }),
  });
  return { ok:true, published:true, pullNumber:config.pullNumber, merged:result.merged, sha:result.sha, message:result.message };
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Schedule-Review-Token");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return json(res, 405, { error:"Method not allowed" });

  const validation = validateSchedulePublishRequest(req);
  if (!validation.ok) return json(res, validation.status, { error:validation.error });
  try {
    const result = validation.workflow === "guidelines"
      ? await publishGuidelineReview(validation.config, req.body)
      : await publishScheduleReview(validation.config, req.body);
    return json(res, result.ok ? 200 : 409, result);
  } catch (error) {
    return json(res, error.status || 500, { error:error.message || "Publish failed" });
  }
}
