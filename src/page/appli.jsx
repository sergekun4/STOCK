import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import './appli.css'
import{Input} from "./input.jsx"
import { useNavigate } from 'react-router-dom';
import{ProductRow} from "./ProductRow.jsx"
import{CategorieRow} from "./categorierow.jsx"
import { Newproduct } from './newproduct.jsx';
import image1 from './img/1.png'; // Import de l'image
import Slider from 'react-slick';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import commande from './commande';
import { db } from "../firebaseConfig.js";
import { collection, getDocs } from "firebase/firestore";



import { getAuth, onAuthStateChanged } from "firebase/auth";
import Chatbot from './Chatbot.jsx';

const PRODUCTT = () => {
  const [products, setProducts] = useState([]);
  const auth = getAuth();

  useEffect(() => {
    const fetchProducts = async () => {
      onAuthStateChanged(auth, async (user) => {
        if (!user) {
          console.error("❌ Utilisateur non authentifié");
          return;
        }
        
        console.log("✅ Utilisateur connecté:", user.uid);

        try {
          const querySnapshot = await getDocs(collection(db, "PRODUCT"));
          const productList = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data()
          }));

          console.log("📦 Produits récupérés :", productList);
          setProducts(productList);
        } catch (error) {
          console.error("🔥 Erreur lors de la récupération des produits:", error);
        }
      });
    };

    fetchProducts();
  }, []);

  return products;
};

function App() {
  const PRODUCTS = PRODUCTT();
  const categoriesSet = new Set(PRODUCTS.map(product => product.categorie));
  const categories = Array.from(categoriesSet); // Convertir en tableau
  const [search, setSearch] = useState('')  
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  

  const filteredProducts = PRODUCTS.filter(product => {
    // Filtrer par catégorie si une catégorie est sélectionnée
    if (selectedCategory && product.categorie !== selectedCategory) {
      return false;
    }

    // Filtrer par recherche
    if (search && !product.nom.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }

    return true;
  });

  const nouveauproduit = PRODUCTS.filter(product => {
    return product.stock === true;
  });
  
  const visible = PRODUCTS.filter(product => {
    if(search && !product.nom.includes(search))  {
      return false
    }
    return true
  })

   // Dans le composant parent
   const [cart, setcart] = useState(() => {
    const savedCart = localStorage.getItem("cart");
    return savedCart ? JSON.parse(savedCart) : [];
  });
   
  const addtocard = (product) => {
    setcart(prevCart => {
      const existingProduct = prevCart.find(item => item.nom === product.nom);
      let newCart;
      
      if (existingProduct) {
        newCart = prevCart.map(item => 
          item.nom === product.nom 
            ? { ...item, quantity: (item.quantity || 1) + 1 } 
            : item
        );
      } else {
        newCart = [...prevCart, { ...product, quantity: 1 }];
      }
      
      // Mettre à jour le localStorage immédiatement
      localStorage.setItem("cart", JSON.stringify(newCart));
      return newCart;
    });
  };


  const removeFromCart = (productName) => {
    setcart(prevCart => {
      const newCart = prevCart.filter((item) => item.nom !== productName);
      localStorage.setItem("cart", JSON.stringify(newCart));
      return newCart;
    });
  };
  
 
  const [isModalOpen, setModalOpen] = useState(false); // État pour la modal

  const openModal = () => {
    setModalOpen(true);
    // Applique le flou sur l'arrière-plan
};

const closeModal = () => {
    setModalOpen(false);
  // Enlève le flou de l'arrière-plan
};


  return (
    <>
       <div className="navpan">
      <div className="na">
        <div className="logo">logo</div>
        
        {/* Menu hamburger pour mobile */}
        <div className={`hamburger ${isMenuOpen ? 'active' : ''}`} onClick={() => setIsMenuOpen(!isMenuOpen)}>
          <span></span>
          <span></span>
          <span></span>
        </div>
        
        <div className="in">
          <Searchbar 
           search={search}
           onSearchChange={setSearch}
           
          />
          <button>rechercher</button>
        </div>
        <div className="l">
          <ul className={isMenuOpen ? 'active' : ''}>
            
            <li><button className='navpan' onClick={openModal}>panier</button></li> {/* Ouvre la modal */}
            <li><a href="/">se deconnecter</a></li>
           
          </ul>
          
        </div>
        

        
      </div>
      

      <div className="categorie">
        <h1>Categorie</h1>
        <div className="carou">
          <ul>
          <li>
                <button  className="caroubu" onClick={() => setSelectedCategory(null)}>
                  All
                </button>
              </li>
              {categories.map(cat => (
                <li key={cat}>
                  <button className="caroubu"onClick={() => setSelectedCategory(cat)}>
                    {cat}
                  </button>
                </li>
              ))}
          </ul>
        </div>
      </div>

      <div className="item">
        <div className="new">
          
          <h1>{selectedCategory ? `Produits dans ${selectedCategory}` : "Tous les produits"}</h1>
            
           <div className= "newp"> <Producttable products={filteredProducts} addtocard={addtocard} /></div>
          
        </div>
        <div className="conte">
          <div className="content">
            <div className="great">
              <h1>great value</h1>
              <Chatbot />
            </div>
            <div className="custo">
              <h1>custo</h1>
              
            </div>
          </div>
          <div className="popular">
            <h1>popular</h1>
            <Newprod products={nouveauproduit} />
           
          </div>
        </div>
      </div>

      <div className='mode'>
        {/* Affiche la modal si isModalOpen est vrai */}
        {isModalOpen && (
          <Modal onClose={() => setModalOpen(false)} 
          cart={cart}
          setCart={setcart}
          onRemove={removeFromCart} />
        )}
      </div>
    </div>
    </>
  )
}


function Searchbar ({search,onSearchChange}) {
   return <>
      
        <Input value={search} onChange={onSearchChange} placeholder= "rechercher..." />
      
   
   </>
}


function Producttable ({products , addtocard}) {
 

 
  const rows = products.map(product => (
    <ProductRow product={product} key={product.nom} addtocard={addtocard}/>
  ));
  return <table className='product-table'>
    <thead>
      <tr>
        <th><h2>nom</h2></th>
        <th><h2>prix</h2></th>
        <th></th>
        <th></th>
      </tr>
    </thead>
    <tbody>
     {rows}
    </tbody>
  </table>

}

function Newprod({ products }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const slideDelay = 9000;
  const maxIndex = Math.max(0, products.length - 3);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        return prevIndex >= maxIndex ? 0 : prevIndex + 1;
      });
    }, slideDelay);

    return () => clearInterval(interval);
  }, [maxIndex]);

  const visibleProducts = products.slice(currentIndex, currentIndex + 3);

  return (
    <div className="popa">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.8}}
          className="newprod-track"
        >
          {visibleProducts.map((product) => (
            <Newproduct product={product} key={product.nom} />
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}


function Modal({ onClose, cart, setCart, onRemove }) {
  const navigate = useNavigate();

   

  const handleCommande = () => {
    navigate('/commande'); // Redirige vers la page commande
  };

  // Mettre à jour le localStorage après chaque modification
  const updateLocalStorage = (updatedCart) => {
    console.log("Mise à jour du panier dans localStorage:", updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };
  const updateCart = (product, action) => {
    setCart(prevCart => {
      let updatedCart;

      if (action === "increase") {
        updatedCart = prevCart.map(item =>
          item.nom === product.nom ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else if (action === "decrease") {
        updatedCart = prevCart.map(item =>
          item.nom === product.nom ? { ...item, quantity: Math.max(1, item.quantity - 1) } : item
        );
      }

      // Mettre à jour le localStorage immédiatement
      localStorage.setItem("cart", JSON.stringify(updatedCart));
      return updatedCart;
    });
  };
  // Calculer le total
  const total = cart.reduce((sum, product) => {
    return sum + product.prix * product.quantity;
  }, 0);
  console.log('bienn', cart)
  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        className="modal-content"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h2>Votre Panier</h2>
        <div className='cont-panier'>
          <ul>
            {cart.map((product) => (
              <li key={product.nom}>
                <div className='panier'>
                  {/* Bouton de suppression */}
                  <button className='sortir' onClick={() => onRemove(product.nom)}>❎</button>
                  <div className='panier-nom'>
                    <div>{product.nom}</div>
                    <div>{product.prix}</div>
                  </div>

                  <div className='panier-img'>
                    <img src={product.image} alt={product.nom} />
                  </div>

                  <div className='butto'>
              <button onClick={() => updateCart(product, "decrease")}> - </button>
                {product.quantity}
                
              <button onClick={() => updateCart(product, "increase")}> + </button>
              </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <h3>Total: {total} FCA</h3>
        <button className='comande' onClick={handleCommande}>Commander</button>
        <button className='out' onClick={onClose}>Fermer</button>

      </motion.div>
    </motion.div>
  );
}



export default App
