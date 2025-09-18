
import { Bar, PolarArea } from "react-chartjs-2";


import { parse, format } from "date-fns";
import { createContext, useContext,useState, useEffect } from "react";
import { collection,getDocs } from "firebase/firestore";
import { db } from "../../firebaseConfig";

import { getAuth, onAuthStateChanged } from "firebase/auth";
import '../Dashboard.css';
import {
  Chart as ChartJS,
  RadialLinearScale,
  ArcElement,
  CategoryScale, // Échelle pour les catégories (axe X)
  LinearScale,   // Échelle pour les valeurs linéaires (axe Y)
  BarElement,    // Type de graphique en barres
  Title,         // Titre du graphique
  Tooltip,       // Infobulles
  Legend,        // Légende
} from "chart.js";

// Enregistrer les composants nécessaires
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);
ChartJS.register(RadialLinearScale, ArcElement, Tooltip, Legend);
import { useData } from "../../context/DataContext";


const Dash = () => {
  const panier = useData(); // Récupère les produits chargés

  const [selectedYear, setSelectedYear] = useState('');
  const [availableYears, setAvailableYears] = useState([]);
  console.log('ayoo',panier)

  useEffect(() => {
    if (panier.produits.length === 0) return; // Attendre que les données soient chargées

    const quant = (produits, cle) => {
      return produits.reduce((acc, produit) => {
        if (!produit.dateCommande) return acc; // Ignore les produits sans date

        const date = parse(produit.dateCommande, "dd/MM/yyyy", new Date());
        if (isNaN(date)) return acc; // Ignore les dates invalides

        let key;
        if (cle === "jour") key = format(date, "dd/MM/yyyy");
        else if (cle === "mois") key = format(date, "MM/yyyy");
        else if (cle === "annee") key = format(date, "yyyy");

        if (!acc[key]) acc[key] = 0;
        acc[key] += produit.quantity || 0; // Ajoute la quantité du produit

        return acc;
      }, {});
    };

    const regrouperPar = (produits, cle) => {
      return produits.reduce((acc, produit) => {
        if (!produit.dateCommande) return acc; // Ignore les produits sans date

        const date = parse(produit.dateCommande, "dd/MM/yyyy", new Date());
        if (isNaN(date)) return acc; // Ignore les dates invalides

        let key;
        if (cle === "jour") key = format(date, "dd/MM/yyyy");
        else if (cle === "mois") key = format(date, "MM/yyyy");
        else if (cle === "annee") key = format(date, "yyyy");

        if (!acc[key]) acc[key] = 0;
        acc[key] += produit.totalProduit || 0; // Ajoute le total vendu

        return acc;
      }, {});
    };

    // setQuantiteParJour(quant(panier.produits, "jour"));
    // setQuantiteParMois(quant(panier.produits, "mois"));
    // setQuantiteParAnnee(quant(panier.produits, "annee"));

    // setVentesParJour(regrouperPar(panier.produits, "jour"));
    // setVentesParMois(regrouperPar(panier.produits, "mois"));
    // setVentesParAnnee(regrouperPar(panier.produits, "annee"));
  }, [panier.produits]); // Exécute seulement lorsque les produits sont mis à jour

  // Met à jour la liste des années disponibles dès que les produits changent
  useEffect(() => {
    if (panier.produits.length === 0) return;
    const years = Array.from(
      new Set(
        panier.produits
          .filter((p) => p.dateCommande)
          .map((p) => {
            const parts = p.dateCommande.split('/');
            return parts[2];
          })
      )
    ).sort();
    setAvailableYears(years);
    if (!selectedYear && years.length > 0) setSelectedYear(years[0]);
  }, [panier.produits]);

  // Filtrage des produits selon l'année sélectionnée
  const produitsFiltres = selectedYear
    ? panier.produits.filter((p) => {
        if (!p.dateCommande) return false;
        const parts = p.dateCommande.split('/');
        return parts[2] === selectedYear;
      })
    : panier.produits;

  // Fonctions de regroupement adaptées pour utiliser produitsFiltres
  const quant = (produits, cle) => {
    return produits.reduce((acc, produit) => {
      if (!produit.dateCommande) return acc;
      const date = parse(produit.dateCommande, "dd/MM/yyyy", new Date());
      if (isNaN(date)) return acc;
      let key;
      if (cle === "jour") key = format(date, "dd/MM/yyyy");
      else if (cle === "mois") key = format(date, "MM/yyyy");
      else if (cle === "annee") key = format(date, "yyyy");
      if (!acc[key]) acc[key] = 0;
      acc[key] += produit.quantity || 0;
      return acc;
    }, {});
  };
  const regrouperPar = (produits, cle) => {
    return produits.reduce((acc, produit) => {
      if (!produit.dateCommande) return acc;
      const date = parse(produit.dateCommande, "dd/MM/yyyy", new Date());
      if (isNaN(date)) return acc;
      let key;
      if (cle === "jour") key = format(date, "dd/MM/yyyy");
      else if (cle === "mois") key = format(date, "MM/yyyy");
      else if (cle === "annee") key = format(date, "yyyy");
      if (!acc[key]) acc[key] = 0;
      acc[key] += produit.totalProduit || 0;
      return acc;
    }, {});
  };

  // Données filtrées pour les graphiques
  const quantiteParJour = quant(produitsFiltres, "jour");
  const quantiteParMois = quant(produitsFiltres, "mois");
  const quantiteParAnnee = quant(produitsFiltres, "annee");
  const ventesParJour = regrouperPar(produitsFiltres, "jour");
  const ventesParMois = regrouperPar(produitsFiltres, "mois");
  const ventesParAnnee = regrouperPar(produitsFiltres, "annee");


const preparerDonneesPourChart = (donnees) => {
  return {
    labels: Object.keys(donnees), // Les clés (jours, mois ou années)
    datasets: [
      {
        label: "Total des ventes (FCFA)",
        data: Object.values(donnees), // Les valeurs
        backgroundColor: "rgba(75, 192, 192, 0.5)",
        borderColor: "rgba(75, 192, 192, 1)",
        borderWidth: 1,
      },
    ],
  };
};




const donneesParJour = preparerDonneesPourChart(ventesParJour);
const donneesParMois = preparerDonneesPourChart(ventesParMois);
const donneesParAnnee = preparerDonneesPourChart(ventesParAnnee);

const qParJour = preparerDonneesPourChart(ventesParJour);
const qParMois = preparerDonneesPourChart(ventesParMois);
const qParAnnee = preparerDonneesPourChart(ventesParAnnee);


  const sommePrix = produitsFiltres.reduce((somme, produit) => {
    const prix = produit.totalProduit; // Supprimer "FCFA" et convertir en entier
    return somme + prix;
  }, 0);

  const quantite =  produitsFiltres.reduce((quant,produit)=>{
    const q = produit.quantity;
    return quant + q;
  },0)


   const [selectMonth , setSelectMonth] = useState(null);
   const [chartData, setChartData] = useState(null);
   
   
  
   const getQuantiteParMois = (date) => {

    if (!date) return {};
    const [anneeSelectionnee, moisSelectionne] = date.split("-");

   const produitsFiltrés = panier.produits.filter((produit) => {
    if (!produit.dateCommande) return false; // Vérifier si la date existe

    const [jour, mois, annee] = produit.dateCommande.split("/"); // Format "dd/MM/yyyy"
    return mois === moisSelectionne && annee === anneeSelectionnee;
  });

  // Calculer la quantité totale par produit
  
  const quantiteParProduit = produitsFiltrés.reduce((acc, produit) => {
    // Vérifier si la quantité existe et est un nombre valide
    let quantite = produit.quantite;
    
    if (!quantite || isNaN(quantite)) {
      console.warn(`Quantité invalide pour ${produit.nom}:`, produit.quantite);
      quantite = 0; // Si la quantité est invalide, on met 0
    } else {
      quantite = parseInt(quantite, 10);
    }

    if (!acc[produit.nom]) {
      acc[produit.nom] = 0;
    }

    acc[produit.nom] += produit.quantity;
    return acc;
  }, {});
 
  console.log("Données filtrées pr le gra :", quantiteParProduit); // Vérification console
  return quantiteParProduit;
  

  };
  const handleDateChange = (event) => {
    const month = event.target.value;
    setSelectMonth(month);
    updateChartData(getQuantiteParMois(month));
  };
  
  const updateChartData = (quantiteParProduit) => {
    const labels = Object.keys(quantiteParProduit); // Les noms des produits
    const data = Object.values(quantiteParProduit); // Les quantités
    const backgroundColor = labels.map(() =>
      `rgb(${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)})`
    );
  
    const newData = {
      labels: labels,
      datasets: [
        {
          label: "Produits vendus",
          data: data,
          backgroundColor: backgroundColor,
        },
      ],
    };
  
    setChartData(newData); // Mettre à jour l'état avec les nouvelles données
  };
  // Préparation des données pour le graphique en cercle (par jour)
  const donneesCercleParJour = {
    labels: Object.keys(ventesParJour),
    datasets: [
      {
        label: "Ventes par jour",
        data: Object.values(ventesParJour),
        backgroundColor: Object.keys(ventesParJour).map(
          () =>
            `rgb(${Math.floor(Math.random() * 255)}, ${Math.floor(
              Math.random() * 255
            )}, ${Math.floor(Math.random() * 255)})`
        ),
      },
    ],
  };
  return (
    <>
      <div className='stat'>
        <div className='stat1'>
          <h3>Nombre de vente</h3>
          <p>{sommePrix} FCFA</p>

        </div>
        <div className='stat1'>
          <h3>Totale de vente</h3>
          <p>{quantite}</p>
        </div>
        <div className='stat1'>
          <h3>Choisir l'année</h3>
          <select value={selectedYear} onChange={e => setSelectedYear(e.target.value)}>
            {availableYears.map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <h1></h1>
        </div>
      </div>
      <div className='chart'>
        <div className='chart1'>
        <label htmlFor="mois">Statistiques par mois :</label>
        <Bar data={donneesParMois} options={{ responsive: true}} />
        </div>
        <div className='chart2'>
        <label htmlFor="mois">Statistiques par année :</label>
        <Bar data={donneesParAnnee} options={{ responsive: true }} />
        </div>
      </div>
      <div className='chartx'>
        <div className='chartx1'>
          {/* <Bar data={donneesParJour} options={{ responsive: true }} /> */}
          <label htmlFor="mois">Statistiques par jour :</label>
          <PolarArea data={donneesCercleParJour} />
        </div>
        <div className='chartx2'>
          <h3>
          <label htmlFor="mois">Choisissez un mois :</label>
      <input type="month" id="mois" onChange={handleDateChange} />

      
          {chartData ? (
        <PolarArea data={chartData} />
          ) : (
            <PolarArea data={donneesParMois} />
             )}
          </h3>
          
        </div>
      </div>
    </>
  );
};
export default Dash;
