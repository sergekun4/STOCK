import './produit.css';
import { db } from "../../firebaseConfig";

import { collection, addDoc } from "firebase/firestore";


import { useDatas } from "../../context/data.jsx"
import { useEffect, useState } from 'react';


const Ajoutcategorie = () => {

    const [nom, setNom] = useState('');
    const handlesubmit = async(e)=>{
        e.Preventdefault

        const newcategorie = {
            nom,
            
          };

           await addDoc(collection(db, "categorie"), newcategorie);
              alert("Produit ajouté avec succès !");
          
    }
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
                            <h2>Ajouter une Categorie</h2>
                            <div className="inputbox">
                                <input type="text" name="nom" placeholder="Nom" value={nom} onChange={(e) => setNom((e.target.value))}/>
                            </div>
                            
                           
                            <div className="inputbox">
                                <input type="submit" name="v" value="Ajouter" onClick={handlesubmit} />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Ajoutcategorie;
