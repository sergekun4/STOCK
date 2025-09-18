import './produit.css';
import { db } from "../../firebaseConfig";
import { doc, updateDoc } from "firebase/firestore";
import { useDatas } from "../../context/data.jsx";
import { cadata } from "../../context/cadata.jsx";
import { useEffect, useState } from 'react';
import axios from 'axios'; // N'oublie pas d'importer axios !

const Modifierproduit = ({ produit }) => {
  const panier = useDatas();
  const [PRODUCTS, setPRODUCTS] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [formData, setFormData] = useState({
    nom: '',
    prix: '',
    quantite: '',
    categorie: '',
    image: ''
  });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    if (produit) {
      setFormData({
        nom: produit.nom,
        prix: produit.prix,
        quantite: produit.quantite,
        categorie: produit.categorie,
        image: produit.image,
        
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
          prix: selectedProduit.prix,
          quantite: selectedProduit.quantite,
          categorie: selectedProduit.categorie,
          image: selectedProduit.image,

        });
        setSelectedId(selectedProduit.id);
      } else {
        setFormData({ ...formData, nom: value });
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleImageUpload = async () => {
    if (!imageFile) return formData.image;

    const uploadData = new FormData();
    uploadData.append("file", imageFile);
    uploadData.append("upload_preset", "leekun");

    const response = await axios.post(
      "https://api.cloudinary.com/v1_1/diuzqrkc1/image/upload",
      uploadData
    );

    return response.data.secure_url;
  };

  const handleSubmit = async () => {
    if (!selectedId) {
      alert("Veuillez sélectionner un produit à modifier.");
      return;
    }

    const imageUrl = await handleImageUpload();

    const produitRef = doc(db, "PRODUCT", selectedId);

    await updateDoc(produitRef, {
      ...formData,
      image: imageUrl,
    });

    alert("Produit modifié avec succès !");
  };

  useEffect(() => {
    if (Array.isArray(panier)) {
      setPRODUCTS(panier.flat());
    } else if (panier && typeof panier === 'object') {
      const commandesArray = Object.values(panier).flat();
      setPRODUCTS(commandesArray);
    } else {
      console.warn("⚠️ Panier vide ou format inattendu :", panier);
    }
  }, [panier]);

  const noms = [...new Set(PRODUCTS.map((p) => p.nom))];

   const catego  = cadata();
                  console.log("Tableau :", panier);
                  const [CATEGORIE , setCATEGORIE] = useState([]);
              
                  useEffect(() => {
                    if (Array.isArray(catego)) {
                      // Si panier est déjà un tableau (ton cas actuellement)
                      const flattencatego = catego.flat(); // 👈 Corrige ici
                      setCATEGORIE(flattencatego);
                  
                    } else if (catego && typeof catego === 'object') {
                      // Si c’est un objet, on le transforme en tableau
                      const commandesArray = Object.values(catego).flat(); // 👈 Au cas où aussi
                      setCATEGORIE(commandesArray);
                     
                    } else {
                      console.warn("⚠️ Panier vide ou format inattendu :", catego);
                    }
                  }, [catego]);
  
                  console.log("peooe",catego)
                   const categories = [...new Set(CATEGORIE.map((produit) => produit.nom))];
  

  return (
    <section>
      <div className="color"></div>
      <div className="color"></div>
      <div className="color"></div>
      <div className="box">
        <div className="container">
          {[...Array(5)].map((_, i) => (
            <div className="square" key={i} style={{ '--i': i }}></div>
          ))}
          <div className="form">
            <h2>Modifier un produit</h2>
            <div className="custom-select">
              <select name="nom" value={formData.nom} onChange={handleChange}>
                <option value="">Sélectionnez le produit</option>
                {noms.map((nom, index) => (
                  <option key={index} value={nom}>{nom}</option>
                ))}
              </select>
            </div>
            <div className="inputbox">
              <input
                type="number"
                name="quantite"
                placeholder="quantite"
                value={formData.quantite}
                onChange={handleChange}
              />
            </div>
            <div className="inputbox">
              <input
                type="number"
                name="prix"
                placeholder="prix"
                value={formData.prix}
                onChange={handleChange}
              />
            </div>
            <div className="custom-file-upload">
              <label htmlFor="file-upload" className="custom-label">
                Choisir un fichier<span className="icon">📁</span>
              </label>
              <input
                id="file-upload"
                type="file"
                onChange={(e) => setImageFile(e.target.files[0])}
              />
            </div>
            <div className="custom-select">
              <select
                name="categorie"
                value={formData.categorie}
                onChange={handleChange}
              >
                <option value="">Sélectionnez une option</option>
                {categories.map((categorie, index) => (
                  <option key={index} value={categorie}>{categorie}</option>
                ))}
              </select>
            </div>
            
            <div className="inputbox">
               <input type="submit" name="v" value="Modifier" onClick={handleSubmit} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Modifierproduit;

 //<input type="submit" name="v" value="Modifier" onClick={handleSubmit} />