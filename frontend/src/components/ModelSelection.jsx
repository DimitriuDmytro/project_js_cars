import React, { useState, useEffect } from 'react';
import { ArrowLeft, ChevronRight, Gauge, Shield, Zap, Info } from 'lucide-react';

function ModelSelection({ brand, onBack, onSelectModel }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Deep fallback matching the full backend specs
  const FALLBACK_MODELS = {
    BMW: [
      { id: "m2", name: "BMW M2", basePrice: 68000, specs: { engine: "3.0L TwinPower Turbo I6", power: "460 к.с.", acceleration: "4.1 с", fuel: "Бензин" } },
      { id: "m3", name: "BMW M3", basePrice: 76000, specs: { engine: "3.0L TwinPower Turbo I6", power: "510 к.с.", acceleration: "3.5 с", fuel: "Бензин" } },
      { id: "m4", name: "BMW M4", basePrice: 79000, specs: { engine: "3.0L TwinPower Turbo I6", power: "510 к.с.", acceleration: "3.5 с", fuel: "Бензин" } },
      { id: "m5", name: "BMW M5", basePrice: 122000, specs: { engine: "4.4L M TwinPower Turbo V8 Hybrid", power: "727 к.с.", acceleration: "3.5 с", fuel: "Гібрид" } },
      { id: "x5", name: "BMW X5 M60i", basePrice: 90000, specs: { engine: "4.4L TwinPower Turbo V8", power: "530 к.с.", acceleration: "4.3 с", fuel: "Бензин" } },
      { id: "x6", name: "BMW X6 M Competition", basePrice: 127000, specs: { engine: "4.4L TwinPower Turbo V8", power: "625 к.с.", acceleration: "3.9 с", fuel: "Бензин" } },
      { id: "x7", name: "BMW X7 M60i", basePrice: 108000, specs: { engine: "4.4L TwinPower Turbo V8", power: "530 к.с.", acceleration: "4.7 с", fuel: "Бензин" } }
    ],
    Mercedes: [
      { id: "a_class", name: "Mercedes AMG A45 S", basePrice: 62000, specs: { engine: "2.0L Turbo I4", power: "421 к.с.", acceleration: "3.9 с", fuel: "Бензин" } },
      { id: "c_class", name: "Mercedes AMG C63 S E", basePrice: 86000, specs: { engine: "2.0L Turbo I4 Hybrid", power: "680 к.с.", acceleration: "3.4 с", fuel: "Гібрид" } },
      { id: "e_class", name: "Mercedes E53 Hybrid", basePrice: 95000, specs: { engine: "3.0L Turbo I6 Hybrid", power: "585 к.с.", acceleration: "3.8 с", fuel: "Гібрид" } },
      { id: "s_class", name: "Mercedes S580h", basePrice: 125000, specs: { engine: "3.0L I6 Hybrid", power: "510 к.с.", acceleration: "5.1 с", fuel: "Гібрид" } },
      { id: "amg_gt", name: "Mercedes AMG GT 63 S", basePrice: 185000, specs: { engine: "4.0L Twin-Turbo V8", power: "585 к.с.", acceleration: "3.2 с", fuel: "Бензин" } },
      { id: "g_class", name: "Mercedes AMG G63", basePrice: 190000, specs: { engine: "4.0L Twin-Turbo V8", power: "585 к.с.", acceleration: "4.5 с", fuel: "Бензин" } },
      { id: "gle", name: "Mercedes AMG GLE 63 S", basePrice: 128000, specs: { engine: "4.0L Twin-Turbo V8", power: "612 к.с.", acceleration: "3.8 с", fuel: "Бензин" } }
    ],
    Porsche: [
      { id: "cayman", name: "Porsche 718 Cayman GTS", basePrice: 95000, specs: { engine: "4.0L Flat-6", power: "400 к.с.", acceleration: "4.5 с", fuel: "Бензин" } },
      { id: "911", name: "Porsche 911 Carrera GTS", basePrice: 150000, specs: { engine: "3.0L Twin-Turbo Flat-6 Hybrid", power: "541 к.с.", acceleration: "3.0 с", fuel: "Гібрид" } },
      { id: "taycan", name: "Porsche Taycan Turbo S", basePrice: 209000, specs: { engine: "Dual Electric Motor", power: "952 к.с.", acceleration: "2.4 с", fuel: "Електро" } },
      { id: "panamera", name: "Porsche Panamera Turbo E-Hybrid", basePrice: 191000, specs: { engine: "4.0L Twin-Turbo V8 Hybrid", power: "680 к.с.", acceleration: "3.2 с", fuel: "Гібрид" } },
      { id: "macan", name: "Porsche Macan Turbo Electric", basePrice: 105000, specs: { engine: "Dual Electric Motor", power: "639 к.с.", acceleration: "3.3 с", fuel: "Електро" } },
      { id: "cayenne", name: "Porsche Cayenne Turbo E-Hybrid", basePrice: 157000, specs: { engine: "4.0L Twin-Turbo V8 Hybrid", power: "739 к.с.", acceleration: "3.7 с", fuel: "Гібрид" } }
    ],
    Audi: [
      { id: "a3", name: "Audi RS3 Sedan", basePrice: 62000, specs: { engine: "2.5L Turbo I5", power: "400 к.с.", acceleration: "3.8 с", fuel: "Бензин" } },
      { id: "a4", name: "Audi S4 Sedan", basePrice: 58000, specs: { engine: "3.0L Turbo V6", power: "349 к.с.", acceleration: "4.7 с", fuel: "Бензин" } },
      { id: "a6", name: "Audi RS6 Avant GT", basePrice: 150000, specs: { engine: "4.0L Twin-Turbo V8", power: "630 к.с.", acceleration: "3.3 с", fuel: "Бензин" } },
      { id: "a8", name: "Audi S8", basePrice: 123000, specs: { engine: "4.0L Twin-Turbo V8", power: "571 к.с.", acceleration: "3.8 с", fuel: "Бензин" } },
      { id: "q5", name: "Audi SQ5 Sportback", basePrice: 68000, specs: { engine: "3.0L Turbo V6", power: "341 к.с.", acceleration: "5.1 с", fuel: "Бензин" } },
      { id: "q7", name: "Audi SQ7", basePrice: 98000, specs: { engine: "4.0L Twin-Turbo V8", power: "507 к.с.", acceleration: "4.1 с", fuel: "Бензин" } },
      { id: "q8", name: "Audi RS Q8", basePrice: 125000, specs: { engine: "4.0L Twin-Turbo V8", power: "600 к.с.", acceleration: "3.8 с", fuel: "Бензин" } }
    ],
    Volkswagen: [
      { id: "polo", name: "Volkswagen Polo GTI", basePrice: 32000, specs: { engine: "2.0L TSI I4", power: "207 к.с.", acceleration: "6.5 с", fuel: "Бензин" } },
      { id: "golf_r", name: "Volkswagen Golf 8.5 R", basePrice: 48000, specs: { engine: "2.0L TSI I4 Quattro", power: "333 к.с.", acceleration: "4.6 с", fuel: "Бензин" } },
      { id: "passat", name: "Volkswagen Passat R-Line", basePrice: 45000, specs: { engine: "2.0L TDI I4 Hybrid", power: "272 к.с.", acceleration: "7.2 с", fuel: "Гібрид" } },
      { id: "tiguan", name: "Volkswagen Tiguan R-Line", basePrice: 46000, specs: { engine: "2.0L TSI I4 4Motion", power: "265 к.с.", acceleration: "5.9 с", fuel: "Бензин" } },
      { id: "touareg", name: "Volkswagen Touareg R eHybrid", basePrice: 88000, specs: { engine: "3.0L V6 eHybrid", power: "462 к.с.", acceleration: "5.1 с", fuel: "Гібрид" } },
      { id: "id4", name: "Volkswagen ID.4 GTX Electric", basePrice: 53000, specs: { engine: "Dual Electric Motor", power: "340 к.с.", acceleration: "5.4 с", fuel: "Електро" } }
    ],
    Tesla: [
      { id: "model_3", name: "Tesla Model 3 Performance", basePrice: 54000, specs: { engine: "Dual Electric Motor AWD", power: "510 к.с.", acceleration: "3.1 с", fuel: "Електро" } },
      { id: "model_y", name: "Tesla Model Y Performance", basePrice: 52000, specs: { engine: "Dual Electric Motor AWD", power: "460 к.с.", acceleration: "3.7 с", fuel: "Електро" } },
      { id: "model_s", name: "Tesla Model S Plaid", basePrice: 88000, specs: { engine: "Tri-Electric Motor AWD", power: "1020 к.с.", acceleration: "2.1 с", fuel: "Електро" } },
      { id: "model_x", name: "Tesla Model X Plaid", basePrice: 93000, specs: { engine: "Tri-Electric Motor AWD", power: "1020 к.с.", acceleration: "2.6 с", fuel: "Електро" } },
      { id: "cybertruck", name: "Tesla Cybertruck Cyberbeast", basePrice: 100000, specs: { engine: "Tri-Electric Motor AWD", power: "845 к.с.", acceleration: "2.7 с", fuel: "Електро" } }
    ]
  };

  useEffect(() => {
    fetch(`/api/models/${brand}`)
      .then(res => {
        if (!res.ok) throw new Error('Не вдалося отримати моделі');
        return res.json();
      })
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        console.warn("Backend not reachable. Using premium local fallback models.", err);
        // Emulate server output structure
        setData({
          brand: brand,
          models: FALLBACK_MODELS[brand] || []
        });
        setLoading(false);
      });
  }, [brand]);

  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 500 }}>
          Отримуємо лінійку моделей {brand}...
        </p>
      </div>
    );
  }

  const modelsList = data ? data.models : [];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
        <button 
          onClick={onBack}
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--border-glass)',
            color: 'var(--text-main)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0, 229, 255, 0.1)'; e.currentTarget.style.borderColor = 'var(--accent-primary)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor = 'var(--border-glass)'; }}
        >
          <ArrowLeft size={18} />
        </button>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontFamily: 'var(--font-display)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Назад до брендів / {brand}
        </span>
      </div>

      {/* Title */}
      <section style={{ padding: '0.5rem 0' }}>
        <h1 className="gradient-text" style={{ fontSize: '2.8rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Оберіть Модель {brand}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
          Кожна модель розроблена для того, щоб перевершити ваші сподівання. Порівняйте характеристики та виберіть ідеальну базу.
        </p>
      </section>

      {/* Grid of Models */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '2rem',
        paddingBottom: '3rem'
      }}>
        {modelsList.map(model => (
          <div 
            key={model.id}
            className="glass-panel glass-panel-hover"
            onClick={() => onSelectModel(model)}
            style={{
              padding: '2rem',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem',
              borderRadius: 'var(--radius-md)',
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: 'var(--border-glass)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent-primary)';
              e.currentTarget.style.boxShadow = 'var(--glow-shadow)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-glass)';
              e.currentTarget.style.boxShadow = '0 8px 32px 0 rgba(0, 0, 0, 0.4)';
            }}
          >
            {/* Header info */}
            <div>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.25rem' }}>
                {model.name}
              </h2>
              <span style={{ color: 'var(--accent-primary)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                {brand} PERFORMANCE
              </span>
            </div>

            {/* Specifications list with elegant grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
              padding: '1rem',
              background: 'rgba(255, 255, 255, 0.02)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid rgba(255,255,255,0.03)'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Shield size={12} />
                  Двигун
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{model.specs.engine}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Zap size={12} />
                  Потужність
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-warning)' }}>{model.specs.power}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Gauge size={12} />
                  0-100 км/год
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{model.specs.acceleration}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Info size={12} />
                  Паливо
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{model.specs.fuel}</span>
              </div>
            </div>

            {/* Base Price and Selection button */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid var(--border-glass)',
              paddingTop: '1.25rem',
              marginTop: '0.5rem'
            }} className="action-row">
              <div>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Початкова ціна</span>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
                  ${model.basePrice.toLocaleString()}
                </span>
              </div>

              <div style={{
                background: 'rgba(0, 229, 255, 0.1)',
                border: '1px solid rgba(0, 229, 255, 0.2)',
                color: 'var(--accent-primary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0.6rem 1rem',
                borderRadius: '50px',
                fontSize: '0.85rem',
                fontWeight: 700,
                transition: 'all 0.2s ease'
              }} className="model-select-btn">
                Далі
                <ChevronRight size={16} />
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Hover visual enhancements */}
      <style dangerouslySetInnerHTML={{__html: `
        .glass-panel:hover .model-select-btn {
          background: var(--accent-primary) !important;
          color: var(--text-dark) !important;
          box-shadow: 0 0 15px rgba(0, 229, 255, 0.4);
        }
      `}} />
    </div>
  );
}

export default ModelSelection;
