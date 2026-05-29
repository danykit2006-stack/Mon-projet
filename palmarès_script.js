// Vérifier si l'utilisateur est connecté (professeur)
function verifierConnexion() {
    let utilisateur = JSON.parse(sessionStorage.getItem("utilisateurConnecte"));
    
    if (!utilisateur || utilisateur.role !== "professor") {
        window.location.href = "page_de_connexion.html";
        return;
    }
}

function afficherPalmarès() {
    let presences = JSON.parse(localStorage.getItem("presences")) || [];
    let allPresences = JSON.parse(localStorage.getItem("all_presences")) || [];
    
    // Combiner presences actuelles et historique
    let toutesPresences = [...presences, ...allPresences];
    
    // Récupérer la liste des comptes inscrits
    let comptes = JSON.parse(localStorage.getItem("comptes")) || [];
    let etudiants = comptes.filter(c => c.role === "student");
    
    // Créer un objet avec les statistiques de présence
    let stats = {};
    
    etudiants.forEach(etudiant => {
        stats[etudiant.matricule] = {
            nom: etudiant.nom,
            postNom: etudiant.postNom,
            matricule: etudiant.matricule,
            presences: 0
        };
    });
    
    // Compter les présences
    toutesPresences.forEach(p => {
        if (stats[p.matricule]) {
            stats[p.matricule].presences++;
        }
    });
    
    // Convertir en array
    let statsArray = Object.values(stats);
    
    // Afficher les stats générales
    let uniqueStudents = new Set(toutesPresences.map(p => p.matricule));
    document.getElementById("total-students").textContent = uniqueStudents.size;
    document.getElementById("total-presences").textContent = toutesPresences.length;
    
    // Trier par présences décroissantes pour top assidus
    let topAssidus = statsArray
        .filter(s => s.presences > 0)
        .sort((a, b) => b.presences - a.presences)
        .slice(0, 10);
    
    // Trier par présences croissantes pour top moins assidus
    let topMoinsAssidus = statsArray
        .filter(s => s.presences > 0)
        .sort((a, b) => a.presences - b.presences)
        .slice(0, 10);
    
    // Étudiants jamais présents
    let jamaisPresents = statsArray.filter(s => s.presences === 0);
    
    // Afficher top assidus
    let tBodyAssidus = document.getElementById("top-assidus-body");
    tBodyAssidus.innerHTML = "";
    topAssidus.forEach((etudiant, index) => {
        let tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${etudiant.nom} ${etudiant.postNom}</td>
            <td>${etudiant.matricule}</td>
            <td><strong>${etudiant.presences}</strong></td>
        `;
        tBodyAssidus.appendChild(tr);
    });
    
    // Afficher top moins assidus
    let tBodyMoinsAssidus = document.getElementById("top-moins-assidus-body");
    tBodyMoinsAssidus.innerHTML = "";
    topMoinsAssidus.forEach((etudiant, index) => {
        let tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${etudiant.nom} ${etudiant.postNom}</td>
            <td>${etudiant.matricule}</td>
            <td><strong>${etudiant.presences}</strong></td>
        `;
        tBodyMoinsAssidus.appendChild(tr);
    });
    
    // Afficher jamais présents
    let tBodyAbsent = document.getElementById("absent-body");
    tBodyAbsent.innerHTML = "";
    if (jamaisPresents.length === 0) {
        tBodyAbsent.innerHTML = "<tr><td colspan='2' style='text-align:center;'>✅ Tous les étudiants ont participé au moins une fois!</td></tr>";
    } else {
        jamaisPresents.forEach(etudiant => {
            let tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${etudiant.nom} ${etudiant.postNom}</td>
                <td>${etudiant.matricule}</td>
            `;
            tBodyAbsent.appendChild(tr);
        });
    }
}

verifierConnexion();
afficherPalmarès();
