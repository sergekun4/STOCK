import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import React from 'react';
import imageSrc from "./assets/u.jpg";
import Login from './login';
import Register from './register';
import Dashboard from './page/Dashboard';
import Commande from './page/commande';
import Produit from './page/admin/Produit';
import Cal from './page/admin/cal';
import Test from './page/admin/Test';
import Dash from './page/admin/Dash';
import Modifierproduit from './page/admin/Modifierproduit';
import Appli from './page/appli';  // Importez votre composant Appli
import './App.css';

function App() {
  const [position, setPosition] = useState(0);

  const moveImageLeft = () => {
    setPosition(prevPosition => prevPosition + 100);
  };

  const moveImageRight = () => {
    setPosition(prevPosition => prevPosition - 100);
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={
          <div className='section'>
            <Login moveRight={moveImageRight} />
            <Register moveLeft={moveImageLeft} />
            <div className="im">
              <img
                src={imageSrc}
                alt="Illustration"
                style={{ transform: `translateX(${position}%)` }}
              />
            </div>
          </div>
        } />
    
        <Route path="/dashboard/*" element={<Dashboard />} />
        <Route path="/appli" element={<Appli />} />
        <Route path="/Commande" element={<Commande />} /> {/* Ajoute cette ligne */}
        <Route path="/Dash" element={<Dash />} />
        <Route path="/Cal" element={<Cal />} />
        <Route path="/Test" element={<Test />} />
        <Route path="/Produit/*" element={<Produit />} />
        <Route path="/Modifierproduit" element={<Modifierproduit />} />
      </Routes>
    </Router>
  );
}

export default App;