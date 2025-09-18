import { createContext, useContext, useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebaseConfig"; // Assure-toi que c'est le bon chemin vers `firebase.js`


const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const [produits, setProduits] = useState([]);

  useEffect(() => {
    const fetchCommandes = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "commandes"));
        const commandes = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        const produitsList = commandes.flatMap((commande) =>
          commande.products.map((produit) => ({
            ...produit,
            dateCommande: commande.dateCommande,
          }))
        );

        console.log("📦 Produits récupérés :", produitsList);
        setProduits(produitsList);
      } catch (error) {
        console.error("🔥 Erreur lors de la récupération des produits :", error);
      }
    };

    fetchCommandes();
  }, []);

  return (
    <DataContext.Provider value={{ produits }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
