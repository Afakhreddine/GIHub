// Repo-managed GIHub weekly update data.
// Update with: node scripts/update-weekly-data.mjs <weekly.json>

const weekly = [
  {
    "type": "Research",
    "impactLevel": "Noteworthy",
    "multiSource": false,
    "date": "Sep 2026",
    "topic": "IBD / Chronic Diarrhea",
    "title": "The Diagnostic Accuracy of Fecal Calprotectin for Colonoscopic Abnormalities in Patients With Chronic Diarrhea",
    "authors": "Liu X et al.",
    "source": "J Gastroenterol Hepatol",
    "summary": "In a prospective study across 15 centers in China (556 patients with chronic diarrhea and 152 nondiarrhea controls), fecal calprotectin identified IBD with an AUC of 0.929 at an optimal cutoff of 157.0 μg/g; its AUC for colorectal inflammation was 0.896. Accuracy for high-risk adenomas was limited (AUC 0.587), and the abstract does not establish whether participants were hospitalized. Source verified against PubMed; AI-assisted summary requires human review before publication.",
    "url": "https://doi.org/10.1111/jgh.70591",
    "studyUrl": "https://pubmed.ncbi.nlm.nih.gov/42476609/",
    "pmid": "42476609",
    "sourceRepository": "community-suggestion",
    "status": "candidate",
    "suggestionId": "7cdfd46a24124eed",
    "matchStatus": "confirmed",
    "matchReason": "Contributor confirmed this 2026 Chinese multicenter chronic-diarrhea study; its abstract does not establish hospitalization."
  },
  {
    "type": "Research",
    "impactLevel": "High Impact",
    "multiSource": false,
    "date": "Nov 24, 2026",
    "topic": "Crohn’s Disease Strictures",
    "title": "Stricturotomy tied to fewer symptom recurrences than balloon dilation in Crohn’s trial",
    "authors": "",
    "source": "news.gastro.org / Clinical Gastroenterology and Hepatology",
    "summary": "In the 106-patient BEST-CD randomized trial, one-year recurrence was 30.1% with stricturotomy versus 54.7% with balloon dilation (P=.01; HR for dilation 2.27, 95% CI 1.23-4.18), and reintervention was 24.5% versus 49.1%. Stricturotomy is promising for selected strictures shorter than 3 cm at expert centers, but the single-center, single-operator, unblinded study lacked imaging-confirmed recurrence and was not powered for safety equivalence. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://news.gastro.org/issues/2026/november-2026/stricturotomy-tied-to-fewer-symptom-recurrences-than-balloon-dilation-in-crohns-trial/",
    "studyUrl": "https://pubmed.ncbi.nlm.nih.gov/42950934/"
  },
  {
    "type": "News",
    "impactLevel": "High Impact",
    "multiSource": false,
    "date": "Nov 25, 2026",
    "topic": "Endoscopic Defect Closure",
    "title": "Expert panel backs preventive closure after larger duodenal, right colon resections",
    "authors": "",
    "source": "news.gastro.org / Techniques and Innovations in Gastrointestinal Endoscopy",
    "summary": "In a modified Delphi process, 65 experts reached consensus on 22 of 26 statements, including considering prophylactic closure for duodenal defects at least 15 mm and nonpedunculated right-colon defects at least 20 mm. The practical framework may guide device selection, but it is expert opinion rather than an evidence-based society guideline, the duodenal cutoff was arbitrary, and no consensus was reached for gastric defects larger than 20 mm. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://news.gastro.org/issues/2026/november-2026/expert-panel-backs-preventive-closure-after-larger-duodenal-right-colon-resections/",
    "studyUrl": "https://doi.org/10.1016/j.tige.2026.250986"
  },
  {
    "type": "Research",
    "impactLevel": "High Impact",
    "multiSource": false,
    "date": "Nov 25, 2026",
    "topic": "MASH",
    "title": "Zabopegdutide ‘acts quickly,’ delivering MASH resolution, fibrosis improvement at 48 weeks",
    "authors": "",
    "source": "healio.com / The Liver Meeting 2026 abstract",
    "summary": "In a 67-patient phase 2 trial, fibrosis improved without worsening MASH in 50.0% with zabopegdutide versus 15.8% with placebo (P=.03), while MASH resolved without worsening fibrosis in 62.5% versus 5.3% (P<.001). The dual GLP-1/glucagon agonist is promising but investigational; this is a small conference report without a peer-reviewed paper or verified direct study link, and longer-term safety and clinical outcomes remain unknown. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://www.healio.com/news/gastroenterology/20261125/zabopegdutide-acts-quickly-delivering-mash-resolution-fibrosis-improvement-at-48-weeks",
    "studyUrl": ""
  },
  {
    "type": "Research",
    "impactLevel": "High Impact",
    "multiSource": false,
    "date": "Nov 23, 2026",
    "topic": "Malignant Gastric Outlet Obstruction",
    "title": "Best approach to malignant gastric outlet obstruction evaluated in randomized trial",
    "authors": "",
    "source": "gastroendonews.com / DDW 2026 abstract",
    "summary": "In a 112-patient seven-center randomized trial, recurrent obstruction and reintervention were each 0% with EUS-guided gastroenterostomy versus 15.4% with enteral stenting (P=.004 and P=.003), while technical and clinical success were similar. EUS-GE may provide more durable palliation at expert centers, but the study is an unpublished abstract with crossover and heterogeneous techniques, and the 20-mm lumen-apposing stent used is unavailable in the United States. Source verified; AI-assisted summary requires human review before merge.",
    "url": "https://www.gastroendonews.com/Endoscopy-Suite/Article/11-26/Malignant-Gastric-Outlet-Obstruction-EUS-GE-Versus-Stenting/82165",
    "studyUrl": ""
  }
];

export default weekly;
