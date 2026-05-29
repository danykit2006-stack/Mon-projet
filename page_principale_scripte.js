let presences = [];

function getAuth() {
  try {
    return JSON.parse(sessionStorage.getItem('auth')) || null;
  } catch {
    return null;
  }
}

function getAuthHeaders() {
  const auth = getAuth();
  if (!auth?.token) return {};
  return { Authorization: `Bearer ${auth.token}` };
}

async function loadPresences() {
  const headers = getAuthHeaders();
  if (!headers.Authorization) {
    presences = [];
    afficher();
    return;
  }

  try {
    const r = await fetch('/api/presences', { headers });
    if (r.ok) {
      const json = await r.json();
      presences = json.presences || [];
      afficher();
      return;
    }
  } catch (e) {
    console.warn('loadPresences failed', e);
  }

  presences = [];
  afficher();
}

window.onload = function() {
  loadPresences();
}

// Vérifier si l'utilisateur est connecté
function verifierConnexion() {
  const auth = getAuth();
  const utilisateur = auth?.user;

  if (!utilisateur) {
    window.location.href = 'page_de_connexion.html';
    return;
  } else if (utilisateur.role !== 'professor') {
    window.location.href = 'code_qr.html';
    return;
  }
}

// Charger et afficher les informations de l'utilisateur
function afficherInfoUtilisateur() {
  const utilisateur = getAuth()?.user;

  if (utilisateur) {
    document.getElementById('username-display').textContent = utilisateur.username || `${utilisateur.nom || ''} ${utilisateur.postNom || ''}`.trim() || 'Non défini';
    document.getElementById('promotion-display').textContent = utilisateur.promotion || 'Non défini';
    document.getElementById('cours-display').textContent = utilisateur.cours || 'Non défini';
  } else {
    window.location.href = 'page_de_connexion.html';
  }
}

function afficher() {
  const tbody = document.getElementById('liste-tbody');
  tbody.innerHTML = '';

  presences.forEach((p, index) => {
    const tr = document.createElement('tr');
    const tdNom = document.createElement('td');
    tdNom.textContent = p.nom;
    const tdPrenom = document.createElement('td');
    tdPrenom.textContent = p.prenom;
    const tdMatricule = document.createElement('td');
    tdMatricule.textContent = p.matricule;
    const tdDate = document.createElement('td');
    tdDate.textContent = p.date;
    const tdAction = document.createElement('td');
    const btn = document.createElement('button');
    btn.textContent = '? Supprimer';
    btn.onclick = () => supprimer(index);
    tdAction.appendChild(btn);
    tr.appendChild(tdNom);
    tr.appendChild(tdPrenom);
    tr.appendChild(tdMatricule);
    tr.appendChild(tdDate);
    tr.appendChild(tdAction);
    tbody.appendChild(tr);
  });
}

async function ajouter() {
  const nom = document.getElementById('nom').value.trim();
  const prenom = document.getElementById('prenom').value.trim();
  const matricule = document.getElementById('matricule').value.trim();
  const message = document.getElementById('message');

  if (!nom || !prenom || !matricule) {
    message.textContent = '?? Veuillez remplir tous les champs';
    message.style.color = 'orange';
    return;
  }

  const existe = presences.some(p => p.matricule.toLowerCase() === matricule.toLowerCase() && p.date === new Date().toISOString().split('T')[0]);
  if (existe) {
    message.textContent = '? Matricule déjà existant !';
    message.style.color = 'red';
    return;
  }

  try {
    const resp = await fetch('/api/presences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ nom, prenom, matricule })
    });

    if (resp.status === 201) {
      const json = await resp.json();
      presences.unshift(json.presence);
      message.textContent = '? Ajout réussi';
      message.style.color = 'green';
      afficher();
    } else if (resp.status === 409) {
      message.textContent = '? Matricule déjà existant !';
      message.style.color = 'red';
    } else {
      const err = await resp.json().catch(() => ({}));
      message.textContent = err.error || 'Erreur serveur';
      message.style.color = 'red';
    }
  } catch (e) {
    console.error('ajouter error', e);
    message.textContent = 'Erreur réseau';
    message.style.color = 'orange';
  }

  document.getElementById('nom').value = '';
  document.getElementById('prenom').value = '';
  document.getElementById('matricule').value = '';
}

function supprimer(index) {
  presences.splice(index, 1);
  afficher();
}

function rechercher() {
  const valeur = document.getElementById('recherche').value.toLowerCase();
  const tbody = document.getElementById('liste-tbody');
  tbody.innerHTML = '';

  presences.filter(p => p.matricule.toLowerCase().includes(valeur)).forEach((p, index) => {
    const tr = document.createElement('tr');
    const tdNom = document.createElement('td');
    tdNom.textContent = p.nom;
    const tdPrenom = document.createElement('td');
    tdPrenom.textContent = p.prenom;
    const tdMatricule = document.createElement('td');
    tdMatricule.textContent = p.matricule;
    const tdDate = document.createElement('td');
    tdDate.textContent = p.date;
    const tdAction = document.createElement('td');
    const btn = document.createElement('button');
    btn.textContent = '? Supprimer';
    btn.onclick = () => supprimer(index);
    tdAction.appendChild(btn);
    tr.appendChild(tdNom);
    tr.appendChild(tdPrenom);
    tr.appendChild(tdMatricule);
    tr.appendChild(tdDate);
    tr.appendChild(tdAction);
    tbody.appendChild(tr);
  });
}

verifierConnexion();
afficher();
afficherInfoUtilisateur();

function sauvegarder() {
  const allPresences = [...presences];
  let csv = 'Nom,Prénom,Matricule,Date,Heure\n';
  allPresences.forEach(p => {
    csv += `${p.nom},${p.prenom},${p.matricule},${p.date},${p.heure}\n`;
  });
  const element = document.createElement('a');
  element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
  element.setAttribute('download', 'presences_' + new Date().toISOString().split('T')[0] + '.csv');
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
  alert('? Liste sauvegardée et téléchargée !');
}

function goToPalmarès() {
  window.location.href = 'palmarès.html';
}

function goToAncienListe() {
  window.location.href = 'ancien_liste.html';
}

let html5QrScanner = null;
function startScanner() {
  if (!window.Html5Qrcode) {
    alert('Scanner non disponible dans ce navigateur');
    return;
  }
  const readerId = 'reader';
  const el = document.getElementById(readerId);
  if (!el) return alert('Élément scanner introuvable');
  if (html5QrScanner) {
    html5QrScanner.stop().catch(() => {});
    html5QrScanner = null;
    el.innerHTML = '';
    return;
  }

  html5QrScanner = new Html5Qrcode(readerId);
  html5QrScanner.start(
    { facingMode: 'environment' },
    { fps: 10, qrbox: 250 },
    (decodedText) => {
      html5QrScanner.stop().catch(() => {});
      html5QrScanner = null;
      el.innerHTML = '';
      ajouterFromScan(decodedText);
    },
    () => {}
  ).catch(err => {
    console.error('startScanner error', err);
    alert('Impossible d\'accéder à la caméra');
  });
}

async function ajouterFromScan(matricule) {
  const message = document.getElementById('message');
  try {
    const resp = await fetch('/api/presences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ matricule })
    });
    if (resp.status === 201) {
      const json = await resp.json();
      presences.unshift(json.presence);
      message.textContent = '? Présence marquée: ' + (json.presence.nom || json.presence.matricule);
      message.style.color = 'green';
      afficher();
    } else if (resp.status === 409) {
      message.textContent = '? Déjà présent aujourd\'hui';
      message.style.color = 'red';
    } else {
      const err = await resp.json().catch(() => ({}));
      message.textContent = err.error || 'Erreur serveur';
      message.style.color = 'red';
    }
  } catch (e) {
    console.error('ajouterFromScan error', e);
    message.textContent = 'Erreur réseau';
    message.style.color = 'orange';
  }
}
