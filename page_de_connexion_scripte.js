// Validation du formulaire de connexion
document.addEventListener('DOMContentLoaded', function() {
    const form = document.querySelector('form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();

        // Validation basique
        if (username === '') {
            alert('Veuillez entrer un nom d\'utilisateur');
            usernameInput.focus();
            return;
        }

        if (password === '') {
            alert('Veuillez entrer un mot de passe');
            passwordInput.focus();
            return;
        }

        if (password.length < 6) {
            alert('Le mot de passe doit contenir au moins 6 caractères');
            passwordInput.focus();
            return;
        }

        try {
            const resp = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: username, password: password })
            });

            if (resp.ok) {
                const json = await resp.json();
                const user = json.user;
                const token = json.token;
                // store token + user in sessionStorage for authenticated requests
                sessionStorage.setItem('auth', JSON.stringify({ token, user }));
                sessionStorage.setItem('utilisateurConnecte', JSON.stringify(user));
                if (user.role === 'student') {
                    window.location.href = 'code_qr.html';
                } else {
                    window.location.href = 'page_principale.html';
                }
            } else {
                const err = await resp.json().catch(() => ({}));
                alert(err.error || 'Nom d\'utilisateur ou mot de passe incorrect');
                passwordInput.value = '';
                passwordInput.focus();
            }
        } catch (e) {
            console.error(e);
            alert('Erreur réseau lors de la connexion');
        }
    });

    // Effacer les messages d'erreur au fur et à mesure de la saisie
    usernameInput.addEventListener('focus', function() {
        this.style.borderColor = '';
    });

    passwordInput.addEventListener('focus', function() {
        this.style.borderColor = '';
    });
});
