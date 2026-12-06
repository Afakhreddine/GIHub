// Repo-managed GIHub weekly update data.
// Update with: node scripts/update-weekly-data.mjs <weekly.json>

const weekly = [
  {
    "type": "Research",
    "impactLevel": "High Impact",
    "multiSource": false,
    "date": "Dec 4, 2026",
    "topic": "Primary Biliary Cholangitis",
    "title": "Seladelpar normalized mildly elevated ALP in phase 3 PBC trial",
    "authors": "",
    "source": "news.gastro.org / Journal of Hepatology",
    "summary": "In the 96-patient IDEAL phase 3 trial, ALP normalization plus at least a 15% reduction occurred in 75% with seladelpar versus 16% with placebo, an adjusted 61-point difference. This supports a deeper biochemical target for selected higher-risk PBC patients, but clinical outcomes are unproven and the sponsor-designed study included few patients with cirrhosis or higher liver stiffness. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://news.gastro.org/issues/2026/december-2026/seladelpar-normalized-mildly-elevated-alp-in-phase-3-pbc-trial/",
    "studyUrl": "https://pubmed.ncbi.nlm.nih.gov/43000085/"
  },
  {
    "type": "Research",
    "impactLevel": "High Impact",
    "multiSource": false,
    "date": "Dec 4, 2026",
    "topic": "Severe Hypertriglyceridemia / Pancreatitis",
    "title": "Phase 3 trials show 78% lower pancreatitis rate with plozasiran",
    "authors": "",
    "source": "news.gastro.org / New England Journal of Medicine",
    "summary": "Across two phase 3 trials with 757 adults, plozasiran lowered triglycerides by 79% and 81%, while pooled acute pancreatitis rates were 1 versus 5 per 100 patient-years compared with placebo (rate ratio 0.22; P=.008). The pancreatitis finding is clinically important but rests on only 18 events, 12-month follow-up, and a mostly White male population; plozasiran is not approved for this broader group. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://news.gastro.org/issues/2026/december-2026/phase-3-trials-show-78-lower-pancreatitis-rate-with-plozasiran/",
    "studyUrl": "https://pubmed.ncbi.nlm.nih.gov/42981569/"
  },
  {
    "type": "Research",
    "impactLevel": "High Impact",
    "multiSource": false,
    "date": "Dec 2, 2026",
    "topic": "MASLD / Fibrosis Risk Stratification",
    "title": "Several noninvasive tests clear accuracy bar for advanced fibrosis, not MASH",
    "authors": "",
    "source": "news.gastro.org / The Lancet",
    "summary": "In the 1,590-patient prospective LITMUS study, SomaSignal led for advanced fibrosis with an AUC of 0.92 and FibroMeter-VCTE led for cirrhosis with an AUC of 0.94, but no test robustly cleared the prespecified threshold for MASH after country adjustment. The findings support noninvasive fibrosis staging, not stand-alone MASH diagnosis or immediate biopsy replacement, because the cohort was biopsy-selected at specialist centers and the sequential-testing analysis was small. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://news.gastro.org/issues/2026/december-2026/several-noninvasive-tests-clear-accuracy-bar-for-advanced-fibrosis-not-mash/",
    "studyUrl": "https://pubmed.ncbi.nlm.nih.gov/42956772/"
  },
  {
    "type": "Opinion",
    "impactLevel": "High Impact",
    "multiSource": false,
    "date": "Dec 3, 2026",
    "topic": "MASH Treatment Selection",
    "title": "Resmetirom or semaglutide? AASLD debate weighs the evidence",
    "authors": "",
    "source": "news.gastro.org",
    "summary": "An AASLD fellow debate contrasted ESSENCE semaglutide results with MAESTRO-NASH resmetirom results and emphasized phenotype, tolerability, cardiometabolic comorbidity, access, and adherence. The practical lesson is to individualize sequencing and avoid treating indirect placebo-controlled comparisons as head-to-head evidence. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://news.gastro.org/issues/2026/december-2026/resmetirom-or-semaglutide-aasld-debate-weighs-the-evidence/",
    "studyUrl": ""
  },
  {
    "type": "Opinion",
    "impactLevel": "Noteworthy",
    "multiSource": false,
    "date": "Dec 1, 2026",
    "topic": "Endoscopy Ergonomics",
    "title": "Ergonomics from the unit to the body",
    "authors": "",
    "source": "news.gastro.org",
    "summary": "Expert perspectives recommend unit audits, equipment testing, an ergonomic time-out, neutral elbow and monitor positioning, balanced footing, lighter grip, and microbreaks. These are immediately usable fellowship and unit practices, but they remain expert guidance rather than comparative outcome evidence and several prevalence and cost claims lack linked primary citations. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://news.gastro.org/issues/2026/december-2026/ergonomics-from-the-unit-to-the-body/",
    "studyUrl": ""
  },
  {
    "type": "Research",
    "impactLevel": "Noteworthy",
    "multiSource": false,
    "date": "Dec 4, 2026",
    "topic": "MASLD / Nutrition",
    "title": "Late-night eating linked to elevated risk for cirrhosis, MASLD",
    "authors": "",
    "source": "healio.com / Clinical Gastroenterology and Hepatology",
    "summary": "Among 199,155 participants followed for a median 16 years, late-night eating was associated with cirrhosis (adjusted HR 1.28, 95% CI 1.02-1.61) and MASLD (adjusted HR 1.36, 95% CI 1.28-1.44). Self-reported exposure, residual confounding, and a mostly White, well-educated cohort preclude causal recommendations about meal timing. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://www.healio.com/news/gastroenterology/20261204/latenight-eating-linked-to-elevated-risk-for-cirrhosis-masld",
    "studyUrl": "https://pubmed.ncbi.nlm.nih.gov/42858825/"
  },
  {
    "type": "Research",
    "impactLevel": "High Impact",
    "multiSource": false,
    "date": "Dec 1, 2026",
    "topic": "Hepatitis D",
    "title": "Brelovitug monotherapy effective at 24 weeks in chronic HDV",
    "authors": "",
    "source": "healio.com / The Liver Meeting 2026 abstract",
    "summary": "In the 153-patient phase 3 AZURE-1 conference report, combined virologic response and ALT normalization occurred in 56% with brelovitug 300 mg weekly and 45% with 900 mg every four weeks versus 0% with delayed treatment (both P<.0001). Brelovitug remains investigational, and the 24-week report has no peer-reviewed paper or verified direct study link and used a small delayed-treatment arm. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://www.healio.com/news/gastroenterology/20261201/exciting-to-see-brelovitug-monotherapy-effective-at-24-weeks-in-chronic-hdv",
    "studyUrl": ""
  },
  {
    "type": "Research",
    "impactLevel": "High Impact",
    "multiSource": false,
    "date": "Dec 2, 2026",
    "topic": "Primary Biliary Cholangitis",
    "title": "Saroglitazar achieved biochemical response in phase 3 PBC trial",
    "authors": "",
    "source": "gastroendonews.com / EASL Congress 2026 abstract",
    "summary": "In the 148-patient phase 3 EPICS-III conference report, biochemical response occurred in 56.7% with saroglitazar versus 9.8% with placebo, a 48-point difference (95% CI 35.3%-60.8%; P<.001), with improved pruritus at week 24. The report appeared months after presentation, lacks a peer-reviewed paper or verified direct study link, and establishes surrogate biochemical and symptom effects rather than clinical outcomes. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://www.gastroendonews.com/Priority-Report-Hepatology-Insights/Article/09-26/Primary-Biliary-Cholangitis-Treatment-With-Saroglitazar/82296",
    "studyUrl": ""
  },
  {
    "type": "Research",
    "impactLevel": "Noteworthy",
    "multiSource": false,
    "date": "Dec 1, 2026",
    "topic": "Upper GI Cancer / Endoscopy AI",
    "title": "AI shows second-reader potential for upper GI cancer invasion-depth prediction",
    "authors": "",
    "source": "gastroendonews.com / Gastrointestinal Endoscopy",
    "summary": "A meta-analysis of 26 studies found pooled sensitivity of 0.77 and specificity of 0.88; in eight paired studies, mean sensitivity was 82.5% for AI versus 63.8% for unassisted endoscopists (P=.013). External specificity was lower than internal performance, direct reader-assistance evidence was limited, and the heterogeneous retrospective data do not support autonomous use. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://www.gastroendonews.com/Endoscopy-Suite/Article/11-26/AI-for-EAC-Invasion-Depth-and-Endoscopy-Training/82166",
    "studyUrl": "https://pubmed.ncbi.nlm.nih.gov/42759726/"
  },
  {
    "type": "Research",
    "impactLevel": "High Impact",
    "multiSource": false,
    "date": "Dec 3, 2026",
    "topic": "Primary Sclerosing Cholangitis / Pruritus",
    "title": "Volixibat reduced pruritus in randomized PSC trial",
    "authors": "",
    "source": "gastroendonews.com / ACG 2026 abstract",
    "summary": "In the 111-patient randomized VISTAS conference report, ItchRO scores declined 2.72 points with volixibat versus 1.08 with placebo, a 1.64-point difference (P<.0001), while about 40% receiving volixibat reported diarrhea. The symptom benefit is promising, but volixibat remains investigational, the report lacks a peer-reviewed paper or verified direct study link, and disease modification was not assessed. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://www.gastroendonews.com/PRN/Article/11-26/Ischemic-Colitis-IBD-Therapies-and-AI-Powered-Capsule-Endoscopy/82162",
    "studyUrl": ""
  }
];

export default weekly;
