import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import './commande.css';
import { db } from "../firebaseConfig.js";

import { getAuth } from "firebase/auth";
import { useNavigate } from 'react-router-dom';
import { writeBatch, doc, getDoc, collection, serverTimestamp } from "firebase/firestore";

const Commande = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = getAuth();
  const [cart, setCart] = useState([]);
  const [payer, setPayer] = useState(0);
  const [date, setDate] = useState(new Date().toLocaleDateString());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const storedCart = localStorage.getItem('cart');
    console.log('storage', storedCart);
    const parsedCart = storedCart ? JSON.parse(storedCart) : [];
    setCart(parsedCart);
  }, []);

  const total = cart.reduce((acc, produit) => {
    return acc + produit.prix * produit.quantity;
  }, 0);

  let monaie = 0;
  if (payer !== 0) {
    monaie = payer - total;
  }

  useEffect(() => {
    const intervalId = setInterval(() => {
      setDate(new Date().toLocaleDateString());
    }, 86400000);

    return () => clearInterval(intervalId);
  }, []);

  const onRemove = (productName) => {
    const updatedCart = cart.filter((item) => item.nom !== productName);
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const user = auth.currentUser;
      
      if (!user) {
        alert("Vous devez être connecté pour finaliser la commande");
        setIsLoading(false);
        return;
      }
      
      if (payer < total) {
        alert("Le montant payé est insuffisant");
        setIsLoading(false);
        return;
      }
      
      // Préparer les données de la commande
      const orderData = {
        userId: user.uid,
        userEmail: user.email,
        products: cart.map(item => ({
          productId: item.id,
          nom: item.nom,
          prix: item.prix,
          quantity: item.quantity,
          totalProduit: item.prix * item.quantity
        })),
        totalAmount: total,
        montantPaye: Number(payer),
        monnaieRendue: monaie,
        status: "non livré",
        dateCommande: date,
      };

      // URL d'API configurable (production) ou relative (dev)
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

      // Envoi de la commande au backend Express
      const response = await fetch(`${API_BASE_URL}/api/commandes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la création de la commande');
      }
      const result = await response.json();
      console.log("Commande enregistrée avec ID: ", result.id);
      
      // Vider le panier
      setCart([]);
      localStorage.removeItem('cart');
      
      // Afficher un message de succès
      alert("Commande enregistrée avec succès!");
      
      // Rediriger vers la page d'accueil ou une page de confirmation
      navigate('/appli', { replace: true });
      
    } catch (error) {
      console.error("Erreur lors de l'enregistrement de la commande:", error);
      alert("Une erreur est survenue: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className='commandex'>
      <div className='commandexx'>
        <div className='commandexxx'>
          <ul className='commandeul'>
            {cart.map((product) => (
              <li className='commandeli' key={product.nom}>
                <div className='commandexp'>
                  <div className='commandeximg'>
                    <img src={product.image} alt={product.nom} />
                  </div>
                  <div className='commandexnom'>
                    <div>{product.nom}</div>
                    <div>{product.prix}</div>
                    <div>{product.quantity}</div>
                  </div>
                  <button className='sortirr' onClick={() => onRemove(product.nom)}>❎</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div>Prix total : {total}</div>
        <input
          type="number"
          name="e"
          value={payer}
          placeholder="Enter la somme du client"
          onChange={(e) => setPayer(Number(e.target.value))}
        />
        <div>Monnaie : {monaie}</div>
        <div>{date}</div>
        <div>
          <button 
            onClick={handleSubmit} 
            disabled={isLoading || payer < total || cart.length === 0}
          >
            {isLoading ? 'Traitement...' : 'Payer'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Commande;