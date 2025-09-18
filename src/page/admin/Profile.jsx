import { useState, useEffect } from 'react';
import './Profile.css';
import { auth } from '../../firebaseConfig';

function Profile() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [notificationEmail, setNotificationEmail] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [showNotificationForm, setShowNotificationForm] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [profile, setProfile] = useState(null);

  // Récupérer les informations actuelles de l'admin depuis le backend
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;
        const idToken = await user.getIdToken();
        const res = await fetch('/api/profile', {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (!res.ok) throw new Error('Erreur lors de la récupération du profil');
        const data = await res.json();
        setProfile(data);
        setNewEmail(data.email || '');
        setNotificationEmail(data.notificationEmail || data.email || '');
      } catch (err) {
        setMessage('Impossible de charger le profil');
        setMessageType('error');
      }
    };
    fetchProfile();
  }, []);

  // Afficher un message
  const showMessage = (text, type = 'success') => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => setMessage(''), 5000);
  };

  // Changer le mot de passe
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showMessage('Les mots de passe ne correspondent pas', 'error');
      return;
    }
    if (newPassword.length < 6) {
      showMessage('Le nouveau mot de passe doit contenir au moins 6 caractères', 'error');
      return;
    }
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Utilisateur non connecté');
      const idToken = await user.getIdToken();
      const res = await fetch('/api/profile/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ newPassword }),
      });
      if (!res.ok) throw new Error('Erreur lors du changement de mot de passe');
      showMessage('Mot de passe changé avec succès !');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordForm(false);
    } catch (error) {
      showMessage('Erreur lors du changement de mot de passe', 'error');
    }
  };

  // Changer l'email
  const handleEmailChange = async (e) => {
    e.preventDefault();
    if (!newEmail || !newEmail.includes('@')) {
      showMessage('Veuillez entrer un email valide', 'error');
      return;
    }
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Utilisateur non connecté');
      const idToken = await user.getIdToken();
      const res = await fetch('/api/profile/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ newEmail }),
      });
      if (!res.ok) throw new Error('Erreur lors du changement d\'email');
      showMessage('Email changé avec succès !');
      setShowEmailForm(false);
      // Mettre à jour le profil local
      setProfile((p) => ({ ...p, email: newEmail }));
    } catch (error) {
      showMessage('Erreur lors du changement d\'email', 'error');
    }
  };

  // Configurer les notifications
  const handleNotificationChange = async (e) => {
    e.preventDefault();
    if (!notificationEmail || !notificationEmail.includes('@')) {
      showMessage('Veuillez entrer un email valide pour les notifications', 'error');
      return;
    }
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Utilisateur non connecté');
      const idToken = await user.getIdToken();
      const res = await fetch('/api/profile/notification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ notificationEmail }),
      });
      if (!res.ok) throw new Error('Erreur lors de la configuration des notifications');
      showMessage('Configuration des notifications mise à jour !');
      setShowNotificationForm(false);
      setProfile((p) => ({ ...p, notificationEmail }));
    } catch (error) {
      showMessage('Erreur lors de la configuration des notifications', 'error');
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1>🛡️ Profil Administrateur</h1>
        <p>Gérez vos informations personnelles et vos préférences</p>
      </div>

      {/* Message d'information */}
      {message && (
        <div className={`message ${messageType}`}>
          {message}
        </div>
      )}

      <div className="profile-sections">
        {/* Section Sécurité - Mot de passe */}
        <div className="profile-section">
          <div className="section-header">
            <h2>🔐 Sécurité</h2>
            <button 
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              className="toggle-btn"
            >
              {showPasswordForm ? 'Masquer' : 'Changer le mot de passe'}
            </button>
          </div>
          {showPasswordForm && (
            <form onSubmit={handlePasswordChange} className="form-section">
              <div className="form-group">
                <label>Mot de passe actuel :</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Entrez votre mot de passe actuel"
                  required
                />
              </div>
              <div className="form-group">
                <label>Nouveau mot de passe :</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Entrez le nouveau mot de passe"
                  required
                />
              </div>
              <div className="form-group">
                <label>Confirmer le nouveau mot de passe :</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirmez le nouveau mot de passe"
                  required
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  Changer le mot de passe
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowPasswordForm(false)}
                  className="btn-secondary"
                >
                  Annuler
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Section Email personnel */}
        <div className="profile-section">
          <div className="section-header">
            <h2>📧 Email Personnel</h2>
            <button 
              onClick={() => setShowEmailForm(!showEmailForm)}
              className="toggle-btn"
            >
              {showEmailForm ? 'Masquer' : 'Changer l\'email'}
            </button>
          </div>
          {showEmailForm && (
            <form onSubmit={handleEmailChange} className="form-section">
              <div className="form-group">
                <label>Nouvel email :</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="Entrez votre nouvel email"
                  required
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  Changer l'email
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowEmailForm(false)}
                  className="btn-secondary"
                >
                  Annuler
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Section Notifications */}
        <div className="profile-section">
          <div className="section-header">
            <h2>🔔 Notifications</h2>
            <button 
              onClick={() => setShowNotificationForm(!showNotificationForm)}
              className="toggle-btn"
            >
              {showNotificationForm ? 'Masquer' : 'Configurer'}
            </button>
          </div>
          {showNotificationForm && (
            <form onSubmit={handleNotificationChange} className="form-section">
              <div className="form-group">
                <label>Email pour recevoir les notifications :</label>
                <input
                  type="email"
                  value={notificationEmail}
                  onChange={(e) => setNotificationEmail(e.target.value)}
                  placeholder="Email pour les notifications"
                  required
                />
                <small>
                  Cet email recevra toutes les notifications importantes (nouvelles commandes, 
                  alertes stock, etc.)
                </small>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  Sauvegarder la configuration
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowNotificationForm(false)}
                  className="btn-secondary"
                >
                  Annuler
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Section Informations actuelles */}
        <div className="profile-section">
          <div className="section-header">
            <h2>ℹ️ Informations actuelles</h2>
          </div>
          <div className="info-grid">
            <div className="info-item">
              <strong>Email actuel :</strong>
              <span>{profile?.email || 'Non défini'}</span>
            </div>
            <div className="info-item">
              <strong>Email notifications :</strong>
              <span>{profile?.notificationEmail || 'Non configuré'}</span>
            </div>
            <div className="info-item">
              <strong>Dernière modification :</strong>
              <span>{new Date().toLocaleDateString('fr-FR')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile; 