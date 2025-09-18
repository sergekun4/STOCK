import { createContext, useContext, useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebaseConfig"; // Assure-toi que c'est le bon chemin vers `firebase.js`


const newDataContext = createContext();

export const NewDataProvider = ({ children }) => {
  const [produits, setProduits] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      

        try {
          const querySnapshot = await getDocs(collection(db, "PRODUCT"));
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
    <newDataContext.Provider value={{ produits }}>
      {children}
    </newDataContext.Provider>
  );
};

export const useDatas = () => useContext(newDataContext);
