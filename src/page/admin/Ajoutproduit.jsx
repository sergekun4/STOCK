import './produit.css';
import axios from "axios";
import { db } from "../../firebaseConfig";

import { collection, addDoc } from "firebase/firestore";


import { useDatas } from "../../context/data.jsx"
import { cadata } from "../../context/cadata.jsx"
import { useEffect, useState } from 'react';







const Ajoutproduit = () => {
   
const [nom, setNom] = useState('');
const [quantite, setQuantite] = useState('');
const [prix, setPrix] = useState('');
const [image, setImage] = useState(null);
const [categorie, setCategorie] = useState('');
const [isLoading, setIsLoading] = useState(false);

const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    // 1. Upload image sur Cloudinary
    const formData = new FormData();
    formData.append("file", image);
    formData.append("upload_preset", "leekun"); // à remplacer par ton preset
  
    const cloudinaryRes = await fetch("https://api.cloudinary.com/v1_1/diuzqrkc1/image/upload", {
      method: "POST",
      body: formData,
    });
  
    const cloudinaryData = await cloudinaryRes.json();
    const imageUrl = cloudinaryData.secure_url;
  
    // 2. Envoie à Firestore via ton API backend ou directement via firebase SDK
    const newProduct = {
      nom,
      quantite: parseInt(quantite),
      prix: parseInt(prix),
      categorie,
      image: imageUrl,
      stock: true,
    };
  
    // Si tu utilises Firebase SDK :
    await addDoc(collection(db, "PRODUCT"), newProduct);
    alert("Produit ajouté avec succès !");

  };
  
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
                            <h2>Ajouter un produit</h2>
                            
                            <div className="inputbox">
                                <input type="text" name="nom" placeholder="Nom" value={nom} onChange={(e) => setNom(e.target.value)}/>
                            </div>
                            <div className="inputbox">
                                <input type="number" name="quantier" placeholder="quantite" value={quantite} onChange={(e) => setQuantite(e.target.value)} />
                            </div>
                            <div className="inputbox">
                                <input type="number" name="prix" placeholder="prix" value ={prix} onChange={(e) => setPrix(e.target.value)}  />
                            </div>
                            <div class="custom-file-upload">
                               <label for="file-upload" class="custom-label">
                                    Choisir un fichier<span class="icon">📁</span>
                               </label>
                                <input id="file-upload" type="file"  onChange={(e) => setImage(e.target.files[0])}/>
                            </div>
                            <div class="custom-select">
                                <select  value={categorie} onChange={(e) => setCategorie(e.target.value)}>
                                    
                                   <option value="">Sélectionnez une option</option>
                                      {categories.map((categorie,index)=>
                                        <option key={index} value={categorie}>{categorie}</option>
                                      )}
                                            
                                </select>
                            </div>
                            
                            <div className="inputbox">
                                <input type="submit" name="v" value={isLoading ? 'Traitement...' : 'AJOUTER'}  onClick={handleSubmit}/>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Ajoutproduit;
