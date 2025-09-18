const express = require('express');
const router = express.Router();
const axios = require('axios');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
console.log("Clé API utilisée:", GEMINI_API_KEY);

router.get("/test-gemini", async (req, res) => {
  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: "Dis-moi bonjour en français." }] }]
      },
      {
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    const reply = response.data.candidates[0].content.parts[0].text;
    res.send(`<h2>Réponse de Gemini :</h2><p>${reply}</p>`);
  } catch (err) {
    console.error("Erreur Gemini:", err.response?.data || err.message);
    res.send(`<h2>Erreur :</h2><pre>${JSON.stringify(err.response?.data || err.message, null, 2)}</pre>`);
  }
});

// Route pour le chatbot
router.post("/ia", async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message requis" });
  }

  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: message }] }]
      },
      {
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    const reply = response.data.candidates[0].content.parts[0].text;
    res.json({ reponse: reply });
  } catch (err) {
    console.error("Erreur IA:", err.response?.data || err.message || err);
    res.status(500).json({ error: "Erreur IA", details: err.message });
  }
});

module.exports = router;
