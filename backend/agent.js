const admin = require('firebase-admin');
const nodemailer = require('nodemailer');
require('dotenv').config();

// Configuration email
const config = require('./config-email.js');

// Attendre que Firebase soit initialisé
let db;

function initializeFirebase() {
  try {
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(require('./config/serviceAccountKey.json'))
      });
    }
    db = admin.firestore();
    console.log('✅ Firebase initialisé dans agent.js');
  } catch (error) {
    console.log('Firebase déjà initialisé ou erreur:', error.message);
    db = admin.firestore();
  }
}

// Initialiser Firebase
initializeFirebase();

// Configuration transporteur mail (exemple Gmail, adapte avec ton SMTP)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: config.EMAIL_USER || process.env.EMAIL_USER,      // Ton email
    pass: config.EMAIL_PASSWORD || process.env.EMAIL_PASSWORD   // Mot de passe ou app password
  }
});

// Fonction pour vérifier le stock faible
async function verifierStockFaible() {
  try {
    console.log('🔍 Vérification du stock faible...');
    
    // Vérifier que Firebase est initialisé
    if (!db) {
      console.log('🔄 Initialisation de Firebase...');
      initializeFirebase();
    }
    
    const produitsRef = db.collection('PRODUCT'); // Collection PRODUCT (majuscules)
    // Utilise 'quantite' au lieu de 'stock'
    const snapshot = await produitsRef.where('quantite', '<=', 5).get(); // Champ 'quantite'

    if (snapshot.empty) {
      console.log('✅ Aucun produit avec stock faible.');
      return;
    }

    let alertMessage = '⚠️ ALERTE STOCK FAIBLE ⚠️\n\n';
    alertMessage += 'Les produits suivants ont un stock inférieur ou égal à 5 :\n\n';
    
    let emailHTML = `
      <h2 style="color: #ff4444;">⚠️ ALERTE STOCK FAIBLE ⚠️</h2>
      <p>Les produits suivants ont un stock inférieur ou égal à 5 :</p>
      <table style="border-collapse: collapse; width: 100%; margin: 20px 0;">
        <thead>
          <tr style="background-color: #f5f5f5;">
            <th style="border: 1px solid #ddd; padding: 12px; text-align: left;">Produit</th>
            <th style="border: 1px solid #ddd; padding: 12px; text-align: left;">Stock Actuel</th>
            <th style="border: 1px solid #ddd; padding: 12px; text-align: left;">Prix</th>
            <th style="border: 1px solid #ddd; padding: 12px; text-align: left;">Catégorie</th>
          </tr>
        </thead>
        <tbody>
    `;

    snapshot.forEach(doc => {
      const data = doc.data();
      const nom = data.nom || 'Nom inconnu';
      const quantite = data.quantite || 0;
      const prix = data.prix || 'N/A';
      const categorie = data.categorie || 'N/A';
      
      alertMessage += `📦 ${nom} - Stock: ${quantite} - Prix: ${prix}€ - Catégorie: ${categorie}\n`;
      
      emailHTML += `
        <tr style="background-color: ${quantite <= 2 ? '#ffe6e6' : '#fff3cd'};">
          <td style="border: 1px solid #ddd; padding: 12px;">${nom}</td>
          <td style="border: 1px solid #ddd; padding: 12px; color: ${quantite <= 2 ? '#ff0000' : '#ff8800'}; font-weight: bold;">${quantite}</td>
          <td style="border: 1px solid #ddd; padding: 12px;">${prix}€</td>
          <td style="border: 1px solid #ddd; padding: 12px;">${categorie}</td>
        </tr>
      `;
    });

    emailHTML += `
        </tbody>
      </table>
      <p style="color: #666; font-size: 14px;">
        Cet email a été généré automatiquement par votre système de gestion de stock.<br>
        Date: ${new Date().toLocaleString('fr-FR')}
      </p>
    `;

    alertMessage += `\n📅 Date: ${new Date().toLocaleString('fr-FR')}`;

    // Envoi de l'email d'alerte
    const mailOptions = {
      from: `"Système de Stock" <${config.EMAIL_USER || process.env.EMAIL_USER}>`,
      to: config.ALERT_EMAIL_TO || process.env.ALERT_EMAIL_TO || process.env.EMAIL_USER, // Destinataire(s)
      subject: `🚨 ALERTE STOCK FAIBLE - ${snapshot.size} produit(s) concerné(s)`,
      text: alertMessage,
      html: emailHTML
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Email d'alerte envoyé avec succès pour ${snapshot.size} produit(s).`);

  } catch (error) {
    console.error('❌ Erreur lors de la vérification du stock faible:', error);
  }
}

// Fonction pour surveiller les changements de stock en temps réel
function surveillerStock() {
  console.log('👁️ Surveillance du stock en temps réel activée...');
  
  // Vérifier que Firebase est initialisé
  if (!db) {
    console.log('🔄 Initialisation de Firebase...');
    initializeFirebase();
  }
  
  const produitsRef = db.collection('PRODUCT');
  
  // Écouter les changements sur tous les documents
  produitsRef.onSnapshot((snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === 'modified') {
        const data = change.doc.data();
        const ancienStock = change.doc.metadata && change.doc.metadata.hasPendingWrites ? null : data.quantite;
        
        // Vérifier si le stock est passé en dessous de 5
        if (data.quantite <= 5 && data.quantite > 0) {
          console.log(`⚠️ Stock faible détecté: ${data.nom} (${data.quantite})`);
          
          // Envoyer une alerte immédiate
          envoyerAlerteImmediate(data);
        }
      }
    });
  }, (error) => {
    console.error('❌ Erreur lors de la surveillance du stock:', error);
  });
}

// Fonction pour envoyer une alerte immédiate
async function envoyerAlerteImmediate(produit) {
  try {
    const alertMessage = `
🚨 ALERTE STOCK FAIBLE IMMÉDIATE 🚨

Produit: ${produit.nom}
Stock actuel: ${produit.quantite}
Prix: ${produit.prix}€
Catégorie: ${produit.categorie}

Action requise: Réapprovisionner ce produit rapidement !

Date: ${new Date().toLocaleString('fr-FR')}
    `;

    const mailOptions = {
      from: `"Système de Stock" <${config.EMAIL_USER || process.env.EMAIL_USER}>`,
      to: config.ALERT_EMAIL_TO || process.env.ALERT_EMAIL_TO || process.env.EMAIL_USER,
      subject: `🚨 URGENT: Stock faible pour ${produit.nom}`,
      text: alertMessage,
      html: `
        <div style="background-color: #ffe6e6; padding: 20px; border-radius: 10px; border-left: 5px solid #ff0000;">
          <h2 style="color: #ff0000; margin: 0;">🚨 ALERTE STOCK FAIBLE IMMÉDIATE 🚨</h2>
          <p><strong>Produit:</strong> ${produit.nom}</p>
          <p><strong>Stock actuel:</strong> <span style="color: #ff0000; font-weight: bold; font-size: 18px;">${produit.quantite}</span></p>
          <p><strong>Prix:</strong> ${produit.prix}€</p>
          <p><strong>Catégorie:</strong> ${produit.categorie}</p>
          <p style="background-color: #fff; padding: 10px; border-radius: 5px; margin: 20px 0;">
            <strong>Action requise:</strong> Réapprovisionner ce produit rapidement !
          </p>
          <p style="color: #666; font-size: 12px;">
            Date: ${new Date().toLocaleString('fr-FR')}
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Alerte immédiate envoyée pour ${produit.nom}`);
  } catch (error) {
    console.error('❌ Erreur lors de l\'envoi de l\'alerte immédiate:', error);
  }
}

// Fonction pour tester la configuration email
async function testerEmail() {
  try {
    const testMailOptions = {
      from: `"Test Système de Stock" <${config.EMAIL_USER || process.env.EMAIL_USER}>`,
      to: config.ALERT_EMAIL_TO || process.env.ALERT_EMAIL_TO || process.env.EMAIL_USER,
      subject: '🧪 Test Configuration Email - Système de Stock',
      text: 'Ceci est un test de configuration email pour le système de stock.',
      html: `
        <div style="background-color: #e8f5e8; padding: 20px; border-radius: 10px; border-left: 5px solid #4CAF50;">
          <h2 style="color: #4CAF50; margin: 0;">🧪 Test Configuration Email</h2>
          <p>Ceci est un test de configuration email pour le système de stock.</p>
          <p>Si vous recevez cet email, la configuration est correcte !</p>
          <p style="color: #666; font-size: 12px;">
            Date: ${new Date().toLocaleString('fr-FR')}
          </p>
        </div>
      `
    };

    await transporter.sendMail(testMailOptions);
    console.log('✅ Test email envoyé avec succès !');
  } catch (error) {
    console.error('❌ Erreur lors du test email:', error);
  }
}

// Fonction pour envoyer un email à chaque nouvelle commande
const envoyerEmailNouvelleCommande = async (commande) => {
  try {
    console.log('Appel de envoyerEmailNouvelleCommande avec :', JSON.stringify(commande, null, 2));
    const mailOptions = {
      from: `"Système de Stock" <${config.EMAIL_USER || process.env.EMAIL_USER}>`,
      to: config.ALERT_EMAIL_TO || process.env.ALERT_EMAIL_TO || process.env.EMAIL_USER,
      subject: `🛒 Nouvelle commande reçue - ${commande.userEmail || 'Client'}`,
      text: `Nouvelle commande passée par ${commande.userEmail || 'un client'}.\nTotal: ${commande.totalAmount} FCFA\nDate: ${commande.dateCommande || new Date().toLocaleString('fr-FR')}\n\nDétails:\n${JSON.stringify(commande, null, 2)}`,
      html: `
        <h2>Nouvelle commande reçue</h2>
        <p><strong>Email client :</strong> ${commande.userEmail || 'N/A'}</p>
        <p><strong>Total :</strong> ${commande.totalAmount} FCFA</p>
        <p><strong>Date :</strong> ${commande.dateCommande || new Date().toLocaleString('fr-FR')}</p>
        <h3>Détails des produits :</h3>
        <ul>
          ${(commande.products || commande.items || []).map(p => `<li>${p.nom || p.name} x${p.quantity || p.quantite}</li>`).join('')}
        </ul>
      `
    };
    console.log('Tentative d\'envoi d\'email de commande à', mailOptions.to, 'avec sujet', mailOptions.subject);
    await transporter.sendMail(mailOptions);
    console.log('✅ Email de nouvelle commande envoyé');
  } catch (error) {
    console.error('❌ Erreur lors de l\'envoi de l\'email de commande:', error);
  }
};

// Exporter les fonctions
module.exports = {
  verifierStockFaible,
  surveillerStock,
  envoyerAlerteImmediate,
  testerEmail,
  envoyerEmailNouvelleCommande
};

// Pour tester manuellement (décommente les lignes suivantes) :
// verifierStockFaible();
// testerEmail();
// surveillerStock();

console.log('🤖 Agent de surveillance du stock initialisé !');
console.log('📧 Email configuré:', (config.EMAIL_USER || process.env.EMAIL_USER) ? '✅' : '❌');
console.log('🔑 Clé API configurée:', (config.EMAIL_PASSWORD || process.env.EMAIL_PASSWORD) ? '✅' : '❌');
