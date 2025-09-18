import './produit.css';
import { db } from "../../firebaseConfig";
import { useDatas } from "../../context/data.jsx"
import { useEffect, useState } from 'react';
import { cadata } from "../../context/cadata.jsx"
import { doc, updateDoc } from "firebase/firestore";
const Modifiercategorie = ({produit}) => {

    const [selectedId, setSelectedId] = useState(null);
    const [formData, setFormData] = useState({
      nom: ''
     
    });
   



    const panier  = cadata();
                console.log("Tableau :", panier);
                const [PRODUCTS , setPRODUCTS] = useState([]);
            
                useEffect(() => {
                  if (Array.isArray(panier)) {
                    // Si panier est déjà un tableau (ton cas actuellement)
                    const flattenPanier = panier.flat(); // 👈 Corrige ici
                    setPRODUCTS(flattenPanier);
                
                  } else if (panier && typeof panier === 'object') {
                    // Si c’est un objet, on le transforme en tableau
                    const commandesArray = Object.values(panier).flat(); // 👈 Au cas où aussi
                    setPRODUCTS(commandesArray);
                   
                  } else {
                    console.warn("⚠️ Panier vide ou format inattendu :", panier);
                  }
                }, [panier]);

                console.log("peooe",PRODUCTS)
                 const categories = [...new Set(PRODUCTS.map((produit) => produit.nom))];





                 useEffect(() => {
                    if (produit) {
                      setFormData({
                        nom: produit.nom,
                       
                        
                      });
                      setSelectedId(produit.id);
                    }
                  }, [produit]);
                
                  const handleChange = (e) => {
                    const { name, value } = e.target;
                
                    if (name === "nom") {
                      const selectedProduit = PRODUCTS.find(p => p.nom === value);
                      if (selectedProduit) {
                        setFormData({
                          nom: selectedProduit.nom,
                         
                        });
                        setSelectedId(selectedProduit.id);
                      } else {
                        setFormData({ ...formData, nom: value });
                      }
                    } else {
                      setFormData({ ...formData, [name]: value });
                    }
                  };
                
                
                  const handleSubmit = async () => {
                    if (!selectedId) {
                      alert("Veuillez sélectionner un produit à modifier.");
                      return;
                    }
                
                  
                
                    const produitRef = doc(db, "categorie", selectedId);
                
                    await updateDoc(produitRef, {
                      ...formData
                    });
                
                    alert("categorie modifié avec succès !");
                  };
            
    return (
        <>
            <section>
                <div className="color"></div>
                <div className="color"></div>
                <div className="color"></div>
                <div className="box">
                    <div className="container">
                        <div className="square" style={{ '--i': 0 }}></div>
                        <div className="square" style={{ '--i': 1 }}></div>
                        <div className="square" style={{ '--i': 2 }}></div>
                        <div className="square" style={{ '--i': 3 }}></div>
                        <div className="square" style={{ '--i': 4 }}></div>
                        <div className="form">
                            <h2>Modifier une categorie</h2>
                            <div class="custom-select">
                                <select  name="nom" value={formData.nom} onChange={handleChange}>
                                   <option value="">Sélectionnez une option</option>
                                      {categories.map((categorie,index)=>
                                        <option key={index} value={categorie}>{categorie}</option>
                                      )}
                                            
                                </select>
                            </div>
                            <div className="inputbox">
                                <input type="text" name="nom" placeholder="Nom"   value={formData.nom} onChange={handleChange}/>
                            </div>
                           
                            
                            <div className="inputbox">
                                <input type="submit" name="v" value="Modifier" onClick={handleSubmit}/>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Modifiercategorie;
