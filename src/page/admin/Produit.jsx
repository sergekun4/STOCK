import './modifierprod.css';
import Modifierproduit from './Modifierproduit.jsx';
import Modifcategorie from './Modifiercategorie.jsx'
import Ajoutcategorie from './Ajoutcategorie.jsx';
import Ajoutproduit from './Ajoutproduit.jsx';
import Suppcategorie from './Supcategorie.jsx';
import Supproduit from './supproduit.jsx';
import { Routes, Route, Link, Outlet } from 'react-router-dom';

import { useDatas } from "../../context/data.jsx"
import { useEffect, useState } from 'react';




const Produit = () => {
    const panier  = useDatas();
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
    
    console.log('produit',PRODUCTS)

  return (
    
    <>
      <nav className="prodnav">
        <ul>
          <li>
            <Link to="/dashboard/produit/ajouter">Ajouter produit</Link>
          </li>
          <li>
            <Link to="/dashboard/produit/supprimer">Supprimer produit</Link>
          </li>
          <li>
            <Link to="/dashboard/produit/modifier">Modifier produit</Link>
          </li>
          <li>
            <Link to="/dashboard/produit/categorie/ajouter">Ajouter CATEGORIE</Link>
          </li>
          <li>
            <Link to="/dashboard/produit/categorie/supprimer">Supprimer CATEGORIE</Link>
          </li>
          <li>
            <Link to="/dashboard/produit/categorie/modifier">Modifier CATEGORIE</Link>
          </li>
        </ul>
      </nav>
      <div className="main">
        <div className="contenue">
          <Routes>
            <Route path="/" element={<Modifierproduit />} />
            <Route path="/ajouter" element={<Ajoutproduit />} />
            <Route path="/supprimer" element={< Supproduit/>} />
            <Route path="/modifier" element={< Modifierproduit/>} />
            <Route path="/categorie">
              <Route path="ajouter" element={< Ajoutcategorie/>} />
              <Route path="supprimer" element={< Suppcategorie/>} />
              <Route path="modifier" element={< Modifcategorie/>} />
            </Route>
          </Routes>
        </div>
        <div className="recherche">
          <div className="list">
            <div className="head">
              <input type="text" name="" placeholder="recherche" />
            </div>
            <div className="post">
              <h1>Liste des Produits</h1>
              <div className="poi">
                <div>Nom</div>
                <div>Prix</div>
                <div>Quantité</div>
              </div>
                        
              {PRODUCTS.length === 0 ? (
  <p>Chargement ou aucun produit trouvé</p>
) : (
  PRODUCTS.map((Produts) => (
    <div className="po" key={Produts.id || Produts.nom}>
      <div>{Produts.nom}</div>
      <div>{Produts.prix}</div>
      <div>{Produts.quantite}</div>
    </div>
  ))
)}

               
            </div>
          </div>
        </div>
      </div>
    </>

  );
};

export default Produit;