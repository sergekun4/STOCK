import { createContext, useContext, useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebaseConfig"; // Assure-toi que c'est le bon chemin vers `firebase.js`


const CATContext = createContext();

export const NewCATDataProvider = ({ children }) => {
  const [produits, setProduits] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      

        try {
          const querySnapshot = await getDocs(collection(db, "categorie"));
          const productList = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data()
          }));

          console.log("📦 Produits récupérés :", productList);
          setProduits(productList);
        } catch (error) {
          console.error("🔥 Erreur lors de la récupération des produits:", error);
        }
      
    };

    fetchProducts();
  }, []);


  return (
    <CATContext.Provider value={{ produits }}>
      {children}
    </CATContext.Provider>
  );
};

export const cadata = () => useContext(CATContext);
