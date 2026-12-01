'use strict';

document.getElementById('year').textContent = new Date().getFullYear();
const menuLinks = [...document.querySelectorAll('.header-inner nav a, .section-directory a')];
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window) {

  if (!motionPreference.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -30px 0px', threshold: 0.04 });

    document.querySelectorAll('.section-label, .section-heading, .about-grid > div, .skill-card, .project-card, .repo-card, .contact-grid').forEach(element => {
      element.classList.add('reveal');
      revealObserver.observe(element);
    });
  }
}

// Update only on scroll or resize, with at most one write per animation frame.
const sections = [...document.querySelectorAll("main section[id]")];
const siteHeader = document.querySelector('.site-header');
const progressBar = document.querySelector('.reading-progress');
let activeSection = "";
let progressFrame = 0;
// Section positions are measured once (and when the layout changes), not on every scroll frame.
let sectionTops = [];
let pageHeight = 0;
function measureSections() {
  sectionTops = sections.map(section => ({ id: section.id, top: section.offsetTop }));
  pageHeight = document.documentElement.scrollHeight;
}
function updateReadingProgress() {
  if (progressFrame) return;
  progressFrame = requestAnimationFrame(() => {
    const available = pageHeight - window.innerHeight;
    const progress = available > 0 ? Math.min(1, Math.max(0, window.scrollY / available)) : 0;
    progressBar.style.transform = `scaleX(${progress})`;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    const position = window.scrollY + window.innerHeight * 0.28;
    const current = sectionTops.filter(section => section.top <= position).at(-1)?.id || 'home';
    if (current !== activeSection) {
      activeSection = current;
      for (const link of menuLinks) {
        if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
    progressFrame = 0;
  });
}
window.addEventListener('scroll', updateReadingProgress, { passive: true });
function remeasure() { measureSections(); updateReadingProgress(); }
window.addEventListener('resize', remeasure);
window.addEventListener('load', remeasure);
window.addEventListener('langchange', remeasure);
if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);
remeasure();

// Filters work locally; every project remains available without JavaScript.
const projectCards = [...document.querySelectorAll('.project-card')];
const projectGrid = document.querySelector('.project-grid');
const filterButtons = [...document.querySelectorAll('[data-filter]')];
filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    let count = 0;
    filterButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    projectGrid.classList.toggle('is-filtered', filter !== 'all');
    projectCards.forEach(card => {
      const visible = filter === 'all' || card.dataset.category === filter;
      card.hidden = !visible;
      card.classList.remove('filter-enter');
      if (visible) {
        count++;
        card.classList.add('is-visible');
      }
    });
    requestAnimationFrame(() => {
      projectCards.filter(card => !card.hidden).forEach(card => card.classList.add('filter-enter'));
      updateReadingProgress();
    });
    visibleProjects = count;
    updateProjectCount();
  });
});
let visibleProjects = projectCards.length;
function updateProjectCount() {
  const { t } = window.siteI18n;
  document.querySelector('.filter-count').textContent = visibleProjects === 1 ? t('count.one') : t('count.many', { n: visibleProjects });
}
document.querySelector('.project-toolbar').hidden = false;

// Cards light up under the pointer.
function attachGlow(card) {
  if (card.dataset.glowBound) return;
  card.dataset.glowBound = '1';
  card.addEventListener('pointermove', event => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
  });
}
document.querySelectorAll('.glow-card').forEach(attachGlow);

// Duplicate the technology list once so the marquee loops seamlessly.
document.querySelectorAll('.marquee-track').forEach(track => {
  for (const item of [...track.children]) {
    const copy = item.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.append(copy);
  }
});

// Pause the hero's looping animations once it has scrolled out of view.
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => document.body.classList.toggle('hero-away', !entry.isIntersecting))
    .observe(document.querySelector('.hero'));
}

// Dynamic repository filtering, search, sort, and live GitHub hydration.
const GH_USER = 'dRafaleD';
const GH_CACHE_KEY = 'drafaled_gh_cache_v1';
const GH_CACHE_TTL_MS = 15 * 60 * 1000;
const FEATURED_REPOS = new Set([
  'malware-analysis-asphdex',
  'repora',
  'mesa',
  'fhnix',
  'banshee',
  'drafaled',
  'drafaled.github.io',
]);

const repoGrid = document.querySelector('.repo-grid');
const repoButtons = [...document.querySelectorAll('[data-repo-filter]')];
const repoSearchInput = document.getElementById('repo-search-input');
const repoSortSelect = document.getElementById('repo-sort-select');
const syncStatusEl = document.getElementById('gh-sync-status');
let currentRepoFilter = 'all';
let currentSyncState = 'gh.syncing';

function getRepoCards() {
  return [...repoGrid.querySelectorAll('.repo-card')];
}

function formatRelativeTime(iso) {
  if (!iso) return '';
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return '';
  const days = Math.floor(diffMs / 86400000);
  const { t } = window.siteI18n;
  if (days < 1) return t('gh.updated.today');
  if (days < 30) return t('gh.updated.days', { n: days });
  if (days < 365) return t('gh.updated.months', { n: Math.floor(days / 30) });
  return t('gh.updated.years', { n: Math.floor(days / 365) });
}

function setSyncStatus(key, isLive) {
  currentSyncState = key;
  if (!syncStatusEl) return;
  syncStatusEl.classList.toggle('is-live', Boolean(isLive));
  const label = syncStatusEl.querySelector('span');
  if (label) label.textContent = window.siteI18n.t(key);
}

function updateRepoCounts() {
  const cards = getRepoCards();
  const counts = { all: cards.length, tools: 0, labs: 0, dev: 0, other: 0 };
  for (const card of cards) {
    const grp = card.dataset.group || 'other';
    if (grp in counts) counts[grp]++;
  }
  for (const [key, val] of Object.entries(counts)) {
    const el = document.querySelector(`[data-repo-count="${key}"]`);
    if (el) el.textContent = String(val).padStart(2, '0');
  }
}

function applyRepoFilters() {
  const query = (repoSearchInput?.value || '').trim().toLowerCase();
  const sortBy = repoSortSelect?.value || 'updated';
  const cards = getRepoCards();

  cards.sort((a, b) => {
    if (sortBy === 'stars') {
      const diff = (Number(b.dataset.stars) || 0) - (Number(a.dataset.stars) || 0);
      if (diff !== 0) return diff;
    } else if (sortBy === 'name') {
      return (a.dataset.repoName || '').localeCompare(b.dataset.repoName || '');
    } else {
      const timeDiff = (Number(b.dataset.updatedTs) || 0) - (Number(a.dataset.updatedTs) || 0);
      if (timeDiff !== 0) return timeDiff;
    }
    return (a.dataset.repoName || '').localeCompare(b.dataset.repoName || '');
  });

  let visibleCount = 0;
  for (const card of cards) {
    repoGrid.append(card);
    const groupMatch = currentRepoFilter === 'all' || card.dataset.group === currentRepoFilter;
    const text = `${card.dataset.repoName || ''} ${card.textContent || ''}`.toLowerCase();
    const queryMatch = !query || text.includes(query);
    const visible = groupMatch && queryMatch;
    card.hidden = !visible;
    card.classList.remove('filter-enter');
    if (visible) {
      visibleCount++;
      card.classList.add('is-visible');
    }
  }

  let emptyEl = repoGrid.querySelector('.repo-empty-state');
  if (visibleCount === 0) {
    if (!emptyEl) {
      emptyEl = document.createElement('div');
      emptyEl.className = 'repo-empty-state';
      repoGrid.append(emptyEl);
    }
    emptyEl.textContent = window.siteI18n.t('gh.empty');
  } else if (emptyEl) {
    emptyEl.remove();
  }

  requestAnimationFrame(() => {
    cards.filter(card => !card.hidden).forEach(card => card.classList.add('filter-enter'));
    updateReadingProgress();
  });
}

repoButtons.forEach(button => {
  button.addEventListener('click', () => {
    currentRepoFilter = button.dataset.repoFilter;
    repoButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    applyRepoFilters();
  });
});
if (repoSearchInput) repoSearchInput.addEventListener('input', applyRepoFilters);
if (repoSortSelect) repoSortSelect.addEventListener('change', applyRepoFilters);
document.querySelector('.repo-toolbar').hidden = false;

function classifyRepo(repo) {
  const name = (repo.name || '').toLowerCase();
  const text = `${name} ${(repo.description || '').toLowerCase()} ${(repo.topics || []).join(' ').toLowerCase()}`;
  if (name.includes('lab')) return { group: 'labs', tag: 'LEARNING LAB' };
  if (/(security|sec|malware|forensic|yara|pcap|scanner|guard|osint|recon|strace|ghidra|ctf)/.test(text)) {
    return { group: 'tools', tag: 'SECURITY TOOL' };
  }
  if (/(cli|tui|linter|git|env|log|dev|tool|sdk|api|framework|bot)/.test(text)) {
    return { group: 'dev', tag: 'DEVELOPER TOOL' };
  }
  return { group: 'other', tag: 'OPEN SOURCE' };
}

function langDotClass(language) {
  const map = {
    rust: 'rust',
    python: 'python',
    typescript: 'typescript',
    javascript: 'javascript',
    java: 'java',
    c: 'c',
    'c++': 'cpp',
    'c#': 'csharp',
    go: 'go',
    lua: 'lua',
    shell: 'shell',
    html: 'html',
    css: 'css',
    yara: 'yara',
  };
  return map[(language || '').toLowerCase()] || 'rust';
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function renderCardLiveStats(card) {
  const meta = card.querySelector('.repo-meta');
  if (!meta) return;
  let stats = meta.querySelector('.repo-live-stats');
  const stars = Number(card.dataset.stars) || 0;
  const rel = formatRelativeTime(card.dataset.updatedIso);
  if (!stars && !rel) return;
  if (!stats) {
    stats = document.createElement('span');
    stats.className = 'repo-live-stats';
    meta.append(stats);
  }
  const parts = [];
  if (stars > 0) parts.push(`<span class="repo-stars">★ ${stars}</span>`);
  if (rel) parts.push(`<span>${escapeHtml(rel)}</span>`);
  stats.innerHTML = parts.join('');
}

function buildRepoCard(repo) {
  const { group, tag } = classifyRepo(repo);
  const a = document.createElement('a');
  a.className = `repo-card${group === 'labs' ? ' repo-lab' : ''} glow-card is-visible`;
  a.dataset.group = group;
  a.dataset.repoName = repo.name;
  a.dataset.stars = String(repo.stargazers_count || 0);
  a.dataset.updatedIso = repo.pushed_at || repo.updated_at || '';
  a.dataset.updatedTs = String(new Date(a.dataset.updatedIso || 0).getTime() || 0);
  a.href = repo.html_url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';

  const lang = repo.language || 'Code';
  const desc = repo.description || window.siteI18n.t('gh.nodesc');
  a.innerHTML = `<span class="repo-owner">${GH_USER} /</span><div class="repo-title"><h3>${escapeHtml(repo.name)}</h3><span class="repo-arrow" aria-hidden="true">↗</span></div><p>${escapeHtml(desc)}</p><div class="repo-meta"><span><i class="language-dot ${langDotClass(lang)}"></i> ${escapeHtml(lang)}</span><span>${escapeHtml(tag)}</span></div>`;
  attachGlow(a);
  renderCardLiveStats(a);
  return a;
}

function hydrateWithPayload(payload, sourceKey, isLive) {
  const repos = Array.isArray(payload.repos) ? payload.repos.filter(r => !r.fork && !r.private) : [];
  const publicRepoCount = payload.user?.public_repos || repos.length;
  const labCount = repos.filter(r => (r.name || '').toLowerCase().includes('lab')).length;

  const repoStatEl = document.querySelector('[data-gh-repos]');
  const labStatEl = document.querySelector('[data-gh-labs]');
  if (repoStatEl && publicRepoCount > 0) repoStatEl.textContent = String(publicRepoCount);
  if (labStatEl && labCount > 0) labStatEl.textContent = String(labCount).padStart(2, '0');

  const existingByName = new Map();
  for (const card of getRepoCards()) {
    const title = card.querySelector('h3')?.textContent?.trim();
    if (title) {
      card.dataset.repoName = title;
      existingByName.set(title.toLowerCase(), card);
    }
  }

  for (const repo of repos) {
    const key = (repo.name || '').toLowerCase();
    if (FEATURED_REPOS.has(key)) continue;
    const existing = existingByName.get(key);
    if (existing) {
      existing.dataset.stars = String(repo.stargazers_count || 0);
      existing.dataset.updatedIso = repo.pushed_at || repo.updated_at || '';
      existing.dataset.updatedTs = String(new Date(existing.dataset.updatedIso || 0).getTime() || 0);
      renderCardLiveStats(existing);
    } else {
      const card = buildRepoCard(repo);
      repoGrid.append(card);
      existingByName.set(key, card);
    }
  }

  updateRepoCounts();
  applyRepoFilters();
  setSyncStatus(sourceKey, isLive);
}

async function hydrateGitHubData() {
  // Tag static cards with names immediately
  for (const card of getRepoCards()) {
    const title = card.querySelector('h3')?.textContent?.trim();
    if (title) card.dataset.repoName = title;
  }
  updateRepoCounts();

  // 1. Check fresh localStorage cache
  try {
    const cachedRaw = localStorage.getItem(GH_CACHE_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (Date.now() - cached.savedAt < GH_CACHE_TTL_MS && cached.payload) {
        hydrateWithPayload(cached.payload, 'gh.live', true);
        return;
      }
    }
  } catch { /* ignore storage errors */ }

  // 2. Load repo-bundled snapshot first (instant, zero rate-limit)
  let hasSnapshot = false;
  try {
    const snapRes = await fetch('./data/github-snapshot.json', { cache: 'no-cache' });
    if (snapRes.ok) {
      const snap = await snapRes.json();
      hydrateWithPayload(snap, 'gh.snapshot', true);
      hasSnapshot = true;
    }
  } catch { /* snapshot optional */ }

  // 3. Refresh from live GitHub API
  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GH_USER}`),
      fetch(`https://api.github.com/users/${GH_USER}/repos?per_page=100&sort=updated`),
    ]);
    if (userRes.ok && reposRes.ok) {
      const [user, repos] = await Promise.all([userRes.json(), reposRes.json()]);
      const payload = { user: { public_repos: user.public_repos }, repos };
      hydrateWithPayload(payload, 'gh.live', true);
      try {
        localStorage.setItem(GH_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), payload }));
      } catch { /* ignore */ }
      return;
    }
  } catch { /* fallback to snapshot or static HTML */ }

  if (!hasSnapshot) setSyncStatus('gh.offline', false);
}

hydrateGitHubData();

// Respect the OS preference and offer an explicit pause for animated images.
const motionToggle = document.querySelector('.motion-toggle');
const animatedImages = [...document.querySelectorAll('img[data-animated]')];
let manuallyPaused = false;
function applyMotionPreference() {
  const paused = manuallyPaused || motionPreference.matches || document.hidden;
  document.body.classList.toggle('motion-paused', paused);
  animatedImages.forEach(image => {
    const nextSource = paused ? image.dataset.still : image.dataset.animated;
    if (image.getAttribute('src') !== nextSource) image.src = nextSource;
  });
  motionToggle.hidden = motionPreference.matches;
  motionToggle.setAttribute('aria-pressed', String(paused));
  motionToggle.innerHTML = window.siteI18n.t(paused ? 'motion.play' : 'motion.pause');
  syncMascot();
}
motionToggle.addEventListener('click', () => {
  manuallyPaused = !manuallyPaused;
  applyMotionPreference();
});
// The mascot video plays only while it is on screen and motion is allowed.
const mascot = document.querySelector('.mascot-video');
let mascotVisible = false;
function syncMascot() {
  const shouldPlay = mascotVisible && !document.hidden && !manuallyPaused && !motionPreference.matches;
  if (shouldPlay) mascot.play().catch(() => {});
  else mascot.pause();
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    mascotVisible = entry.isIntersecting;
    syncMascot();
  }, { threshold: 0.15 }).observe(mascot);
}

motionPreference.addEventListener('change', applyMotionPreference);
document.addEventListener('visibilitychange', applyMotionPreference);
applyMotionPreference();
updateProjectCount();

// Language changes: refresh JS-written text and sweep a scan line across the page.
window.addEventListener('langchange', () => {
  updateProjectCount();
  applyMotionPreference();
  setSyncStatus(currentSyncState, syncStatusEl?.classList.contains('is-live'));
  getRepoCards().forEach(renderCardLiveStats);
});
const wipe = document.createElement('div');
wipe.className = 'lang-wipe';
wipe.setAttribute('aria-hidden', 'true');
document.body.append(wipe);
window.addEventListener('langwipe', () => {
  wipe.classList.remove('is-running');
  void wipe.offsetWidth;
  wipe.classList.add('is-running');
});
