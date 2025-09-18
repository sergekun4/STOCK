import React, {useEffect, useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import './cal.css';
import { useData } from "../../context/DataContext";
const panierr = {
  produits: [
    {
      nom: "Produit A",
      quantite: 1,
      prixUnitaire: "1500 FCFA",
      prixTotal: "1500 FCFA",
  
      date: "02/11/2024",
    },
    {
      nom: "Produit A",
      quantite: 9,
      prixUnitaire: "1500 FCFA",
      prixTotal: "1500 FCFA",
  
      date: "03/11/2024",
    },
    {
      nom: "iphone",
      quantite: 4,
      prixUnitaire: "13500 FCFA",
      prixTotal: "1500 FCFA",
  
      date: "10/11/2024",
    },
    {
      nom: "Produit B",
     quantite: 1,
      prixUnitaire: "1500 FCFA",
      prixTotal: "1500 FCFA",
  
      date: "05/10/2024",
    },
    {
      nom: "Produit C",
      quantite: 1,
      prixUnitaire: "1500 FCFA",
      prixTotal: "1500 FCFA",
  
      date: "15/11/2024",
    },
    {
      nom: "Produit D",
      quantite: 1,
      prixUnitaire: "1500 FCFA",
      prixTotal: "1500 FCFA",
  
      date: "16/09/2024",
    },
    {
      nom: "Produit E",
      quantite: 1,
      prixUnitaire: "1500 FCFA",
      prixTotal: "1500 FCFA",
  
      date: "25/01/2024",
      
    },
    {
      nom: "Produit A",
      quantite: 1,
      prixUnitaire: "1500 FCFA",
      prixTotal: "1500 FCFA",
  
      date: "25/01/2024",
      
    },
  ],
};




const Cal= () => {
 
  const panier = useData();
const [products, setProducts] = useState([]);

useEffect(() => {
  if (panier && typeof panier === 'object' && !Array.isArray(panier)) {
    // Convertir l'objet de commandes en tableau
    const commandesArray = Object.values(panier);
    console.log("Tableau de commandes:", commandesArray);
    setProducts(commandesArray);
    console.log("🎯 PANIER TYPE :", Array.isArray(panier) ? "Array" : typeof panier);
console.log("📦 CONTENU DU PANIER :", panier);
  }
}, [panier]);

  const [selectedDate, setSelectedDate] = useState(null);

  // Extraire les données par date
 const getSalesByDate = (date) => {
  const formattedDate = format(new Date(date), "dd/MM/yyyy");
  console.log("Date formatée:", formattedDate);
  console.log("Products avant filtre:", products);
  
  const filtered = panier.produits.filter((produit) => {
    console.log("Date dans produit:", produit.dateCommande);
    return produit.dateCommande === formattedDate;
  });
  
  console.log("Résultat filtré:", filtered);
  return filtered;
};
  const handleDateChange = (event) => {
    // Récupère la valeur de l'input date
    setSelectedDate(event.target.value);
  };
  const salesForSelectedDate = selectedDate ? getSalesByDate(selectedDate) : [];


  console.log('u',salesForSelectedDate)
  return (

    <div className="calendar-container">
      
      <h2>Calendrier - Novembre 2024</h2>
      <div className="calendar">
      
      <input
        type="date"
        onChange={handleDateChange}
        value={selectedDate || ""}
      />
      </div>

      <div className="history">
  {selectedDate ? (
    <>
      <h3 className="history-title">
        Historique des ventes pour le {format(new Date(selectedDate), 'dd/MM/yyyy')} :
      </h3>
      {salesForSelectedDate.length > 0 ? (
        <table className="sales-table">
          <thead>
            <tr>
              <th className="table-header">Nom du produit</th>
              <th className="table-header">Quantité</th>
              <th className="table-header">Prix Total</th>
            </tr>
          </thead>
          <tbody>
            {salesForSelectedDate.map((sale, index) => (
              <tr key={index} className="table-row">
                <td className="table-cell">{sale.nom}</td>
                <td className="table-cell">{sale.quantity}</td>
                <td className="table-cell">{sale.totalProduit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="no-sales">Aucune vente enregistrée.</p>
      )}
    </>
  ) : (
    <p className="no-date">Cliquez sur un jour pour afficher l'historique des ventes.</p>
  )}
</div>

    </div>
  );
};

export default Cal;

