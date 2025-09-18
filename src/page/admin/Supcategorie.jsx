import './produit.css';
import { useDatas } from "../../context/data.jsx"
import { useEffect, useState } from 'react';
import { cadata } from "../../context/cadata.jsx"

import { doc, deleteDoc } from "firebase/firestore";
import { db } from "../../firebaseConfig";


const Suppcategorie = () => {
  const [selectedNom, setSelectedNom] = useState("");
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
             const categories = [...new Set(PRODUCTS.map((produit) => produit.nom))];


                   
                              const handleDelete = async (e) => {
                               e.preventDefault();
                             
                               if (!selectedNom) {
                                 alert("Veuillez sélectionner un produit à supprimer.");
                                 return;
                               }
                             
                               const selectedProduit = PRODUCTS.find(p => p.nom === selectedNom);
                             
                               if (!selectedProduit || !selectedProduit.id) {
                                 alert("Produit introuvable ou sans ID.");
                                 return;
                               }
                             
                               const confirmDelete = window.confirm(`Supprimer le produit "${selectedNom}" ?`);
                               if (!confirmDelete) return;
                             
                               try {
                                 await deleteDoc(doc(db, "categorie", selectedProduit.id));
                                 alert("Produit supprimé avec succès !");
                                 // Optionnel : Met à jour l'affichage sans recharger
                                 setPRODUCTS(PRODUCTS.filter(p => p.id !== selectedProduit.id));
                                 setSelectedNom("");
                               } catch (error) {
                                 console.error("Erreur lors de la suppression :", error);
                                 alert("Erreur lors de la suppression.");
                               }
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
                            <h2>Supprimer une categorie</h2>
                            <div class="custom-select">
                                <select   value={selectedNom} onChange={(e) => setSelectedNom(e.target.value)}>
                                   <option value="">Sélectionnez une option</option>
                                      {categories.map((categorie,index)=>
                                        <option key={index} value={categorie}>{categorie}</option>
                                      )}
                                            
                                </select>
                            </div>
                           
                            <div className="inputbox">
                                <input type="submit" name="v" value="Supprimer" onClick={handleDelete} />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Suppcategorie;
