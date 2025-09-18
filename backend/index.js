const express = require('express');
const path = require('path');
const admin = require('firebase-admin');
const cors = require('cors');
const router = express.Router();
const app = express();
const bodyParser = require("body-parser");
require("dotenv").config();
app.use(express.json());
app.use(cors());
app.use(bodyParser.json());
const iaRoute = require("./routes_ia");
app.use("/api", iaRoute);
const profileRoute = require('./route/profile');
app.use('/api', profileRoute);

// Import de l'agent de surveillance du stock
const { verifierStockFaible, surveillerStock, testerEmail, envoyerEmailNouvelleCommande } = require('./agent.js');

// Firebase sera initialisé par agent.js
const serviceAccount = require('./config/serviceAccountKey.json'); // Chemin vers ton fichier

const db = admin.firestore();

app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  try {
    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName: name,
    });
  
    console.log('User record created:', userRecord);
  
    // Sauvegarder les données dans Firestore
    const docRef = await db.collection('users').doc(userRecord.uid).set({
      name,
      email,
      createdAt: new Date(),
    });
  

    res.status(201).json({ message: 'User registered successfully!' });


    
  } catch (error) {
    console.error('Error during registration:', error);
    res.status(500).json({
      message: 'Failed to register user.',
      error: error.message,
    });
  }
  
});


app.post('/login', async (req, res) => {
  const { idToken } = req.body;

  if (!idToken) {
    return res.status(400).json({
      success: false,
      message: 'Token manquant dans la requête',
    });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const uid = decodedToken.uid;

    const userDoc = await admin.firestore().collection('users').doc(uid).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    const userData = userDoc.data();

    res.status(200).json({
      success: true,
      role: userData.role || 'user',
      uid: uid,
      message: 'Connexion réussie'
    });

  } catch (error) {
    console.error('Erreur de connexion:', error);
    res.status(401).json({
      success: false,
      message: 'Échec de l\'authentification'
    });
  }
});

app.post('/addcart', async(req, res) => {

  try{
    const{name,image,prix,quantite ,date} = req.body;
    const newCart = await db.collection("cart").add({
      name,
      image,
      prix,
      quantite,
      date,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),

    });
    res.status(200).json({id:newCart.id,message: "sucess"})
  } 
  catch(error){}
    res.status(500).json({error: error.message})
})



// Nouvelle route POST /api/commandes
app.post('/api/commandes', async (req, res) => {
  try {
    const orderData = {
      ...req.body,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };
    console.log("Nouvelle commande reçue:", JSON.stringify(orderData, null, 2));

    // Vérification du panier
    if (!orderData.products || !Array.isArray(orderData.products) || orderData.products.length === 0) {
      return res.status(400).json({ error: "Aucun produit dans la commande." });
    }

    // Vérification du stock pour chaque produit
    for (const item of orderData.products) {
      const productRef = db.collection('PRODUCT').doc(item.productId);
      const productSnap = await productRef.get();
      if (!productSnap.exists) {
        return res.status(400).json({ error: `Produit ${item.nom || item.productId} introuvable.` });
      }
      const productData = productSnap.data();
      if (productData.quantite < item.quantity) {
        return res.status(400).json({ error: `Stock insuffisant pour ${item.nom || item.productId}. Disponible: ${productData.quantite}` });
      }
    }

    // Mise à jour du stock (batch)
    const batch = db.batch();
    for (const item of orderData.products) {
      const productRef = db.collection('PRODUCT').doc(item.productId);
      const productSnap = await productRef.get();
      const productData = productSnap.data();
      const newQuantity = productData.quantite - item.quantity;
      batch.update(productRef, { quantite: newQuantity });
    }

    // Création de la commande
    const commandeRef = db.collection('commandes').doc();
    batch.set(commandeRef, orderData);

    // Exécution du batch
    await batch.commit();
    console.log("Commande enregistrée avec ID:", commandeRef.id);

    // Envoi de l'email de nouvelle commande
    await envoyerEmailNouvelleCommande(orderData);

    res.status(201).json({
      id: commandeRef.id,
      ...orderData
    });
  } catch (error) {
    console.error("ERREUR:", error);
    res.status(500).json({ error: 'Erreur lors de la création de la commande', details: error.message });
  }
});


// Ancienne route de création de commande (désactivée pour éviter les conflits)
/*
router.post('/', async (req, res) => {
  try {
    const orderData = {
      ...req.body,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };
    console.log("Début de la route POST /");
  console.log("req.body:", JSON.stringify(req.body));
    const db = admin.firestore();
    const batch = db.batch();
    
    // Log pour déboguer
    console.log("Commande reçue:", JSON.stringify(orderData));
    
    for (const item of orderData.items) {
      const productRef = db.collection('PRODUCT').doc(item.productId);
      const productSnap = await productRef.get();
      
      if (productSnap.exists) {
        const productData = productSnap.data();
        const newQuantity = productData.quantite - item.quantity;
        
        // Mise à jour directe
        console.log(`Mise à jour directe: ${item.productId}, quantite = ${newQuantity}`);
        await productRef.update({ quantite: newQuantity });
      }
    }
    // Exécution du batch et vérification explicite
    await batch.commit();
    console.log("Batch commit terminé avec succès");
    
    // Création de la commande
    const docRef = await admin.firestore().collection('commandes').add(orderData);
    console.log(`Commande créée avec ID: ${docRef.id}`);

    // Envoi de l'email de nouvelle commande
    await envoyerEmailNouvelleCommande(orderData);

    res.status(201).json({
      id: docRef.id,
      ...orderData
    });
  } catch (error) {
    console.error("ERREUR:", error);
    res.status(500).json({ error: 'Erreur lors de la création de la commande', details: error.message });
  }
});
*/

// Récupérer les commandes d'un utilisateur
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const snapshot = await admin.firestore()
      .collection('commandes')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    const orders = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des commandes' });
  }
});

// Mettre à jour le statut d'une commande
router.patch('/:orderId/status', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    await admin.firestore().collection('commandes').doc(orderId).update({
      status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.json({ message: 'Statut de la commande mis à jour' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du statut' });
  }
});

// Routes pour l'agent de surveillance du stock
app.get('/api/stock/verifier', async (req, res) => {
  try {
    await verifierStockFaible();
    res.json({ message: 'Vérification du stock terminée' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/stock/surveiller', (req, res) => {
  try {
    surveillerStock();
    res.json({ message: 'Surveillance du stock activée' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/stock/test-email', async (req, res) => {
  try {
    await testerEmail();
    res.json({ message: 'Test email envoyé' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Active la surveillance du stock en temps réel au démarrage
surveillerStock();

// Vérifie le stock faible au démarrage
verifierStockFaible();

// SERVE FRONTEND BUILD (production)
const clientDistPath = path.join(__dirname, '../dist');
app.use(express.static(clientDistPath));
// SPA fallback vers index.html pour toutes les routes non-API
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(clientDistPath, 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
