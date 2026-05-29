// ===== Helpers DOM =====
const $ = (sel) => document.querySelector(sel);
const byId = (id) => document.getElementById(id);

// ===== Elements =====
const modeButton = $('.mode');
const description = $('.student-description');
const form = byId('signup-form');

// ===== Configuration des champs par rôle =====
const CONFIG = {
  student: {
    role: 'student',
    bodyClass: 'student-mode',
    buttonText: 'Mode étudiant',
    background: 'url("background_1.jpeg")',
    descriptionVisible: true,
    fields: {
      nom: 'nom',
      postNom: 'post-nom',
      matricule: 'matricule',
      password: 'password',
      promotion: 'promotion-academique',
      cours: 'cours'
    },
    required: ['nom', 'postNom', 'matricule', 'password']
  },
  professor: {
    role: 'professor',
    bodyClass: 'student-mode',
    buttonText: 'Mode professeur',
    background: 'url("image.jpeg")',
    descriptionVisible: false,
    fields: {
      username: 'username',
      email: 'email',
      password: 'password',
      promotion: 'promotion-academique',
      cours: 'cours'
    },
    required: ['username', 'email', 'password']
  }
};

function isStudentMode() {
  return document.body.classList.contains(CONFIG.student.bodyClass);
}

function currentConfig() {
  return isStudentMode() ? CONFIG.student : CONFIG.professor;
}

function setFieldState(fieldIds, enabled) {
  fieldIds.forEach((id) => {
    const el = byId(id);
    if (!el) return;
    el.disabled = !enabled;
  });
}

function setRequired(fieldIds, required) {
  fieldIds.forEach((id) => {
    const el = byId(id);
    if (!el) return;
    el.required = required;
  });
}

function updateUI() {
  const student = isStudentMode();
  const cfg = student ? CONFIG.student : CONFIG.professor;
  const profIds = Object.values(CONFIG.professor.fields);
  const studIds = Object.values(CONFIG.student.fields);
  setFieldState(profIds, !student);
  setRequired(profIds, !student);
  setFieldState(studIds, student);
  setRequired(studIds, student);
  if (modeButton) modeButton.textContent = cfg.buttonText;
  document.body.style.backgroundImage = cfg.background;
  if (description) {
    description.style.display = cfg.descriptionVisible ? 'block' : 'none';
  }
}

function readFormData(cfg) {
  const data = {};
  for (const [key, id] of Object.entries(cfg.fields)) {
    const el = byId(id);
    data[key] = el ? el.value.trim() : '';
  }
  return data;
}

function validateRequired(cfg, data) {
  const missing = cfg.required.filter((k) => !data[k]);
  if (missing.length) {
    alert('Veuillez remplir tous les champs requis.');
    return false;
  }
  return true;
}

async function registerUser(data) {
  const resp = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  const json = await resp.json().catch(() => ({}));
  if (resp.status === 201) {
    return json;
  }
  throw new Error(json.error || 'Erreur lors de l\'inscription');
}

if (form) form.setAttribute('novalidate', '');
updateUI();

if (modeButton) {
  modeButton.addEventListener('click', () => {
    document.body.classList.toggle(CONFIG.student.bodyClass);
    updateUI();
  });
}

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cfg = currentConfig();
    const data = readFormData(cfg);
    if (!validateRequired(cfg, data)) return;

    try {
      const json = await registerUser({ ...data, role: cfg.role });
      const user = json.user;
      sessionStorage.setItem('auth', JSON.stringify({ token: json.token, user }));
      sessionStorage.setItem('utilisateurConnecte', JSON.stringify(user));
      window.location.href = (cfg.role === 'student') ? 'code_qr.html' : 'page_principale.html';
    } catch (err) {
      alert(err.message || 'Erreur lors de l\'inscription');
    }
  });
}

function pass() {
  const passwordInput = byId('password');
  const toggleIcon = $('.toggle-password i');
  if (!passwordInput || !toggleIcon) return;
  const show = passwordInput.type === 'password';
  passwordInput.type = show ? 'text' : 'password';
  toggleIcon.classList.toggle('fa-eye', show);
  toggleIcon.classList.toggle('fa-eye-slash', !show);
}
