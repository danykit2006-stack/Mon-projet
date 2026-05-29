// Vérifier si l'utilisateur est connecté (professeur)
function verifierConnexion() {
    let utilisateur = JSON.parse(sessionStorage.getItem("utilisateurConnecte"));
    
    if (!utilisateur || utilisateur.role !== "professor") {
        window.location.href = "page_de_connexion.html";
        return;
    }
}

let allHistorique = [];

function afficherHistorique() {
    let presences = JSON.parse(localStorage.getItem("presences")) || [];
    let allPresences = JSON.parse(localStorage.getItem("all_presences")) || [];
    
    // Combiner toutes les présences
    allHistorique = [...allPresences, ...presences];
    
    // Afficher dans la table
    let tbody = document.getElementById("historique-tbody");
    tbody.innerHTML = "";
    
    if (allHistorique.length === 0) {
        document.getElementById("empty-message").textContent = "📭 Aucune présence enregistrée.";
        return;
    }
    
    document.getElementById("empty-message").textContent = "";
    
    // Trier par date décroissante (les plus récentes en premier)
    allHistorique.sort((a, b) => {
        let dateA = new Date(a.date + " " + (a.heure || "00:00:00"));
        let dateB = new Date(b.date + " " + (b.heure || "00:00:00"));
        return dateB - dateA;
    });
    
    allHistorique.forEach(p => {
        let tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${p.nom}</td>
            <td>${p.prenom}</td>
            <td>${p.matricule}</td>
            <td>${p.date}</td>
            <td>${p.heure || "-"}</td>
        `;
        tbody.appendChild(tr);
    });
}

function rechercher() {
    let valeur = document.getElementById("search").value.toLowerCase();
    let tbody = document.getElementById("historique-tbody");
    tbody.innerHTML = "";
    
    if (valeur === "") {
        afficherHistorique();
        return;
    }
    
    let resultats = allHistorique.filter(p => p.matricule.toLowerCase().includes(valeur));
    
    if (resultats.length === 0) {
        document.getElementById("empty-message").textContent = "❌ Aucun résultat trouvé.";
        return;
    }
    
    document.getElementById("empty-message").textContent = "";
    
    resultats.forEach(p => {
        let tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${p.nom}</td>
            <td>${p.prenom}</td>
            <td>${p.matricule}</td>
            <td>${p.date}</td>
            <td>${p.heure || "-"}</td>
        `;
        tbody.appendChild(tr);
    });
}

function exporterCSV() {
    if (allHistorique.length === 0) {
        alert("❌ Aucune présence à exporter.");
        return;
    }
    
    let csv = "Nom,Prénom,Matricule,Date,Heure\n";
    allHistorique.forEach(p => {
        csv += `"${p.nom}","${p.prenom}","${p.matricule}","${p.date}","${p.heure || ""}"\n`;
    });
    
    let element = document.createElement("a");
    element.setAttribute("href", "data:text/csv;charset=utf-8," + encodeURIComponent(csv));
    element.setAttribute("download", "historique_presences_" + new Date().toISOString().split('T')[0] + ".csv");
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    
    alert("✅ Fichier exporté avec succès !");
}

verifierConnexion();
afficherHistorique();
