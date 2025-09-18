import { createContext, useContext, useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebaseConfig";

const newCommandeContext = createContext();

export const NewCommandeProvider = ({ children }) => {
  const [commande, setCommandes] = useState([]);

  useEffect(() => {
    const fetchCommandes = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "commandes"));
        const commandesList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        console.log("📦 Commandes récupérées :", commandesList);
        setCommandes(commandesList);
      } catch (error) {
        console.error("🔥 Erreur lors de la récupération des commandes :", error);
      }
    };

    fetchCommandes();
  }, []);

  return (
    <newCommandeContext.Provider value={commande}>
      {children}
    </newCommandeContext.Provider>
  );
};

export const useDataa = () => useContext(newCommandeContext);
