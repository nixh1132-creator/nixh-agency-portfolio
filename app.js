import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.0';

const SUPABASE_URL = 'https://gkjuzaxduwqcfhrstyoz.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_Vgzk3Z-IVMeqEseO8kpN4A_fkb8eB8Q';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const $ = id => document.getElementById(id);

const APP_VERSION = '1.0.2';
const APP_BUILD_DATE = '2026-12-17';
const APP_BUILD_ID = 'NIXH-AGENCY-1.0.2-20261217-002';
document.documentElement.dataset.appVersion = APP_VERSION;
document.documentElement.dataset.appBuildDate = APP_BUILD_DATE;
document.documentElement.dataset.appBuildId = APP_BUILD_ID;

let projects = [];
let activeCategory = 'All';
let session = null;

/* Fictional, self-initiated portfolio studies. These are clearly labelled as studio concepts. */
const conceptProjects = [
  {title:'Glow Theory',category:'Branding',deliverable:'Brand identity · Packaging',variant:'art-glow',description:'A warm, modern skincare brand direction with a calm editorial look.',visual:'<div class="concept-topline"><span>GLOW THEORY</span><span>01 / BRAND</span></div><div class="glow-pill"><i>GLOW</i></div><div><div class="concept-sub">SKINCARE, SIMPLIFIED</div><div class="concept-title">GLOW<br>BEYOND.</div></div><div class="concept-foot"><span>VISUAL IDENTITY</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Daybreak Coffee',category:'Food & café',deliverable:'Café campaign · Menu',variant:'art-daybreak',description:'A bright café campaign concept with a confident typographic style.',visual:'<div class="concept-topline"><span>DAYBREAK / COFFEE CLUB</span><span>02</span></div><div class="sun-disc"></div><div><div class="concept-sub">YOUR DAILY LITTLE RESET</div><div class="concept-title">GOOD<br><span>MORNING.</span></div></div><div class="concept-foot"><span>CAFÉ CAMPAIGN</span><span>STUDIO CONCEPT</span></div>'},
  {title:'FORM Objects',category:'Product & ads',deliverable:'Product launch · Ad creative',variant:'art-form',description:'A minimal product launch visual for a design-led homeware label.',visual:'<div class="concept-topline"><span>FORM / OBJECTS</span><span>03</span></div><div class="form-blob"></div><div><div class="concept-sub">EVERYDAY, RECONSIDERED</div><div class="concept-title">FORM<br>FOLLOWS<br>FEELING.</div></div><div class="concept-foot"><span>PRODUCT CAMPAIGN</span><span>STUDIO CONCEPT</span></div>'},
  {title:'The Market Edit',category:'Social media',deliverable:'Social campaign · Carousel',variant:'art-market',description:'A static social campaign concept for a contemporary lifestyle label.',visual:'<div class="concept-topline"><span>THE MARKET EDIT</span><span>04 / SOCIAL</span></div><div class="market-circle"></div><div><div class="concept-sub">A FRESH POINT OF VIEW</div><div class="concept-title">THE<br>NEW<br>EDIT.</div></div><div class="concept-foot"><span>SOCIAL CAMPAIGN</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Atelier North',category:'Business design',deliverable:'Stationery · Editorial design',variant:'art-atelier',description:'A considered editorial identity for an independent creative business.',visual:'<div class="concept-topline"><span>ATELIER NORTH</span><span>05</span></div><div class="atelier-line"></div><div><div class="concept-sub">MADE WITH INTENTION</div><div class="concept-title">LESS,<br>BETTER.</div></div><div class="concept-foot"><span>BRAND COLLATERAL</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Nova Studio',category:'Web concepts',deliverable:'Landing page · Digital direction',variant:'art-nova',description:'A bold digital landing-page direction for a modern creative label.',visual:'<div class="concept-topline"><span>NOVA / DIGITAL</span><span>06</span></div><div class="nova-star"></div><div><div class="concept-sub">A DIFFERENT KIND OF CREATIVE</div><div class="concept-title">MAKE<br>ROOM.</div></div><div class="concept-foot"><span>WEB DIRECTION</span><span>STUDIO CONCEPT</span></div>'},
  {title:'NOOR Botanics',category:'Branding',deliverable:'Identity system · Labels',variant:'art-noor',description:'A botanical identity and label direction built around natural textures.',visual:'<div class="concept-topline"><span>NOOR BOTANICS</span><span>07 / IDENTITY</span></div><div class="noor-leaf"></div><div><div class="concept-sub">ROOTED IN RITUAL</div><div class="concept-title">NATURE<br>IN FORM.</div></div><div class="concept-foot"><span>BRAND SYSTEM</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Rivet Athletics',category:'Branding',deliverable:'Brand mark · Sports identity',variant:'art-rivet',description:'A bold performance brand identity with a high-energy visual system.',visual:'<div class="concept-topline"><span>RIVET / ATHLETICS</span><span>08</span></div><div class="rivet-rings"></div><div><div class="concept-sub">BUILT TO MOVE</div><div class="concept-title">NO<br>OFF<br>SWITCH.</div></div><div class="concept-foot"><span>IDENTITY STUDY</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Crumb & Co.',category:'Food & café',deliverable:'Bakery identity · Packaging',variant:'art-crumb',description:'A friendly bakery brand with warm packaging and menu applications.',visual:'<div class="concept-topline"><span>CRUMB & CO.</span><span>09 / BAKERY</span></div><div class="crumb-shape"></div><div><div class="concept-sub">FRESH FROM THE OVEN</div><div class="concept-title">A LITTLE<br>JOY DAILY.</div></div><div class="concept-foot"><span>PACKAGING DESIGN</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Saffron Table',category:'Food & café',deliverable:'Restaurant menu · Launch post',variant:'art-saffron',description:'A refined dining identity direction with a menu-led visual language.',visual:'<div class="concept-topline"><span>SAFFRON TABLE</span><span>10 / DINING</span></div><div class="saffron-sun"></div><div><div class="concept-sub">GATHER AROUND GOOD FOOD</div><div class="concept-title">THE<br>SHARED<br>TABLE.</div></div><div class="concept-foot"><span>MENU & CAMPAIGN</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Pulse Fitness',category:'Social media',deliverable:'Social posts · Story set',variant:'art-pulse',description:'A high-impact social campaign system for a neighbourhood fitness studio.',visual:'<div class="concept-topline"><span>PULSE / FITNESS CLUB</span><span>11 / SOCIAL</span></div><div class="pulse-wave"></div><div><div class="concept-sub">SHOW UP FOR YOURSELF</div><div class="concept-title">FIND<br>YOUR<br>PACE.</div></div><div class="concept-foot"><span>SOCIAL CAMPAIGN</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Sunday Market',category:'Social media',deliverable:'Campaign key visual · Carousel',variant:'art-sunday',description:'A playful weekend market campaign with a colourful editorial system.',visual:'<div class="concept-topline"><span>SUNDAY MARKET</span><span>12 / CAMPAIGN</span></div><div class="sunday-orbs"></div><div><div class="concept-sub">GOOD FINDS, GOOD TIMES</div><div class="concept-title">MEET ME<br>OUTSIDE.</div></div><div class="concept-foot"><span>CAMPAIGN DESIGN</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Solace SPF',category:'Product & ads',deliverable:'Product ad · Launch creative',variant:'art-solace',description:'A clean sun-care product advertisement and launch visual direction.',visual:'<div class="concept-topline"><span>SOLACE / DAILY SPF</span><span>13 / PRODUCT</span></div><div class="solace-bottle"><i>SPF 50</i></div><div><div class="concept-sub">SUN, MEET YOUR MATCH</div><div class="concept-title">STAY IN<br>THE LIGHT.</div></div><div class="concept-foot"><span>PRODUCT ADVERTISING</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Kairo Audio',category:'Product & ads',deliverable:'Tech product visual · Ad',variant:'art-kairo',description:'A premium product-ad concept for a modern audio and accessories brand.',visual:'<div class="concept-topline"><span>KAIRO / AUDIO</span><span>14 / TECH</span></div><div class="kairo-headphones"></div><div><div class="concept-sub">FIND YOUR FREQUENCY</div><div class="concept-title">SOUND<br>IN FORM.</div></div><div class="concept-foot"><span>PRODUCT CAMPAIGN</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Morrow Fragrance',category:'Product & ads',deliverable:'Packaging · Product poster',variant:'art-morrow',description:'An understated fragrance campaign exploring shape, tone and packaging.',visual:'<div class="concept-topline"><span>MORROW / PARFUM</span><span>15 / OBJECT</span></div><div class="morrow-bottle"><i>MORROW</i></div><div><div class="concept-sub">A SCENT TO REMEMBER</div><div class="concept-title">AFTER<br>HOURS.</div></div><div class="concept-foot"><span>PACKAGING STUDY</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Loom & Line',category:'Business design',deliverable:'Lookbook · Business stationery',variant:'art-loom',description:'A tactile textile-business collateral direction with editorial typography.',visual:'<div class="concept-topline"><span>LOOM & LINE</span><span>16 / COLLATERAL</span></div><div class="loom-weave"></div><div><div class="concept-sub">TEXTURE TELLS A STORY</div><div class="concept-title">MADE<br>TO LAST.</div></div><div class="concept-foot"><span>LOOKBOOK DESIGN</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Petal House',category:'Business design',deliverable:'Florist identity · Price card',variant:'art-petal',description:'A gentle boutique florist identity with cards and packaging applications.',visual:'<div class="concept-topline"><span>PETAL HOUSE</span><span>17 / RETAIL</span></div><div class="petal-flower"></div><div><div class="concept-sub">FLOWERS FOR EVERY DAY</div><div class="concept-title">LET IT<br>BLOOM.</div></div><div class="concept-foot"><span>RETAIL COLLATERAL</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Field Notes Co.',category:'Business design',deliverable:'Brochure · Editorial system',variant:'art-field',description:'A practical stationery and brochure concept with a structured grid system.',visual:'<div class="concept-topline"><span>FIELD NOTES CO.</span><span>18 / PRINT</span></div><div class="field-paper"><span>FN.</span></div><div><div class="concept-sub">THOUGHTS, WELL KEPT</div><div class="concept-title">MAKE<br>NOTE.</div></div><div class="concept-foot"><span>PRINT COLLATERAL</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Orbit Pay',category:'Web concepts',deliverable:'Fintech landing page · UI direction',variant:'art-orbit',description:'A clear, modern landing-page direction for a fictional payments app.',visual:'<div class="concept-topline"><span>ORBIT / PAY</span><span>19 / DIGITAL</span></div><div class="orbit-device"><i>₹ 12,450</i><small>YOUR MONEY, IN MOTION</small></div><div><div class="concept-sub">PAYMENTS, SIMPLIFIED</div><div class="concept-title">MOVE<br>SMARTER.</div></div><div class="concept-foot"><span>DIGITAL PRODUCT</span><span>STUDIO CONCEPT</span></div>'},
  {title:'SkillSpring',category:'Web concepts',deliverable:'Education website · Landing page',variant:'art-skill',description:'An approachable education platform landing page with clear information hierarchy.',visual:'<div class="concept-topline"><span>SKILLSPRING / LEARN</span><span>20 / WEB</span></div><div class="skill-books"></div><div><div class="concept-sub">GROW AT YOUR OWN PACE</div><div class="concept-title">LEARN<br>WHAT’S<br>NEXT.</div></div><div class="concept-foot"><span>WEBSITE CONCEPT</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Maison Form',category:'Web concepts',deliverable:'Interior portfolio · Web direction',variant:'art-maison',description:'A restrained digital portfolio direction for a fictional interiors practice.',visual:'<div class="concept-topline"><span>MAISON FORM</span><span>21 / DIGITAL</span></div><div class="maison-arch"></div><div><div class="concept-sub">SPACES WITH SOUL</div><div class="concept-title">ROOM<br>TO FEEL.</div></div><div class="concept-foot"><span>WEB DIRECTION</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Greenroom Café',category:'Food & café',deliverable:'Menu system · Takeaway packaging',variant:'art-greenroom',description:'A fresh café menu and takeaway packaging direction with botanical cues.',visual:'<div class="concept-topline"><span>GREENROOM CAFÉ</span><span>22 / HOSPITALITY</span></div><div class="greenroom-cup"><i>GR</i></div><div><div class="concept-sub">SIP SLOW. FEEL GOOD.</div><div class="concept-title">YOUR<br>GREEN<br>PAUSE.</div></div><div class="concept-foot"><span>MENU & PACKAGING</span><span>STUDIO CONCEPT</span></div>'},
  {title:'Atlas Cycles',category:'Social media',deliverable:'Launch campaign · Static posts',variant:'art-atlas',description:'A dynamic static campaign concept for an urban cycling label.',visual:'<div class="concept-topline"><span>ATLAS / CYCLES</span><span>23 / SOCIAL</span></div><div class="atlas-wheel"></div><div><div class="concept-sub">TAKE THE LONG WAY HOME</div><div class="concept-title">OWN<br>THE<br>ROUTE.</div></div><div class="concept-foot"><span>CAMPAIGN GRAPHICS</span><span>STUDIO CONCEPT</span></div>'},
  {title:'CloudNine Living',category:'Product & ads',deliverable:'E-commerce product creative · Ad set',variant:'art-cloud',description:'A soft, premium product-promotion direction for a home and lifestyle store.',visual:'<div class="concept-topline"><span>CLOUDNINE / LIVING</span><span>24 / E-COMMERCE</span></div><div class="cloud-object"></div><div><div class="concept-sub">COMFORT, CONSIDERED</div><div class="concept-title">LIVE<br>LIGHT.</div></div><div class="concept-foot"><span>PRODUCT PROMOTION</span><span>STUDIO CONCEPT</span></div>'}
];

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
    if (note) note.textContent = 'Preview concepts are shown while the portfolio connection is unavailable.';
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
}

function renderProjects() {
  const source = projects.length
    ? projects.map(project => ({
        ...project,
        isConcept: String(project.description || '').startsWith('Studio concept —')
      }))
    : conceptProjects.map(project => ({ ...project, isConcept: true }));
  const list = activeCategory === 'All'
    ? source
    : source.filter(project => project.category === activeCategory);

  $('allCount').textContent = String(source.length).padStart(2, '0');
  $('workCount').textContent = projects.length
    ? String(projects.length).padStart(2, '0') + ' STUDIO CONCEPTS'
    : String(conceptProjects.length).padStart(2, '0') + ' PREVIEW CONCEPTS';
  if ($('projectNote')) {
    $('projectNote').textContent = 'All displayed samples are self-initiated fictional studio concepts, not commissioned client work. Real client work will be identified separately.';
  }

  if (!list.length) {
    $('projectGrid').innerHTML = '<div class="empty-state">No projects in this category yet.</div>';
    return;
  }

  $('projectGrid').innerHTML = list.map((project, index) => {
    const visual = project.isConcept && project.visual
      ? '<div class="concept-art ' + project.variant + '">' + project.visual + '</div>'
      : '<img loading="lazy" src="' + escapeHtml(project.image_url) + '" alt="' + escapeHtml(project.alt_text || project.title) + '">';
    const marker = (project.isConcept || String(project.description || '').startsWith('Studio concept —'))
      ? 'STUDIO CONCEPT'
      : (project.is_featured ? 'FEATURED PROJECT' : 'PUBLISHED WORK');
    return '<article class="project-card">' +
      '<div class="project-image">' + visual +
      '<span class="project-number">' + String(index + 1).padStart(2, '0') + ' · ' + marker + '</span></div>' +
      '<div class="project-meta"><div><h3>' + escapeHtml(project.title) + '</h3>' +
      '<p>' + escapeHtml(project.category) + '</p>' +
      (project.deliverable ? '<span class="project-deliverable">' + escapeHtml(project.deliverable) + '</span>' : '') +
      '</div><span class="project-arrow">↗</span></div>' +
      (project.description ? '<p class="project-description">' + escapeHtml(String(project.description).replace(/^Studio concept\\s+—\\s*/i, '')) + '</p>' : '') +
      '</article>';
  }).join('');
}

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
});
document.querySelectorAll('.main-nav a').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelector('.main-nav').classList.remove('show');
    $('menuToggle').setAttribute('aria-expanded', 'false');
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
  if (project.image_path && !project.image_path.startsWith('assets/portfolio/')) {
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
