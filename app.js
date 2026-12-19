import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.0';

const SUPABASE_URL = 'https://gkjuzaxduwqcfhrstyoz.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_Vgzk3Z-IVMeqEseO8kpN4A_fkb8eB8Q';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const $ = id => document.getElementById(id);

const APP_VERSION = '1.2.0';
const APP_BUILD_DATE = '2026-12-19';
const APP_BUILD_ID = 'NIXH-AGENCY-1.2.0-20261219-003';
document.documentElement.dataset.appVersion = APP_VERSION;
document.documentElement.dataset.appBuildDate = APP_BUILD_DATE;
document.documentElement.dataset.appBuildId = APP_BUILD_ID;

let projects = [];
let activeCategory = 'All';
let session = null;

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

async function loadProjects() {
  const { data, error } = await supabase
    .from('nixh_portfolio_projects')
    .select('*')
    .order('is_featured', { ascending: false })
    .order('sort_order')
    .order('created_at', { ascending: false });

  if (error) {
    projects = [];
    renderProjects();
    const note = $('projectNote');
    if (note) note.textContent = 'The project library is temporarily unavailable. Please try again shortly.';
    return;
  }

  // The portfolio was seeded in two passes. Collapse duplicate public image URLs,
  // preferring the entry that has a tracked asset path, so cards/admin rows stay unique.
  const uniqueProjects = new Map();
  for (const project of (data || [])) {
    const key = project.image_url || (String(project.title || '').toLowerCase() + '|' + String(project.category || '').toLowerCase());
    const existing = uniqueProjects.get(key);
    if (!existing || (!existing.image_path && project.image_path)) {
      uniqueProjects.set(key, project);
    }
  }
  projects = Array.from(uniqueProjects.values());
  renderProjects();
  if (session) renderAdminProjects();
  syncProjectRoute();
}

function projectSlug(project) {
  return project.project_slug || String(project.title || 'project')
    .toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function renderProjects() {
  const source = projects.map(project => ({
    ...project,
    isConcept: String(project.description || '').startsWith('Studio concept —')
  }));
  const list = activeCategory === 'All'
    ? source
    : source.filter(project => project.category === activeCategory);

  $('allCount').textContent = String(source.length).padStart(2, '0');
  $('workCount').textContent = String(source.length).padStart(2, '0') + ' SELECTED PROJECTS';
  if ($('projectNote')) {
    $('projectNote').textContent = 'Studio concepts are original, self-initiated explorations created by NiXh Agency. They demonstrate our design approach and are not presented as commissioned client work.';
  }

  if (!list.length) {
    $('projectGrid').innerHTML = projects.length
      ? '<div class="empty-state">No projects in this category yet.</div>'
      : '<div class="empty-state"><p>Our selected work is being prepared.</p><p>Get in touch and tell us what you are building.</p></div>';
    return;
  }

  $('projectGrid').innerHTML = list.map((project, index) => {
    const imageUrl = project.image_url || (Array.isArray(project.project_gallery) && project.project_gallery[0]?.src) || '';
    const summary = String(project.description || '').replace(/^Studio concept\\s+—\\s*/i, '');
    const marker = project.isConcept ? 'STUDIO CONCEPT' : (project.is_featured ? 'FEATURED PROJECT' : 'PUBLISHED WORK');
    return '<article class="project-card">' +
      '<button class="project-open" type="button" data-open-project="' + escapeHtml(project.id) + '" aria-label="Open case study: ' + escapeHtml(project.title) + '">' +
      '<div class="project-image"><img loading="lazy" decoding="async" src="' + escapeHtml(imageUrl) + '" alt="' + escapeHtml(project.alt_text || project.title) + '">' +
      '<span class="project-number">' + String(index + 1).padStart(2, '0') + ' · ' + marker + '</span>' +
      '<span class="project-view-label">VIEW CASE STUDY ↗</span></div>' +
      '<div class="project-meta"><div><h3>' + escapeHtml(project.title) + '</h3>' +
      '<p>' + escapeHtml(project.category) + '</p>' +
      (project.project_scope ? '<span class="project-deliverable">' + escapeHtml(project.project_scope) + '</span>' : '') +
      '</div><span class="project-arrow">↗</span></div>' +
      (summary ? '<p class="project-description">' + escapeHtml(summary) + '</p>' : '') +
      '</button></article>';
  }).join('');
}

const caseView = $('projectDetail');
const caseContent = $('caseContent');
const imageLightbox = $('imageLightbox');
let activeGallery = [];
let activeGalleryIndex = 0;
let lastProject = null;
let lastProjectScrollY = 0;

function buildCaseStudy(project) {
  const gallery = Array.isArray(project.project_gallery) && project.project_gallery.length
    ? project.project_gallery.filter(item => item && item.src)
    : [{src: project.image_url, alt: project.alt_text || project.title, label: 'Project overview'}];
  const primary = gallery[0] || {src: project.image_url, alt: project.title, label: 'Project overview'};
  const secondary = gallery.slice(1);
  const deliverables = Array.isArray(project.project_deliverables) ? project.project_deliverables : [];
  const palette = Array.isArray(project.project_palette) ? project.project_palette : [];
  const summary = String(project.description || '').replace(/^Studio concept\s+—\s*/i, '');
  const title = escapeHtml(project.title || 'Selected project');
  const scopeText = String(project.project_scope || project.category || 'Creative design');
  const scopeItems = scopeText.split(/[·,/]+/).map(x => x.trim()).filter(Boolean);
  const scope = escapeHtml(scopeText);
  const message = encodeURIComponent('Hi NiXh Agency, I saw the ' + project.title + ' project and would like to discuss a similar design for my business.');
  const serviceMarkup = scopeItems.map(item => '<li><span>✳</span>' + escapeHtml(item) + '</li>').join('');
  const deliverableMarkup = deliverables.map(item => '<li><i>✓</i>' + escapeHtml(item) + '</li>').join('');
  const paletteMarkup = palette.map(color =>
    '<span class="case-swatch"><i style="--swatch:' + escapeHtml(color) + '"></i><small>' + escapeHtml(color) + '</small></span>'
  ).join('');
  const galleryMarkup = secondary.map((item, index) =>
    '<button type="button" class="case-gallery-item" data-gallery-index="' + (index + 1) + '" aria-label="View ' + escapeHtml(item.label || ('Project image ' + (index + 2))) + '">' +
    '<img src="' + escapeHtml(item.src) + '" alt="' + escapeHtml(item.alt || project.title) + '" loading="lazy">' +
    '<span class="case-image-label"><small>0' + (index + 2) + '</small>' + escapeHtml(item.label || 'Project application') + '<b>↗</b></span></button>'
  ).join('');
  return '<section class="case-hero">' +
    '<div class="case-hero-visual">' +
      '<img class="case-hero-background" src="' + escapeHtml(primary.src) + '" alt="' + escapeHtml(primary.alt || project.title) + '">' +
      '<div class="case-hero-shade"></div>' +
      '<div class="case-hero-copy">' +
        '<button type="button" class="case-inline-back" id="caseHeroBack">← &nbsp; Back to Projects</button>' +
        '<div class="case-eyebrow"><span>' + escapeHtml(project.category || 'Selected work') + '</span><i></i><span>' + escapeHtml(project.project_year || '2026') + '</span><i></i><span>STUDIO CONCEPT</span></div>' +
        '<h1>' + title + '<em>®</em></h1>' +
        '<p class="case-scope-line">' + scope + '</p>' +
        '<p class="case-lead">' + escapeHtml(summary) + '</p>' +
        '<div class="case-hero-actions"><a class="case-cta" href="https://wa.me/918957637165?text=' + message + '" target="_blank" rel="noopener">Discuss a similar project <b>↗</b></a>' +
        '<button type="button" class="case-secondary-cta" data-gallery-index="0">View visual ↗</button></div>' +
      '</div><span class="case-hero-index">01 / PROJECT OVERVIEW</span>' +
    '</div>' +
    '<aside class="case-overview-panel">' +
      '<section><h2>Project Overview</h2><p>' + escapeHtml(summary) + '</p></section>' +
      '<section><h3>Services</h3><ul class="case-service-list">' + serviceMarkup + '</ul></section>' +
      '<section><h3>Deliverables</h3><ul class="case-deliverable-list">' + deliverableMarkup + '</ul></section>' +
      (palette.length ? '<section><h3>Color Palette</h3><div class="case-dark-palette">' + palette.map(color => '<i title="' + escapeHtml(color) + '" style="--swatch:' + escapeHtml(color) + '"></i>').join('') + '</div></section>' : '') +
      '<section class="case-overview-meta"><span>PROJECT TYPE</span><b>' + escapeHtml(project.category || 'Creative design') + '</b><span>YEAR</span><b>' + escapeHtml(project.project_year || '2026') + '</b></section>' +
    '</aside></section>' +
    '<section class="case-gallery-section"><div class="case-section-heading"><div><span>01 / THE VISUAL SYSTEM</span><h2>Made to work<br><em>in the real world.</em></h2></div><p>Explore the supporting brand applications and visual details developed for this concept.</p></div>' +
    '<div class="case-gallery-grid">' + galleryMarkup + '</div></section>' +
    '<section class="case-story"><div class="case-story-heading"><span>02 / THE THINKING</span><h2>Good design<br><em>starts with a reason.</em></h2></div>' +
    '<div class="case-story-content"><article><small>THE CHALLENGE</small><p>' + escapeHtml(project.project_challenge || 'Create a clear and distinctive visual direction that helps the brand communicate with confidence.') + '</p></article>' +
    '<article><small>THE CREATIVE APPROACH</small><p>' + escapeHtml(project.project_approach || 'A considered visual system brings together typography, colour, layout and practical applications.') + '</p></article></div></section>' +
    '<section class="case-delivery"><div><span>03 / THE DESIGN SYSTEM</span><h2>Details that<br><em>work together.</em></h2><p>The visual direction is designed to stay consistent across the main brand touchpoints, with a clear hierarchy and a considered use of colour, type and imagery.</p>' +
    '<div class="case-palette">' + paletteMarkup + '</div></div><aside><small>PROJECT SCOPE</small><h3>Designed for practical use</h3><div class="case-chips">' + scopeItems.map(item => '<span class="case-chip">' + escapeHtml(item) + '</span>').join('') + '</div><div class="case-note">An independent NiXh Agency studio concept created to demonstrate creative direction and execution. It is not presented as commissioned client work.</div></aside></section>' +
    '<section class="case-bottom-cta"><span>HAVE A PROJECT WITH A SIMILAR GOAL?</span><h2>Let’s make your<br><em>next idea visible.</em></h2><a href="https://wa.me/918957637165?text=' + message + '" target="_blank" rel="noopener">Talk about your project ↗</a></section>';
}
function openProject(project, updateHistory = true) {
  if (!project || !caseView) return;
  if (!caseView.classList.contains('is-open')) lastProjectScrollY = window.scrollY;
  lastProject = project;
  caseContent.innerHTML = buildCaseStudy(project);
  activeGallery = (Array.isArray(project.project_gallery) && project.project_gallery.length)
    ? project.project_gallery.filter(item => item && item.src)
    : [{src: project.image_url, alt: project.alt_text || project.title, label: 'Project overview'}];
  caseView.classList.add('is-open');
  caseView.setAttribute('aria-hidden', 'false');
  document.body.classList.add('case-open');
  if (updateHistory) {
    history.pushState({projectSlug: projectSlug(project)}, '', '#project/' + projectSlug(project));
  }
  caseView.scrollTop = 0;
  caseContent.querySelectorAll('[data-gallery-index]').forEach(button => {
    button.addEventListener('click', () => openLightbox(Number(button.dataset.galleryIndex)));
  });
  $('caseHeroBack')?.addEventListener('click', closeProjectView);
}

function hideProjectView() {
  if (!caseView) return;
  caseView.classList.remove('is-open');
  caseView.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('case-open');
  closeLightbox();
  window.scrollTo({top: lastProjectScrollY, behavior: 'auto'});
}

function closeProjectView() {
  if (location.hash.startsWith('#project/') && history.state?.projectSlug) history.back();
  else {
    if (location.hash.startsWith('#project/')) history.replaceState(null, '', location.pathname + location.search + '#work');
    hideProjectView();
  }
}

function syncProjectRoute() {
  const match = location.hash.match(/^#project\/([^/?#]+)/);
  if (!match) {
    if (caseView?.classList.contains('is-open')) hideProjectView();
    return;
  }
  const slug = decodeURIComponent(match[1]);
  const project = projects.find(item => projectSlug(item) === slug || item.id === slug);
  if (project && (!caseView.classList.contains('is-open') || projectSlug(lastProject || {}) !== slug)) {
    openProject(project, false);
  }
}

function openLightbox(index) {
  if (!activeGallery.length) return;
  activeGalleryIndex = (index + activeGallery.length) % activeGallery.length;
  const item = activeGallery[activeGalleryIndex];
  $('lightboxImage').src = item.src;
  $('lightboxImage').alt = item.alt || 'Project image';
  $('lightboxCaption').textContent = (item.label || 'Project image') + ' · ' + (activeGalleryIndex + 1) + ' / ' + activeGallery.length;
  imageLightbox.classList.add('is-open');
  imageLightbox.setAttribute('aria-hidden', 'false');
}

function closeLightbox() {
  if (!imageLightbox) return;
  imageLightbox.classList.remove('is-open');
  imageLightbox.setAttribute('aria-hidden', 'true');
}

function stepLightbox(direction) {
  if (imageLightbox.classList.contains('is-open')) openLightbox(activeGalleryIndex + direction);
}

$('projectGrid').addEventListener('click', event => {
  const button = event.target.closest('[data-open-project]');
  if (!button) return;
  const project = projects.find(item => item.id === button.dataset.openProject);
  if (project) openProject(project, true);
});

$('caseBack').addEventListener('click', closeProjectView);
$('imageLightbox').addEventListener('click', event => {
  if (event.target === imageLightbox) closeLightbox();
});
$('lightboxClose').addEventListener('click', closeLightbox);
$('lightboxPrev').addEventListener('click', () => stepLightbox(-1));
$('lightboxNext').addEventListener('click', () => stepLightbox(1));
window.addEventListener('popstate', syncProjectRoute);
window.addEventListener('hashchange', syncProjectRoute);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (imageLightbox.classList.contains('is-open')) closeLightbox();
    else if (caseView.classList.contains('is-open')) closeProjectView();
  }
});

$('filters').addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll('.filter').forEach(item => {
    item.classList.toggle('active', item === button);
  });
  renderProjects();
});

$('menuToggle').addEventListener('click', () => {
  const nav = document.querySelector('.main-nav');
  const isOpen = nav.classList.toggle('show');
  $('menuToggle').setAttribute('aria-expanded', String(isOpen));
  $('menuToggle').classList.toggle('is-active', isOpen);
});
document.querySelectorAll('.main-nav a').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelector('.main-nav').classList.remove('show');
    $('menuToggle').setAttribute('aria-expanded', 'false');
    $('menuToggle').classList.remove('is-active');
  });
});

$('adminOpen').addEventListener('click', () => {
  $('adminModal').classList.add('open');
  $('adminModal').setAttribute('aria-hidden', 'false');
});
$('adminClose').addEventListener('click', closeAdmin);
$('adminModal').addEventListener('click', event => {
  if (event.target === $('adminModal')) closeAdmin();
});
function closeAdmin() {
  $('adminModal').classList.remove('open');
  $('adminModal').setAttribute('aria-hidden', 'true');
}

function showLogin() {
  $('loginForm').hidden = false;
  $('adminPanel').hidden = true;
  $('adminTitle').textContent = 'Agency login';
  $('adminHint').textContent = 'Sign in to manage your portfolio.';
}

async function verifyAdmin() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    session = null;
    showLogin();
    return;
  }

  const { data, error } = await supabase
    .from('nixh_portfolio_admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !data) {
    await supabase.auth.signOut();
    $('modalMessage').textContent = 'This account is not authorised for agency access.';
    showLogin();
    return;
  }

  session = user;
  $('loginForm').hidden = true;
  $('adminPanel').hidden = false;
  $('adminEmail').textContent = user.email || 'Agency admin';
  $('adminTitle').textContent = 'Your agency';
  $('adminHint').textContent = 'Upload a finished design and publish it to your portfolio.';
  renderAdminProjects();
}

$('loginForm').addEventListener('submit', async event => {
  event.preventDefault();
  $('modalMessage').textContent = 'Signing in…';
  const { error } = await supabase.auth.signInWithPassword({
    email: $('email').value.trim(),
    password: $('password').value
  });
  if (error) {
    $('modalMessage').textContent = error.message;
    return;
  }
  $('modalMessage').textContent = '';
  await verifyAdmin();
});

$('logoutBtn').addEventListener('click', async () => {
  await supabase.auth.signOut();
  session = null;
  showLogin();
  $('modalMessage').textContent = 'Signed out.';
});

function renderAdminProjects() {
  $('adminProjectList').innerHTML = projects.length
    ? projects.map(project =>
      '<div class="admin-row"><img src="' + escapeHtml(project.image_url) + '" alt="">' +
      '<div>' + escapeHtml(project.title) + '<small>' + escapeHtml(project.category) + '</small></div>' +
      '<button type="button" data-delete="' + escapeHtml(project.id) + '">Delete</button></div>'
    ).join('')
    : '<p class="project-description">No designs uploaded yet. Your concept previews remain visible until you publish your own work.</p>';

  document.querySelectorAll('[data-delete]').forEach(button => {
    button.addEventListener('click', () => deleteProject(button.dataset.delete));
  });
}

let uploadPreviewUrl = null;
$('imageFile').addEventListener('change', () => {
  const file = $('imageFile').files[0];
  const preview = $('uploadPreview');
  if (uploadPreviewUrl) URL.revokeObjectURL(uploadPreviewUrl);
  uploadPreviewUrl = null;
  if (!file) {
    preview.hidden = true;
    return;
  }
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  if (!allowedTypes.includes(file.type)) {
    $('adminMessage').textContent = 'Please choose a JPG, PNG, WEBP or AVIF image.';
    $('imageFile').value = '';
    preview.hidden = true;
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    $('adminMessage').textContent = 'Image must be 10 MB or smaller.';
    $('imageFile').value = '';
    preview.hidden = true;
    return;
  }
  uploadPreviewUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    $('uploadPreviewImage').src = uploadPreviewUrl;
    $('uploadPreviewName').textContent = file.name;
    $('uploadPreviewDetails').textContent =
      image.naturalWidth + ' × ' + image.naturalHeight + ' px · ' + (file.size / 1024 / 1024).toFixed(2) + ' MB';
    preview.hidden = false;
  };
  image.onerror = () => {
    $('adminMessage').textContent = 'This image could not be read. Choose another file.';
    $('imageFile').value = '';
    preview.hidden = true;
  };
  image.src = uploadPreviewUrl;
  $('adminMessage').textContent = '';
});

$('uploadForm').addEventListener('submit', async event => {
  event.preventDefault();
  if (!session) return;

  $('adminMessage').textContent = 'Uploading image…';
  const file = $('imageFile').files[0];
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) {
    $('adminMessage').textContent = 'Image must be 10 MB or smaller.';
    return;
  }

  const extension = file.name.split('.').pop().toLowerCase();
  const path = Date.now() + '-' + crypto.randomUUID() + '.' + extension;
  const { error: uploadError } = await supabase.storage
    .from('nixh-portfolio')
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    $('adminMessage').textContent = uploadError.message;
    return;
  }

  const { data: { publicUrl } } = supabase.storage.from('nixh-portfolio').getPublicUrl(path);
  const title = $('title').value.trim();
  const { error } = await supabase.from('nixh_portfolio_projects').insert({
    title,
    category: $('category').value,
    description: $('description').value.trim(),
    image_path: path,
    image_url: publicUrl,
    alt_text: title,
    is_featured: $('featured').checked
  });

  if (error) {
    await supabase.storage.from('nixh-portfolio').remove([path]);
    $('adminMessage').textContent = error.message;
    return;
  }

  $('uploadForm').reset();
  $('adminMessage').textContent = 'Published successfully.';
  await loadProjects();
syncProjectRoute();
  renderAdminProjects();
});

async function deleteProject(id) {
  if (!window.confirm('Delete this design from the portfolio?')) return;
  const project = projects.find(item => item.id === id);
  if (!project) return;

  const { error } = await supabase.from('nixh_portfolio_projects').delete().eq('id', id);
  if (error) {
    $('adminMessage').textContent = error.message;
    return;
  }

  // GitHub-hosted concept artwork lives in the repository, not Supabase Storage.
  if (project.image_path && !project.image_path.startsWith('assets/')) {
    await supabase.storage.from('nixh-portfolio').remove([project.image_path]);
  }
  await loadProjects();
  renderAdminProjects();
  $('adminMessage').textContent = 'Design deleted.';
}

supabase.auth.onAuthStateChange((_event, authSession) => {
  if (authSession) {
    setTimeout(verifyAdmin, 0);
  } else {
    session = null;
    showLogin();
  }
});

loadProjects();
