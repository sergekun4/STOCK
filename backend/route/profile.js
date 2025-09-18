const express = require('express');
const admin = require('firebase-admin');
const router = express.Router();

// Middleware d’authentification Firebase
async function firebaseAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token manquant ou invalide' });
  }
  const idToken = authHeader.split(' ')[1];
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    req.uid = decodedToken.uid;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token Firebase invalide', error: error.message });
  }
}

// GET /profile : infos admin
router.get('/profile', firebaseAuth, async (req, res) => {
  try {
    const userRecord = await admin.auth().getUser(req.uid);
    const userDoc = await admin.firestore().collection('users').doc(req.uid).get();
    const userData = userDoc.exists ? userDoc.data() : {};
    res.json({
      email: userRecord.email,
      displayName: userRecord.displayName,
      notificationEmail: userData.notificationEmail || null,
      ...userData
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération du profil', error: error.message });
  }
});

// POST /profile/email : changer email
router.post('/profile/email', firebaseAuth, async (req, res) => {
  const { newEmail } = req.body;
  if (!newEmail || !newEmail.includes('@')) {
    return res.status(400).json({ message: 'Email invalide' });
  }
  try {
    await admin.auth().updateUser(req.uid, { email: newEmail });
    await admin.firestore().collection('users').doc(req.uid).update({ email: newEmail });
    res.json({ message: 'Email mis à jour avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors du changement d\'email', error: error.message });
  }
});

// POST /profile/password : changer mot de passe
router.post('/profile/password', firebaseAuth, async (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
  }
  try {
    await admin.auth().updateUser(req.uid, { password: newPassword });
    res.json({ message: 'Mot de passe mis à jour avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors du changement de mot de passe', error: error.message });
  }
});

// POST /profile/notification : configurer email notification
router.post('/profile/notification', firebaseAuth, async (req, res) => {
  const { notificationEmail } = req.body;
  if (!notificationEmail || !notificationEmail.includes('@')) {
    return res.status(400).json({ message: 'Email de notification invalide' });
  }
  try {
    await admin.firestore().collection('users').doc(req.uid).update({ notificationEmail });
    res.json({ message: 'Email de notification mis à jour avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la configuration de l\'email de notification', error: error.message });
  }
});

module.exports = router;
