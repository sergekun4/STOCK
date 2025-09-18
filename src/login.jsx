import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from './firebaseConfig';
import axios from 'axios';import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebaseConfig";


const Login = ({ moveRight }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
   

    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
     
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const idToken = await userCredential.user.getIdToken();

  const userDocRef = doc(db, "users", userCredential.user.uid);
  const userDoc = await getDoc(userDocRef);
      
      // Envoi au backend
      const response = await axios.post('http://localhost:5000/login', { idToken });

      
      if (response.data.success) {
        console.log('Connexion réussie', response.data);
             
             if (userDoc.data().role === "Admin") {
                   navigate("/Dashboard");
                      } else {
                           navigate("/appli");
                }
      
      }
    } catch (error) {
      // Plus de détails sur l'erreur
      if (error.code === 'auth/wrong-password') {
        setError('Mot de passe incorrect');
        setIsLoading(false);
      } else if (error.code === 'auth/user-not-found') {
        setError('Utilisateur non trouvé');
        setIsLoading(false);
      } else {
        setError('Échec de la connexion');
        setIsLoading(false);
      }
      console.error('Erreur de connexion', error);
      setIsLoading(false);
    }
  };

  return (
    <div className="login">
      <h1>Welcome Back!</h1>
      <h3>Login now</h3>
      
        <input
          type="text"
          name="e"
          placeholder="Enter your email"
          className="box"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <br />
        <input
          type="password"
          name="p"
          placeholder="Enter your password"
          className="box"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <br />
        <button className='appbutton' onClick={handleSubmit}>{isLoading ? 'Traitement...' : 'login'}</button>
      
      <p>Don't have an account?</p>
      <button id="bg" onClick={moveRight}>
        Register now
      </button>
      {error && <p>{error}</p>}
    </div>
  );
};

export default Login;