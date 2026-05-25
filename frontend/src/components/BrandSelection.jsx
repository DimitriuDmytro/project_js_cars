import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

function BrandSelection({ onSelectBrand }) {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fallback brand data in case backend server is not running yet
  const FALLBACK_BRANDS = [
    { name: "BMW", description: "Німецький преміум, який втілює задоволення від водіння та спортивний характер.", image: "/images/bmw.png" },
    { name: "Mercedes", description: "Втілення розкоші, максимального комфорту та передових технологій безпеки.", image: "/images/mercedes.png" },
    { name: "Porsche", description: "Ікона автоспорту, безкомпромісна керованість та неперевершена якість збірки.", image: "/images/porsche.png" },
    { name: "Audi", description: "Vorsprung durch Technik — Лідерство через технології, преміум повний привід Quattro.", image: "/images/audi.png" },
    { name: "Volkswagen", description: "Надійні німецькі автомобілі, перевірені часом та мільйонами водіїв.", image: "/images/volkswagen.png" },
    { name: "Tesla", description: "Лідер індустрії електромобілів, максимальний автопілот та неймовірна динаміка розгону.", image: "/images/tesla.png" }
  ];

  useEffect(() => {
    fetch('/api/brands')
      .then(res => {
        if (!res.ok) throw new Error('Не вдалося отримати дані з сервера');
        return res.json();
      })
      .then(data => {
        setBrands(data);
        setLoading(false);
      })
      .catch(err => {
        console.warn("Backend not reachable. Using premium local fallback data.", err);
        setBrands(FALLBACK_BRANDS);
        setLoading(false);
      });
  }, []);

  const getBrandAccentColor = (brandName) => {
    switch (brandName) {
      case 'BMW': return 'rgba(0, 102, 204, 0.4)';
      case 'Mercedes': return 'rgba(255, 255, 255, 0.3)';
      case 'Porsche': return 'rgba(212, 175, 55, 0.4)'; // Gold
      case 'Audi': return 'rgba(224, 12, 47, 0.4)'; // Red
      case 'Volkswagen': return 'rgba(0, 180, 216, 0.4)';
      case 'Tesla': return 'rgba(230, 57, 70, 0.4)'; // Electric Red
      default: return 'rgba(0, 229, 255, 0.4)';
    }
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 500 }}>
          Завантаження автомобільних брендів...
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      
      {/* Hero Section */}
      <section style={{ textAlign: 'center', padding: '3rem 0 1rem' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'rgba(0, 229, 255, 0.07)',
          border: '1px solid rgba(0, 229, 255, 0.15)',
          padding: '0.5rem 1.25rem',
          borderRadius: '50px',
          fontSize: '0.85rem',
          fontWeight: 600,
          color: 'var(--accent-primary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '1.5rem'
        }}>
          <Sparkles size={14} />
          Створіть свій шедевр
        </div>
        <h1 className="gradient-text" style={{ fontSize: '3.5rem', fontWeight: 800, marginBottom: '1rem', lineHeight: 1.1 }}>
          Оберіть Легендарний Бренд
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '650px', margin: '0 auto' }}>
          Зробіть свій перший крок у світ індивідуального автомобільного дизайну. Кожен бренд має свою унікальну філософію та характер.
        </p>
      </section>

      {/* Grid Layout of the 6 Brands */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        gap: '2rem',
        paddingBottom: '3rem'
      }}>
        {brands.map((brand, idx) => {
          const accent = getBrandAccentColor(brand.name);
          return (
            <div 
              key={brand.name} 
              className="glass-panel glass-panel-hover"
              onClick={() => onSelectBrand(brand.name)}
              style={{
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                borderRadius: 'var(--radius-md)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = accent;
                e.currentTarget.style.boxShadow = `0 12px 40px 0 rgba(0,0,0,0.5), 0 0 20px ${accent}`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-glass)';
                e.currentTarget.style.boxShadow = '0 8px 32px 0 rgba(0, 0, 0, 0.4)';
              }}
            >
              {/* Brand Image Container */}
              <div style={{ position: 'relative', height: '220px', overflow: 'hidden', background: '#05070a' }}>
                <img 
                  src={brand.image} 
                  alt={brand.name} 
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.5s ease'
                  }}
                  onLoad={(e) => { e.currentTarget.style.opacity = '1'; }}
                  onError={(e) => {
                    // Fallback visual background if image fails to load
                    e.currentTarget.style.display = 'none';
                  }}
                />
                
                {/* Brand Overlay Label */}
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: 'linear-gradient(to top, rgba(8,10,15,0.95) 20%, rgba(8,10,15,0) 100%)',
                  padding: '1.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end'
                }}>
                  <h2 style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#ffffff' }}>
                    {brand.name}
                  </h2>
                </div>
              </div>

              {/* Description & Action */}
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', flex: 1 }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', flex: 1 }}>
                  {brand.description}
                </p>
                
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: 'var(--accent-primary)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  transition: 'gap 0.2s ease'
                }} className="select-btn">
                  Конфігурувати
                  <ArrowRight size={16} />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Styled inline elements to handle specific button transitions */}
      <style dangerouslySetInnerHTML={{__html: `
        .glass-panel:hover .select-btn {
          gap: 0.85rem !important;
        }
        .glass-panel:hover img {
          transform: scale(1.05);
        }
      `}} />
    </div>
  );
}

export default BrandSelection;
