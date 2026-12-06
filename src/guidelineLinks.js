import { classifyGuidelineUrl } from "./guidelineLinkQuality.js";

/** Preserve specific sources; never silently send a card to an unrelated society homepage. */
export function resolveGuidelineLink(item) {
  const url = item.url?.trim();
  const status = classifyGuidelineUrl(url, item.sourceVerification && {...item.sourceVerification,title:item.title});
  if (url && (status === "item-unverified" || status === "verified-item")) {
    return { url, label: status === "verified-item" ? "View source ↗" : "Open unverified source ↗" };
  }
  if (item.title) {
    // A specific search is honest about uncertainty; it is not a verified one-to-one citation.
    return {
      url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(item.title)}`,
      label: "Search PubMed for source ↗",
    };
  }
  return { url: null, label: "Source unavailable" };
}
