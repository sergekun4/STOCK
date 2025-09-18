import { useState, useEffect } from 'react';
import { useDataa } from "../../context/datacomande.jsx";
import './Test.css';

function Test() {
  const commande = useDataa();
  console.log("Toutes les commandes :", commande);

  const [COMMANDE, setCOMMANDE] = useState([]);
  const [filteredCommandes, setFilteredCommandes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
   
  useEffect(() => {
    if (Array.isArray(commande)) {
      setCOMMANDE(commande);
    } else if (commande && typeof commande === 'object') {
      setCOMMANDE(Object.values(commande));
    } else {
      console.warn("⚠️ Commande vide ou format inattendu :", commande);
    }
  }, [commande]);

  // Effet pour filtrer les commandes quand les critères changent
  useEffect(() => {
    let filtered = [...COMMANDE];

    // Filtrage par recherche (email, nom de produit)
    if (searchTerm.trim() !== '') {
      filtered = filtered.filter(cmd => 
        cmd.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cmd.products?.some(product => 
          product.nom?.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Filtrage par statut
    if (statusFilter !== 'all') {
      filtered = filtered.filter(cmd => cmd.status === statusFilter);
    }

    // Filtrage par date
    if (dateFilter !== 'all') {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const lastWeek = new Date(today);
      lastWeek.setDate(lastWeek.getDate() - 7);
      const lastMonth = new Date(today);
      lastMonth.setMonth(lastMonth.getMonth() - 1);

      filtered = filtered.filter(cmd => {
        const cmdDate = new Date(cmd.dateCommande);
        switch (dateFilter) {
          case 'today':
            return cmdDate.toDateString() === today.toDateString();
          case 'yesterday':
            return cmdDate.toDateString() === yesterday.toDateString();
          case 'lastWeek':
            return cmdDate >= lastWeek;
          case 'lastMonth':
            return cmdDate >= lastMonth;
          default:
            return true;
        }
      });
    }

    setFilteredCommandes(filtered);
  }, [COMMANDE, searchTerm, statusFilter, dateFilter]);

  // Fonction pour réinitialiser tous les filtres
  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDateFilter('all');
  };

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    if (!dateString) return 'Date inconnue';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Fonction pour marquer une commande comme livrée
  const markAsDelivered = (cmdId) => {
    setCOMMANDE(prevCommandes => 
      prevCommandes.map(cmd => 
        cmd.id === cmdId || cmd.dateCommande === cmdId 
          ? { ...cmd, status: 'livré' }
          : cmd
      )
    );
    
    // Mettre à jour aussi les commandes filtrées
    setFilteredCommandes(prevFiltered => 
      prevFiltered.map(cmd => 
        cmd.id === cmdId || cmd.dateCommande === cmdId 
          ? { ...cmd, status: 'livré' }
          : cmd
      )
    );
  };

  // Fonction pour annuler une commande
  const cancelOrder = (cmdId) => {
    setCOMMANDE(prevCommandes => 
      prevCommandes.map(cmd => 
        cmd.id === cmdId || cmd.dateCommande === cmdId 
          ? { ...cmd, status: 'annulé' }
          : cmd
      )
    );
    
    // Mettre à jour aussi les commandes filtrées
    setFilteredCommandes(prevFiltered => 
      prevFiltered.map(cmd => 
        cmd.id === cmdId || cmd.dateCommande === cmdId 
          ? { ...cmd, status: 'annulé' }
          : cmd
      )
    );
  };
  
  return (
    <div className="ensemble">
      <div className="violet">
        <div className="tete">
          <input 
            type="text" 
            placeholder="Rechercher par email ou nom de produit..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="tete">
          <label>Filtrer par statut :</label>
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Toutes les commandes</option>
            <option value="non livré">Commandes non livrées</option>
            <option value="livré">Commandes livrées</option>
            <option value="annulé">Commandes annulées</option>
          </select>
        </div>

        <div className="tete">
          <label>Filtrer par date :</label>
          <select 
            value={dateFilter} 
            onChange={(e) => setDateFilter(e.target.value)}
          >
            <option value="all">Toutes les dates</option>
            <option value="today">Aujourd'hui</option>
            <option value="yesterday">Hier</option>
            <option value="lastWeek">Dernière semaine</option>
            <option value="lastMonth">Dernier mois</option>
          </select>
        </div>

        <div className="tete">
          <button 
            onClick={resetFilters}
            style={{
              padding: '8px 16px',
              backgroundColor: '#6c5ce7',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Réinitialiser les filtres
          </button>
        </div>

        <div className="commmandes">
          <h1>Liste des Commandes</h1>
          
          {/* Affichage du nombre de résultats */}
          <div style={{ 
            marginBottom: '20px', 
            padding: '10px', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            textAlign: 'center'
          }}>
            <strong>
              {filteredCommandes.length} commande{filteredCommandes.length > 1 ? 's' : ''} trouvée{filteredCommandes.length > 1 ? 's' : ''}
              {searchTerm || statusFilter !== 'all' || dateFilter !== 'all' ? ' (avec filtres appliqués)' : ''}
            </strong>
          </div>

          <div className="details-header">
            <div>Email</div>
            <div>Total</div>
            <div>Date</div>
            <div>Statut</div>
            <div>Produits</div>
            <div>Actions</div>
          </div>
          
          {filteredCommandes.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px', 
              color: '#666',
              backgroundColor: '#f8f9fa',
              borderRadius: '4px'
            }}>
              {COMMANDE.length === 0 ? (
                <p>Chargement ou aucune commande trouvée</p>
              ) : (
                <p>Aucune commande ne correspond aux critères de recherche</p>
              )}
            </div>
          ) : (
            filteredCommandes.map((cmd) => (
              <div className="details-row" key={cmd.id || cmd.dateCommande}>
                <div>{cmd.userEmail || 'Email non disponible'}</div>
                <div>{cmd.totalAmount ? `${cmd.totalAmount} FCFA` : 'Prix non disponible'}</div>
                <div>{formatDate(cmd.dateCommande)}</div>
                <div>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    backgroundColor: 
                      cmd.status === 'livré' ? '#d4edda' :
                      cmd.status === 'non livré' ? '#fff3cd' :
                      cmd.status === 'annulé' ? '#f8d7da' : '#e2e3e5',
                    color: 
                      cmd.status === 'livré' ? '#155724' :
                      cmd.status === 'non livré' ? '#856404' :
                      cmd.status === 'annulé' ? '#721c24' : '#6c757d'
                  }}>
                    {cmd.status || 'Statut inconnu'}
                  </span>
                </div>
                <div>
                  {cmd.products && cmd.products.length > 0 ? (
                    cmd.products.map((product, index) => (
                      <div className="produit-details" key={product.id || index}>
                        <div>{product.nom || 'Nom inconnu'}</div>
                        <div>Qté: {product.quantity || 0}</div>
                      </div>
                    ))
                  ) : (
                    <span style={{ color: '#666', fontStyle: 'italic' }}>Aucun produit</span>
                  )}
                </div>
                
                <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
                  {/* Bouton Livrer - seulement si la commande n'est pas livrée et pas annulée */}
                  {(cmd.status !== 'livré' && cmd.status !== 'annulé') && (
                    <button 
                      onClick={() => markAsDelivered(cmd.id || cmd.dateCommande)}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      Livrer
                    </button>
                  )}
                  
                  {/* Bouton Annuler - seulement si la commande n'est pas annulée */}
                  {cmd.status !== 'annulé' && (
                    <button 
                      onClick={() => cancelOrder(cmd.id || cmd.dateCommande)}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      Annuler
                    </button>
                  )}
                  
                  {/* Message si la commande est livrée */}
                  {cmd.status === 'livré' && (
                    <span style={{ 
                      color: '#28a745', 
                      fontSize: '12px', 
                      fontWeight: 'bold',
                      fontStyle: 'italic'
                    }}>
                      ✓ Livrée
                    </span>
                  )}
                  
                  {/* Message si la commande est annulée */}
                  {cmd.status === 'annulé' && (
                    <span style={{ 
                      color: '#dc3545', 
                      fontSize: '12px', 
                      fontWeight: 'bold',
                      fontStyle: 'italic'
                    }}>
                      ✗ Annulée
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default Test;
