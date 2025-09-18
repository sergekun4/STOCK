// Composant React pour chatbot IA
// 📁 frontend/Chatbot.jsx
import React, { useState } from "react";

function Chatbot() {
  const [message, setMessage] = useState("");
  const [reponse, setReponse] = useState("");

  const envoyer = async () => {
    const res = await fetch("http://localhost:5000/api/ia", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    const data = await res.json();
    setReponse(data.reponse);
  };

  return (
    <div style={{ padding: 20, display: "flex", flexDirection: "column" , gap: "10px"}}>
      <h2>🤖 Chatbot IA</h2>
      <div style={{display:"flex"}}>
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Pose ta question..."
        style={{ width: "80%", padding: 8 ,borderRadius: "40px"}}
      />
      <button onClick={envoyer} style={{ marginLeft: 10 , width: "100px" , borderRadius: "10px" , height:"30px"}}>Envoyer</button>
      </div>
      <div style={{ marginTop: 20 }}>
        <strong>Réponse :</strong>
        <p>{reponse}</p>
      </div>
    </div>
  );
}

export default Chatbot;
