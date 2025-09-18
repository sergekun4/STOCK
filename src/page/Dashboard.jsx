import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import Produit from './admin/Produit';
import Cal from './admin/cal';
import Test from './admin/Test';
import Dash from './admin/Dash';
import Profile from './admin/Profile';
import Modifierproduit from './admin/Modifierproduit'; // Ajouté pour une route globale
import './Dashboard.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCoffee } from '@fortawesome/free-solid-svg-icons';
import { faCubes } from '@fortawesome/free-solid-svg-icons';
import { faCalendarDays } from '@fortawesome/free-solid-svg-icons';
import { faGear } from '@fortawesome/free-solid-svg-icons';
import { faGift } from '@fortawesome/free-solid-svg-icons';
import { faPersonWalkingArrowRight} from '@fortawesome/free-solid-svg-icons';
import { faUserShield } from '@fortawesome/free-solid-svg-icons';
import { DataProvider } from "../context/DataContext";
import { NewDataProvider } from '../context/data'
import { NewCATDataProvider } from '../context/cadata';
import { NewCommandeProvider } from "../context/datacomande.jsx";
import React, { useState } from 'react';

// Composant séparé pour utiliser useNavigate
function DashboardContent() {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    // Fonction de déconnexion
    const handleLogout = () => {
        // Supprimer les données d'authentification du localStorage
        localStorage.removeItem('user');
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('userRole');
        
        // Supprimer toutes les autres données de session si nécessaire
        sessionStorage.clear();
        
        // Afficher un message de confirmation
        alert('Déconnexion réussie !');
        
        // Rediriger vers la page de connexion
        navigate('/');
    };

    return (
        <>
            <div className="contentd">
                {/* Bouton burger visible sur mobile */}
                <button
                    className={`burger${menuOpen ? ' menu-open' : ''}`}
                    onClick={() => setMenuOpen((open) => !open)}
                    aria-label="Ouvrir le menu"
                >
                    <span />
                    <span />
                    <span />
                </button>
                {/* Menu latéral */}
                <nav className={`navd${menuOpen ? ' open' : ''}`}
                    onClick={() => setMenuOpen(false)} // ferme le menu si on clique sur le menu
                >
                    <div className="logo1">
                        <div className="perso">🧟</div>
                        <h1></h1>
                    </div>
                    <ul onClick={e => e.stopPropagation()}>
                        <li>
                            <Link to="/dashboard/Dash" onClick={() => setMenuOpen(false)}><FontAwesomeIcon icon={faCubes} /> DASHBOARD </Link>
                        </li>
                        <li>
                            <Link to="/dashboard/Cal" onClick={() => setMenuOpen(false)}><FontAwesomeIcon icon={faCalendarDays} /> SUIVIE </Link>
                        </li>
                        <li>
                            <Link to="/dashboard/Test" onClick={() => setMenuOpen(false)}> <FontAwesomeIcon icon={faGear} /> MANAGEMENT</Link>
                        </li>
                        <li>
                            <Link to="/dashboard/Produit" onClick={() => setMenuOpen(false)}><FontAwesomeIcon icon={faGift} /> PRODUIT </Link>
                        </li>
                        <li>
                            <Link to="/dashboard/Profile" onClick={() => setMenuOpen(false)}><FontAwesomeIcon icon={faUserShield} /> PROFIL </Link>
                        </li>
                        <li>
                            <button 
                                onClick={() => { handleLogout(); setMenuOpen(false); }}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'inherit',
                                    font: 'inherit',
                                    cursor: 'pointer',
                                    padding: 0,
                                    margin: 0,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                <FontAwesomeIcon icon={faPersonWalkingArrowRight} /> DECONNEXION
                            </button>
                        </li>
                    </ul>
                </nav>
                <div className="contenud">
        
                    <Routes>
                        <Route path="/Dash" element={<Dash />} />
                        <Route path="/Cal" element={<Cal />} />
                        <Route path="/Test" element={<Test />} />
                        <Route path="/Produit/*" element={<Produit />} />
                        <Route path="/Profile" element={<Profile />} />
                        <Route path="/Modifierproduit" element={<Modifierproduit />} /> {/* Route globale */}
                        <Route path="/" element={<Dash />} /> {/* Page par défaut */}
                    </Routes>
                
                </div>
            </div>
        </>
    );
}

function Dashboard() {
    return (
        <DataProvider>
            <NewDataProvider>
                <NewCATDataProvider>
                    <NewCommandeProvider>
                        <DashboardContent />
                    </NewCommandeProvider>
                </NewCATDataProvider>
            </NewDataProvider>
        </DataProvider>
    );
}

export default Dashboard;
