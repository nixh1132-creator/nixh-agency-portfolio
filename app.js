import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.0';

const SUPABASE_URL = 'https://bfcceiptieklucijmkfd.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_7vlLrxqvToCgPBuUsrxN7w_w2ioIgJe';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const $ = id => document.getElementById(id);

let projects = [];
let activeCategory = 'All';
let session = null;

/* Honest, self-initiated samples are shown until real portfolio uploads are added. */
const conceptProjects = [
  {
    title: 'Glow Theory',
    category: 'Branding',
    variant: 'art-glow',
    description: 'A warm, modern skincare brand direction.',
    visual: '<div class="concept-topline"><span>GLOW THEORY</span><span>01 / BRAND</span></div><div class="glow-pill"><i>GLOW</i></div><div><div class="concept-sub">SKINCARE, SIMPLIFIED</div><div class="concept-title">GLOW<br>BEYOND.</div></div><div class="concept-foot"><span>VISUAL IDENTITY</span><span>STUDIO CONCEPT</span></div>'
  },
  {
    title: 'Daybreak Coffee',
    category: 'Food & café',
    variant: 'art-daybreak',
    description: 'A bright café campaign concept with a confident typographic style.',
    visual: '<div class="concept-topline"><span>DAYBREAK / COFFEE CLUB</span><span>02</span></div><div class="sun-disc"></div><div><div class="concept-sub">YOUR DAILY LITTLE RESET</div><div class="concept-title">GOOD<br><span>MORNING.</span></div></div><div class="concept-foot"><span>CAFÉ CAMPAIGN</span><span>STUDIO CONCEPT</span></div>'
  },
  {
    title: 'FORM Objects',
    category: 'Product & ads',
    variant: 'art-form',
    description: 'A minimal product launch visual for a design-led homeware label.',
    visual: '<div class="concept-topline"><span>FORM / OBJECTS</span><span>03</span></div><div class="form-blob"></div><div><div class="concept-sub">EVERYDAY, RECONSIDERED</div><div class="concept-title">FORM<br>FOLLOWS<br>FEELING.</div></div><div class="concept-foot"><span>PRODUCT CAMPAIGN</span><span>STUDIO CONCEPT</span></div>'
  },
  {
    title: 'The Market Edit',
    category: 'Social media',
    variant: 'art-market',
    description: 'A scroll-stopping static social campaign concept for a lifestyle brand.',
    visual: '<div class="concept-topline"><span>THE MARKET EDIT</span><span>04 / SOCIAL</span></div><div class="market-circle"></div><div><div class="concept-sub">A FRESH POINT OF VIEW</div><div class="concept-title">THE<br>NEW<br>EDIT.</div></div><div class="concept-foot"><span>SOCIAL CAMPAIGN</span><span>STUDIO CONCEPT</span></div>'
  },
  {
    title: 'Atelier North',
    category: 'Business design',
    variant: 'art-atelier',
    description: 'A considered editorial identity for an independent creative business.',
    visual: '<div class="concept-topline"><span>ATELIER NORTH</span><span>05</span></div><div class="atelier-line"></div><div><div class="concept-sub">MADE WITH INTENTION</div><div class="concept-title">LESS,<br>BETTER.</div></div><div class="concept-foot"><span>BRAND COLLATERAL</span><span>STUDIO CONCEPT</span></div>'
  },
  {
    title: 'Nova Studio',
    category: 'Web concepts',
    variant: 'art-nova',
    description: 'A bold digital landing-page direction for a modern creative label.',
    visual: '<div class="concept-topline"><span>NOVA / DIGITAL</span><span>06</span></div><div class="nova-star"></div><div><div class="concept-sub">A DIFFERENT KIND OF CREATIVE</div><div class="concept-title">MAKE<br>ROOM.</div></div><div class="concept-foot"><span>WEB DIRECTION</span><span>STUDIO CONCEPT</span></div>'
  }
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

  projects = data || [];
  renderProjects();
  if (session) renderAdminProjects();
}

function renderProjects() {
  const usingConcepts = projects.length === 0;
  const source = usingConcepts ? conceptProjects : projects;
  const list = activeCategory === 'All'
    ? source
    : source.filter(project => project.category === activeCategory);

  $('allCount').textContent = String(source.length).padStart(2, '0');
  $('workCount').textContent = usingConcepts
    ? '06 SELF-INITIATED CONCEPTS'
    : String(projects.length).padStart(2, '0') + ' PUBLISHED PROJECTS';
  if ($('projectNote')) {
    $('projectNote').textContent = usingConcepts
      ? 'Every preview below is a self-initiated studio concept, not commissioned client work.'
      : 'Selected studio work · Concept projects are labelled where applicable.';
  }

  if (!list.length) {
    $('projectGrid').innerHTML = '<div class="empty-state">No projects in this category yet.</div>';
    return;
  }

  $('projectGrid').innerHTML = list.map((project, index) => {
    const visual = usingConcepts
      ? '<div class="concept-art ' + project.variant + '">' + project.visual + '</div>'
      : '<img loading="lazy" src="' + escapeHtml(project.image_url) + '" alt="' + escapeHtml(project.alt_text || project.title) + '">';
    const marker = usingConcepts ? 'STUDIO CONCEPT' : (project.is_featured ? 'FEATURED PROJECT' : 'SELECTED WORK');
    return '<article class="project-card">' +
      '<div class="project-image">' + visual +
      '<span class="project-number">' + String(index + 1).padStart(2, '0') + ' · ' + marker + '</span></div>' +
      '<div class="project-meta"><div><h3>' + escapeHtml(project.title) + '</h3>' +
      '<p>' + escapeHtml(project.category) + '</p></div><span class="project-arrow">↗</span></div>' +
      (project.description ? '<p class="project-description">' + escapeHtml(project.description) + '</p>' : '') +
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
  $('adminTitle').textContent = 'Studio login';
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
    $('modalMessage').textContent = 'This account is not authorised for studio access.';
    showLogin();
    return;
  }

  session = user;
  $('loginForm').hidden = true;
  $('adminPanel').hidden = false;
  $('adminEmail').textContent = user.email || 'Studio admin';
  $('adminTitle').textContent = 'Your studio';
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

  if (project.image_path) {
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
