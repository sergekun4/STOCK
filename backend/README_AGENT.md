# 🤖 Agent de Surveillance du Stock

## 📧 Configuration Email

### 1. Variables d'environnement requises

Ajoutez ces variables dans votre fichier `.env` :

```env
# Configuration Email pour l'agent de surveillance du stock
EMAIL_USER=ton-email@gmail.com
EMAIL_PASSWORD=ton-mot-de-passe-app
ALERT_EMAIL_TO=destinataire-alerte@email.com
```

### 2. Configuration Gmail

Pour utiliser Gmail, vous devez :

1. **Activer l'authentification à 2 facteurs** sur votre compte Gmail
2. **Générer un mot de passe d'application** :
   - Allez dans les paramètres de votre compte Google
   - Sécurité → Authentification à 2 facteurs
   - Mots de passe d'application → Générer
   - Utilisez ce mot de passe dans `EMAIL_PASSWORD`

### 3. Test de la configuration

```bash
# Test de l'envoi d'email
GET http://localhost:5000/api/stock/test-email

# Vérification manuelle du stock faible
GET http://localhost:5000/api/stock/verifier

# Activation de la surveillance en temps réel
GET http://localhost:5000/api/stock/surveiller
```

## 🚨 Fonctionnalités

### Vérification du stock faible
- Détecte automatiquement les produits avec un stock ≤ 5
- Envoie un email détaillé avec tableau HTML
- Inclut nom, stock, prix et catégorie

### Surveillance en temps réel
- Surveille les changements de stock en temps réel
- Envoie des alertes immédiates quand le stock passe sous 5
- Utilise Firebase Firestore onSnapshot

### Emails personnalisés
- Format HTML professionnel
- Couleurs selon le niveau d'urgence
- Informations détaillées sur chaque produit

## 📊 Seuils d'alerte

- **Stock ≤ 5** : Alerte normale (fond jaune)
- **Stock ≤ 2** : Alerte urgente (fond rouge)
- **Stock = 0** : Rupture de stock

## 🔧 Installation des dépendances

```bash
npm install nodemailer
```

## 📝 Exemple d'email reçu

```
🚨 ALERTE STOCK FAIBLE - 3 produit(s) concerné(s)

📦 iPhone 15 - Stock: 2 - Prix: 999€ - Catégorie: Smartphones
📦 MacBook Pro - Stock: 4 - Prix: 1999€ - Catégorie: Ordinateurs
📦 AirPods Pro - Stock: 1 - Prix: 249€ - Catégorie: Accessoires

📅 Date: 30/12/2024 à 14:30:25
```

## 🚀 Automatisation

Pour automatiser les vérifications, vous pouvez :

1. **Utiliser node-cron** pour des vérifications périodiques
2. **Déployer sur Firebase Functions** pour une surveillance 24/7
3. **Utiliser un service comme Heroku Scheduler**

### Exemple avec node-cron :

```javascript
const cron = require('node-cron');

// Vérifier le stock toutes les heures
cron.schedule('0 * * * *', () => {
  verifierStockFaible();
});

// Vérifier le stock tous les jours à 9h
cron.schedule('0 9 * * *', () => {
  verifierStockFaible();
});
``` 