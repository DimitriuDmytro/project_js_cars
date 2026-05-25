import React, { useState } from 'react';
import { Compass, Car, ClipboardList } from 'lucide-react';
import BrandSelection from './components/BrandSelection.jsx';
import ModelSelection from './components/ModelSelection.jsx';
import Configurator from './components/Configurator.jsx';
import Dashboard from './components/Dashboard.jsx';

function App() {
  const [currentPage, setCurrentPage] = useState('brands');
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [selectedModel, setSelectedModel] = useState(null);

  const navigateToBrands = () => {
    setSelectedBrand(null);
    setSelectedModel(null);
    setCurrentPage('brands');
  };

  const handleBrandSelect = (brand) => {
    setSelectedBrand(brand);
    setCurrentPage('models');
  };

  const handleModelSelect = (model) => {
    setSelectedModel(model);
    setCurrentPage('configurator');
  };

  return (
    <div className="app-container">
      {/* Sticky Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="logo-section" onClick={navigateToBrands}>
            <Car className="logo-icon" size={28} />
            <span className="logo-text">Drive Studio</span>
          </div>
          
          <nav className="nav-menu">
            <button 
              className={`nav-item ${currentPage !== 'dashboard' ? 'active' : ''}`}
              onClick={navigateToBrands}
            >
              <Compass size={18} />
              Конфігуратор
            </button>
            <button 
              className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`}
              onClick={() => setCurrentPage('dashboard')}
            >
              <ClipboardList size={18} />
              Збережені авто
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="main-content">
        {currentPage === 'brands' && (
          <BrandSelection onSelectBrand={handleBrandSelect} />
        )}
        
        {currentPage === 'models' && (
          <ModelSelection 
            brand={selectedBrand} 
            onBack={navigateToBrands}
            onSelectModel={handleModelSelect}
          />
        )}
        
        {currentPage === 'configurator' && (
          <Configurator 
            brand={selectedBrand} 
            model={selectedModel} 
            onBack={() => setCurrentPage('models')}
            onSaveSuccess={() => setCurrentPage('dashboard')}
          />
        )}
        
        {currentPage === 'dashboard' && (
          <Dashboard 
            onNewConfig={navigateToBrands} 
          />
        )}
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '2rem 1.5rem',
        borderTop: '1px solid var(--border-glass)',
        color: 'var(--text-muted)',
        fontSize: '0.875rem',
        background: 'rgba(8, 10, 15, 0.5)'
      }}>
        <p>© {new Date().getFullYear()} Drive Studio. Усі права захищено. Створено з пристрастю до швидкості та краси.</p>
      </footer>
    </div>
  );
}

export default App;
