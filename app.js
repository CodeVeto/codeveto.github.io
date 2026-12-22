const CRAWLERS = [
  { userAgent: "GPTBot", owner: "OpenAI", category: "training", defaultBlock: true, description: "Web crawler used to collect training data for GPT models." },
  { userAgent: "OAI-SearchBot", owner: "OpenAI", category: "search-ai", defaultBlock: false, description: "Search indexing bot for ChatGPT search results." },
  { userAgent: "ClaudeBot", owner: "Anthropic", category: "training", defaultBlock: true, description: "Crawler collecting public web data for Claude training." },
  { userAgent: "Claude-Web", owner: "Anthropic", category: "training", defaultBlock: true, description: "Legacy Anthropic web crawler for Claude datasets." },
  { userAgent: "anthropic-ai", owner: "Anthropic", category: "training", defaultBlock: true, description: "Automated dataset ingestion agent." },
  { userAgent: "Google-Extended", owner: "Google", category: "training", defaultBlock: true, description: "Opt-out control token for Gemini and Vertex AI training." },
  { userAgent: "CCBot", owner: "Common Crawl", category: "training", defaultBlock: true, description: "Archive widely ingested into commercial AI corpora." },
  { userAgent: "Bytespider", owner: "ByteDance", category: "training", defaultBlock: true, description: "Crawler used for LLM training and data collection." },
  { userAgent: "Meta-ExternalAgent", owner: "Meta", category: "training", defaultBlock: true, description: "Crawler used for Llama training and AI products." },
  { userAgent: "Applebot-Extended", owner: "Apple", category: "training", defaultBlock: true, description: "Opt-out token for Apple Intelligence training." },
  { userAgent: "Amazonbot", owner: "Amazon", category: "training", defaultBlock: true, description: "Crawler supporting Alexa and Nova foundation models." },
  { userAgent: "PerplexityBot", owner: "Perplexity", category: "search-ai", defaultBlock: true, description: "Perplexity AI answer-engine indexer." },
  { userAgent: "Cohere-ai", owner: "Cohere", category: "training", defaultBlock: true, description: "Cohere data retrieval and model training agent." },
  { userAgent: "Diffbot", owner: "Diffbot", category: "scraper", defaultBlock: true, description: "Commercial knowledge-graph and AI dataset scraper." },
  { userAgent: "ImagesiftBot", owner: "Hive", category: "training", defaultBlock: true, description: "Multimodal AI dataset scraper." },
  { userAgent: "OMGili", owner: "Webz.io", category: "scraper", defaultBlock: true, description: "Commercial web data broker supplying LLM feeds." }
];

const LICENSE_PRESETS = {
  "CV-NO-TRAIN-1.0": { commercial: false, nonCommercial: false, openWeightsOnly: false, requireAttribution: true, requireSponsorship: false },
  "CV-OPEN-AI-1.0": { commercial: true, nonCommercial: true, openWeightsOnly: true, requireAttribution: true, requireSponsorship: false },
  "CV-ATTR-FUND-1.0": { commercial: true, nonCommercial: true, openWeightsOnly: false, requireAttribution: true, requireSponsorship: true },
  "CV-NC-AI-1.0": { commercial: false, nonCommercial: true, openWeightsOnly: false, requireAttribution: true, requireSponsorship: false },
  "CV-RIDER-1.0": { commercial: false, nonCommercial: false, openWeightsOnly: false, requireAttribution: true, requireSponsorship: false }
};

const PROFILES = {
  "de-claude": {
    license: "CV-ATTR-FUND-1.0",
    rationale:
      "Adopted in response to the December 2026 Declaude backlash. Corporate leadership—not AI—bears responsibility for open-source training disclosure, prior authorization, and fair community governance.",
    blockedUserAgents: ["ClaudeBot", "Claude-Web", "anthropic-ai", "CCBot"]
  }
};

function makeUuid() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

let currentCanary = `CODEVETO-CANARY:${makeUuid()}`;

const form = document.getElementById("policy-form");
const profileSelect = document.getElementById("profile-select");
const projectInput = document.getElementById("project-name");
const authorInput = document.getElementById("author-name");
const licenseSelect = document.getElementById("license-select");
const sponsorInput = document.getElementById("sponsor-url");
const aiAssistInput = document.getElementById("ai-assist-input");
const optVibe = document.getElementById("opt-vibe");
const optCanary = document.getElementById("opt-canary");
const optSearchBots = document.getElementById("opt-search-bots");
const regenBtn = document.getElementById("regen-canary");
const applyDeclaudeBtn = document.getElementById("apply-declaude-btn");

const outPolicy = document.getElementById("out-policy");
const outRobots = document.getElementById("out-robots");
const outTdm = document.getElementById("out-tdm");

function getBlockedCrawlers() {
  const profile = PROFILES[profileSelect.value];
  if (profile) {
    return CRAWLERS.filter((c) => profile.blockedUserAgents.includes(c.userAgent));
  }
  return CRAWLERS.filter((c) => {
    if (c.category === "search-ai") return optSearchBots.checked;
    return c.defaultBlock;
  });
}

function renderOutputs() {
  const profileKey = profileSelect.value;
  const profile = PROFILES[profileKey];
  const license = licenseSelect.value;
  const project = projectInput.value.trim() || "my-human-project";
  const author = authorInput.value.trim() || "Copyright Holder";
  const sponsorUrl = sponsorInput.value.trim();
  const aiAssist = aiAssistInput?.value.trim() || "";
  const blocked = getBlockedCrawlers();

  const policy = {
    spec: "codeveto/1.0",
    ...(profile ? { profile: profileKey } : {}),
    project,
    license,
    ...(license === "CV-RIDER-1.0" ? { baseLicense: "MIT" } : {}),
    tdmReservation: true,
    ...(profile ? { rationale: profile.rationale } : {}),
    training: LICENSE_PRESETS[license],
    vibeCoding: {
      allowZeroRetentionInference: optVibe.checked,
      forbidRetrainingOnOutputs: true
    },
    crawlers: {
      defaultAction: "disallow",
      blockedUserAgents: blocked.map((c) => c.userAgent)
    },
    attribution: {
      author,
      ...(sponsorUrl ? { sponsorUrl } : {})
    },
    canary: {
      enabled: optCanary.checked,
      ...(optCanary.checked ? { publicCanaryId: currentCanary } : {})
    },
    ...(aiAssist
      ? {
          aiAssistanceDisclosure: {
            disclosed: true,
            statement: `This project was built with the assistance of ${aiAssist}.`,
            models: aiAssist.split(",").map((s) => s.trim()).filter(Boolean)
          }
        }
      : {})
  };

  outPolicy.textContent = JSON.stringify(policy, null, 2);

  const robotsLines = [
    `# CodeVeto AI Crawler Blocklist${profile ? ` (Profile: ${profileKey})` : ""}`,
    `# Project: ${project} (${license})`,
    ""
  ];
  for (const bot of blocked) {
    robotsLines.push(`User-agent: ${bot.userAgent}`, "Disallow: /", "");
  }
  outRobots.textContent = robotsLines.join("\n").trimEnd();

  const tdm = [
    {
      location: "/",
      "tdm-reservation": 1,
      "tdm-policy": `https://codeveto.github.io/policies/${license}`
    }
  ];
  outTdm.textContent = JSON.stringify(tdm, null, 2);
}

profileSelect.addEventListener("change", () => {
  const profile = PROFILES[profileSelect.value];
  if (profile) {
    licenseSelect.value = profile.license;
  }
  renderOutputs();
});

applyDeclaudeBtn?.addEventListener("click", () => {
  profileSelect.value = "de-claude";
  licenseSelect.value = PROFILES["de-claude"].license;
  renderOutputs();
  document.getElementById("generator")?.scrollIntoView({ behavior: "smooth" });
});

form.addEventListener("input", renderOutputs);
regenBtn.addEventListener("click", () => {
  currentCanary = `CODEVETO-CANARY:${makeUuid()}`;
  renderOutputs();
});

// Accessible Tabs
const tablist = document.querySelector("#output-tabs [role='tablist']");
const tabs = [...tablist.querySelectorAll("[role='tab']")];
const panels = [...document.querySelectorAll("#output-tabs [role='tabpanel']")];

function selectTab(targetTab, focus = false) {
  tabs.forEach((tab, idx) => {
    const selected = tab === targetTab;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    const panel = panels[idx];
    if (selected) {
      panel.removeAttribute("hidden");
      panel.tabIndex = 0;
    } else {
      panel.hidden = "until-found";
      panel.removeAttribute("tabindex");
    }
  });
  if (focus) {
    targetTab.focus();
    targetTab.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
}

tabs.forEach((tab, idx) => {
  tab.tabIndex = idx === 0 ? 0 : -1;
  tab.addEventListener("click", () => selectTab(tab, false));
  tab.addEventListener("keydown", (e) => {
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = tabs.length - 1;
    else return;
    e.preventDefault();
    selectTab(tabs[nextIdx], true);
  });
});

panels.forEach((panel, idx) => {
  panel.addEventListener("beforematch", () => selectTab(tabs[idx], false));
});

// Copy & Download buttons
document.addEventListener("click", async (e) => {
  const copyBtn = e.target.closest(".btn-copy");
  if (copyBtn) {
    const text = copyBtn.dataset.copy ?? document.getElementById(copyBtn.dataset.target)?.textContent ?? "";
    try {
      await navigator.clipboard.writeText(text);
      const prev = copyBtn.textContent;
      copyBtn.textContent = "Copied!";
      setTimeout(() => { copyBtn.textContent = prev; }, 1400);
    } catch {
      copyBtn.textContent = "Copy failed";
    }
    return;
  }

  const dlBtn = e.target.closest(".btn-download");
  if (dlBtn) {
    const text = document.getElementById(dlBtn.dataset.target)?.textContent ?? "";
    const blob = new Blob([text + "\n"], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = dlBtn.dataset.filename || "codeveto.txt";
    a.click();
    URL.revokeObjectURL(url);
  }
});

// Crawler Directory
const crawlerList = document.getElementById("crawler-list");
const crawlerSearch = document.getElementById("crawler-search");

function renderCrawlers(query = "") {
  const q = query.trim().toLowerCase();
  const filtered = CRAWLERS.filter(
    (c) =>
      c.userAgent.toLowerCase().includes(q) ||
      c.owner.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
  );

  crawlerList.innerHTML = "";
  for (const bot of filtered) {
    const card = document.createElement("article");
    card.className = "crawler-card";

    const head = document.createElement("div");
    head.className = "crawler-head";

    const codeEl = document.createElement("code");
    codeEl.textContent = bot.userAgent;

    const badge = document.createElement("span");
    badge.className = `tag ${bot.defaultBlock ? "tag-no" : "tag-cond"}`;
    badge.textContent = bot.category;

    head.append(codeEl, badge);

    const owner = document.createElement("div");
    owner.className = "crawler-owner";
    owner.textContent = bot.owner;

    const desc = document.createElement("p");
    desc.className = "crawler-desc";
    desc.textContent = bot.description;

    card.append(head, owner, desc);
    crawlerList.append(card);
  }
}

crawlerSearch.addEventListener("input", (e) => renderCrawlers(e.target.value));

renderOutputs();
renderCrawlers();
