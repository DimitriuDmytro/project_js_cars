import React, { useState, useEffect } from 'react';
import { ChevronLeft, Save, Sparkles, Check, CheckSquare, Square, Info } from 'lucide-react';
import confetti from 'canvas-confetti';

function Configurator({ brand, model, onBack, onSaveSuccess }) {
  const [configOptions, setConfigOptions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [globalDiscount, setGlobalDiscount] = useState(0);

  // States for selected values
  const [selectedYear, setSelectedYear] = useState(2025);
  const [selectedTrim, setSelectedTrim] = useState(null);
  const [selectedExterior, setSelectedExterior] = useState(null);
  const [selectedInterior, setSelectedInterior] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);

  // Form states
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Exchange rate helper to convert UAH values from database to USD
  const convertUahToUsd = (uahValue) => {
    return Math.round(uahValue / 40);
  };

  useEffect(() => {
    // 1. Fetch configurator specifications
    fetch(`/api/models/${brand}`)
      .then(res => {
        if (!res.ok) throw new Error('Не вдалося завантажити конфігурацію');
        return res.json();
      })
      .then(data => {
        const options = data.configOptions;
        setConfigOptions(options);
        
        // Initialize defaults
        setSelectedTrim(options.trims[0]);
        setSelectedExterior(options.exteriorColors[0]);
        setSelectedInterior(options.interiorColors[0]);
        
        // 2. Fetch global discount/markup from server
        return fetch('/api/settings');
      })
      .then(res => {
        if (res && res.ok) return res.json();
        return { global_discount: 0 };
      })
      .then(settingsData => {
        setGlobalDiscount(settingsData.global_discount || 0);
        setLoading(false);
      })
      .catch(err => {
        console.warn("Backend not reachable. Initializing premium fallback configurator options.", err);
        // Deep fallback options
        const FALLBACK_OPTIONS = {
          BMW: {
            years: [2024, 2025, 2026],
            trims: [
              { id: "base", name: "Base Performance", price: 0, desc: "Стандартна комплектація з повним M-пакетом" },
              { id: "competition", name: "Competition Package", price: 750000, desc: "Збільшена потужність, спортивна підвіска, полегшені ковані диски" },
              { id: "cs", name: "CS Track Edition", price: 1800000, desc: "Карбон-керамічні гальма, максимальне полегшення, ексклюзивний обвіс" }
            ],
            exteriorColors: [
              { id: "white", name: "Alpine White", hex: "#ffffff", price: 0 },
              { id: "black", name: "Black Sapphire Metallic", hex: "#1c1c1c", price: 45000 },
              { id: "blue", name: "Portimao Blue Metallic", hex: "#0f3b82", price: 60000 },
              { id: "red", name: "Toronto Red Metallic", hex: "#ab0f1a", price: 80000 },
              { id: "green", name: "Isle of Man Green", hex: "#004730", price: 95000 }
            ],
            interiorColors: [
              { id: "black_leather", name: "Black Vernasca Leather", hex: "#222222", price: 0 },
              { id: "cognac_leather", name: "Cognac Vernasca Leather", hex: "#8f572c", price: 38000 },
              { id: "fiona_red", name: "Fiona Red/Black Merino Leather", hex: "#7a0c16", price: 90000 },
              { id: "silverstone", name: "Silverstone Extended Merino Leather", hex: "#d1d5db", price: 75000 }
            ],
            options: [
              { id: "soft_close", name: "Автодоводчики дверей", price: 32000 },
              { id: "parktronic", name: "Паркувальний асистент Plus (360 камери)", price: 42000 },
              { id: "sunroof", name: "Панорамний скляний дах Sky Lounge", price: 78000 },
              { id: "heated_all", name: "Пакет підігріву (всі сидіння, кермо, підлокітники)", price: 28000 },
              { id: "bowers_wilkins", name: "Аудіосистема Bowers & Wilkins Diamond Surround", price: 165000 },
              { id: "driving_assistant", name: "Driving Assistant Professional (Автопілот)", price: 110000 },
              { id: "ventilated_seats", name: "Активна вентиляція та масаж передніх сидінь", price: 54000 }
            ]
          },
          Mercedes: {
            years: [2024, 2025, 2026],
            trims: [
              { id: "base", name: "Premium Line", price: 0, desc: "Вишуканий салон з передовими технологіями" },
              { id: "amg_line", name: "AMG Line Night", price: 220000, desc: "Спортивний обвіс AMG, антихром, 21-дюймові диски" },
              { id: "manufaktur", name: "Manufaktur Exclusive", price: 680000, desc: "Ексклюзивне шкіряне оздоблення Nappa ручної роботи" }
            ],
            exteriorColors: [
              { id: "white", name: "Polar White", hex: "#fafafa", price: 0 },
              { id: "black", name: "Obsidian Black Metallic", hex: "#090a0a", price: 50000 },
              { id: "selenite_grey", name: "Selenite Grey Magno (Matte)", hex: "#4f5255", price: 140000 },
              { id: "hyacinth_red", name: "Manufaktur Hyacinth Red Metallic", hex: "#94121b", price: 98000 },
              { id: "sodalite_blue", name: "Sodalite Blue Metallic", hex: "#162842", price: 65000 }
            ],
            interiorColors: [
              { id: "black_nappa", name: "Black Nappa Leather", hex: "#181818", price: 0 },
              { id: "macchiato_beige", name: "Macchiato Beige / Bronze Leather", hex: "#e5dcd0", price: 42000 },
              { id: "saddle_brown", name: "Saddle Brown / Black Nappa", hex: "#6c432b", price: 68000 },
              { id: "yacht_blue", name: "Yacht Blue Nappa Leather", hex: "#1e2a38", price: 120000 }
            ],
            options: [
              { id: "soft_close", name: "Сервопривід дверей (Автодоводчики)", price: 34000 },
              { id: "parktronic", name: "Активний паркувальний асистент з камерами 360", price: 40000 },
              { id: "sunroof", name: "Панорамний зсувний дах", price: 85000 },
              { id: "heated_all", name: "Пакет Warmth Comfort (підігрів сидінь, керма, підлокітників)", price: 35000 },
              { id: "burmester", name: "Аудіосистема Burmester 4D High-End Surround", price: 195000 },
              { id: "driving_assistance", name: "Дистанційний паркувальний пакет та Автопілот Drive Pilot", price: 130000 },
              { id: "multibeam", name: "Цифрові фари Digital Light з проекцією", price: 95000 }
            ]
          },
          Porsche: {
            years: [2024, 2025, 2026],
            trims: [
              { id: "base", name: "Standard", price: 0, desc: "Оригінальний досвід Porsche" },
              { id: "gts", name: "GTS Sport Design", price: 480000, desc: "Аеродинамічний обвіс SportDesign, чорні акценти, занижена підвіска" },
              { id: "turbo", name: "Turbo Aero Performance", price: 920000, desc: "Максимальна потужність, активне крило, повний карбоновий пакет" }
            ],
            exteriorColors: [
              { id: "white", name: "White", hex: "#ffffff", price: 0 },
              { id: "black", name: "Jet Black Metallic", hex: "#0d0e10", price: 54000 },
              { id: "guards_red", name: "Guards Red", hex: "#c01221", price: 68000 },
              { id: "crayon", name: "Crayon Special Color", hex: "#b9bbb6", price: 135000 },
              { id: "python_green", name: "Python Green", hex: "#0b6623", price: 135000 }
            ],
            interiorColors: [
              { id: "black_leather", name: "Black Leather Interior", hex: "#1b1c1d", price: 0 },
              { id: "bordeaux_red", name: "Bordeaux Red Leather Interior", hex: "#630012", price: 95000 },
              { id: "chalk", name: "Two-tone Black / Chalk Leather", hex: "#7a7d7e", price: 110000 },
              { id: "truffe_brown", name: "Club Leather in Truffle Brown", hex: "#523c31", price: 145000 }
            ],
            options: [
              { id: "soft_close", name: "Автодоводчики дверей", price: 30000 },
              { id: "parktronic", name: "Система допомоги при паркуванні Surround View", price: 48000 },
              { id: "sunroof", name: "Зсувний/підйомний скляний люк", price: 90000 },
              { id: "heated_all", name: "Підігрів керма та сидінь", price: 26000 },
              { id: "burmester", name: "High-End аудіосистема Burmester Surround Sound", price: 210000 },
              { id: "pdcc", name: "Система стабілізації кренів (PDCC Pro)", price: 140000 },
              { id: "rear_axle", name: "Керована задня вісь (Rear-Axle Steering)", price: 95000 }
            ]
          },
          Audi: {
            years: [2024, 2025, 2026],
            trims: [
              { id: "base", name: "S Line", price: 0, desc: "Класичний спортивний дизайн S Line" },
              { id: "black_edition", name: "Black Edition Plus", price: 160000, desc: "Повністю чорна глянцева решітка, темні диски, спортивні ковші" },
              { id: "rs_exclusive", name: "Vorsprung / RS Performance", price: 540000, desc: "Максимальна комплектація з лазерною оптикою та спорт-диференціалом" }
            ],
            exteriorColors: [
              { id: "white", name: "Ibis White", hex: "#fcfcfa", price: 0 },
              { id: "black", name: "Mythos Black Metallic", hex: "#0f0f10", price: 40000 },
              { id: "gray", name: "Nardo Gray", hex: "#8c9092", price: 72000 },
              { id: "blue", name: "Ascari Blue Metallic", hex: "#163a6a", price: 58000 },
              { id: "red", name: "Tango Red Metallic", hex: "#9a1822", price: 58000 }
            ],
            interiorColors: [
              { id: "black_leather", name: "Black Fine Nappa Leather", hex: "#1c1d1e", price: 0 },
              { id: "rotor_gray", name: "Rotor Gray Nappa Leather", hex: "#5d6063", price: 32000 },
              { id: "red_stitching", name: "Black Nappa with Express Red stitching", hex: "#2c2223", price: 45000 },
              { id: "cognac", name: "Cognac Brown Fine Nappa", hex: "#95623f", price: 54000 }
            ],
            options: [
              { id: "soft_close", name: "Автодоводчики дверей", price: 28000 },
              { id: "parktronic", name: "Камери 360 та автоматичний автопаркувальник", price: 38000 },
              { id: "sunroof", name: "Панорамний скляний дах", price: 70000 },
              { id: "heated_all", name: "Підігрів усіх сидінь та керма", price: 22000 },
              { id: "bang_olufsen", name: "Аудіосистема Bang & Olufsen 3D Advanced Sound", price: 140000 },
              { id: "night_vision", name: "Асистент нічного бачення (Night Vision)", price: 95000 },
              { id: "laser_lights", name: "Лазерно-матричні фари HD Matrix LED", price: 110000 }
            ]
          },
          Volkswagen: {
            years: [2024, 2025, 2026],
            trims: [
              { id: "base", name: "Life / Elegance", price: 0, desc: "Комфортна базова комплектація" },
              { id: "r_line", name: "R-Line Sports Pack", price: 120000, desc: "Спортивний обвіс R-Line, спортивне кермо та диски" },
              { id: "r_performance", name: "R Performance Exclusive", price: 340000, desc: "Повністю привід 4Motion з розподілом моменту, титанова вихлопна система Akrapovic" }
            ],
            exteriorColors: [
              { id: "white", name: "Pure White", hex: "#ffffff", price: 0 },
              { id: "black", name: "Deep Black Pearl Effect", hex: "#0c0d0d", price: 32000 },
              { id: "blue", name: "Lapiz Blue Metallic", hex: "#163c7b", price: 48000 },
              { id: "gray", name: "Dolphin Gray Metallic", hex: "#5a5e62", price: 32000 }
            ],
            interiorColors: [
              { id: "soul_black", name: "Soul Black Cloth", hex: "#262626", price: 0 },
              { id: "r_leather", name: "Nappa Leather 'R' Sport Seats", hex: "#1c1e21", price: 62000 },
              { id: "mistral_gray", name: "Mistral Gray Leather Seats", hex: "#bcbebd", price: 42000 }
            ],
            options: [
              { id: "soft_close", name: "Автодоводчик багажника та безключовий доступ Keyless Access", price: 18000 },
              { id: "parktronic", name: "Паркувальний автопілот Park Assist Pro з камерою 360", price: 26000 },
              { id: "sunroof", name: "Панорамний підйомний та зсувний скляний дах", price: 45000 },
              { id: "heated_all", name: "Зимовий пакет (підігрів лобового скла, керма, усіх сидінь)", price: 18000 },
              { id: "harman_kardon", name: "Аудіосистема Harman Kardon Premium Sound (480 Вт)", price: 48000 },
              { id: "travel_assist", name: "Travel Assist (напівавтономне водіння)", price: 32000 },
              { id: "iq_light", name: "Світлодіодні матричні фари IQ.Light Matrix", price: 56000 }
            ]
          },
          Tesla: {
            years: [2024, 2025, 2026],
            trims: [
              { id: "base", name: "Long Range AWD", price: 0, desc: "Максимальний запас ходу та комфорт" },
              { id: "performance", name: "Performance Pack", price: 240000, desc: "Спортивна підвіска, трековий режим, карбоновий спойлер" },
              { id: "plaid", name: "Plaid Tri-Motor", price: 980000, desc: "Неймовірна потужність 1020 к.с., розгін до 100 за <2.5 сек, векторне керування тягою" }
            ],
            exteriorColors: [
              { id: "white", name: "Pearl White Multi-Coat", hex: "#fcfcff", price: 0 },
              { id: "black", name: "Solid Black", hex: "#0b0c10", price: 40000 },
              { id: "blue", name: "Deep Blue Metallic", hex: "#1c3c72", price: 40000 },
              { id: "red", name: "Ultra Red", hex: "#8c0a16", price: 80000 },
              { id: "quicksilver", name: "Quicksilver Metallic", hex: "#7a7d82", price: 80000 }
            ],
            interiorColors: [
              { id: "black", name: "All Black Premium Interior", hex: "#1c1c1c", price: 0 },
              { id: "white_black", name: "Black and White Ultra Premium", hex: "#ededed", price: 45000 },
              { id: "cream", name: "Cream Premium Interior", hex: "#dcd2c4", price: 45000 }
            ],
            options: [
              { id: "yoke", name: "Кермо-штурвал Yoke Steering Wheel", price: 40000 },
              { id: "enhanced_autopilot", name: "Enhanced Autopilot (Автопаркування, зміна смуги)", price: 160000 },
              { id: "fsd", name: "Full Self-Driving Capability (Повний автопілот)", price: 320000 },
              { id: "wall_connector", name: "Домашня зарядна станція Tesla Wall Connector", price: 22000 }
            ]
          }
        };
        const options = FALLBACK_OPTIONS[brand] || FALLBACK_OPTIONS.BMW;
        setConfigOptions(options);
        setSelectedTrim(options.trims[0]);
        setSelectedExterior(options.exteriorColors[0]);
        setSelectedInterior(options.interiorColors[0]);
        
        // Try loading local discount state if server offline
        const localDiscount = parseInt(localStorage.getItem('admin_global_discount') || '0');
        setGlobalDiscount(localDiscount);
        setLoading(false);
      });
  }, [brand]);

  // Options toggler
  const handleToggleOption = (option) => {
    if (selectedOptions.some(o => o.id === option.id)) {
      setSelectedOptions(selectedOptions.filter(o => o.id !== option.id));
    } else {
      setSelectedOptions([...selectedOptions, option]);
    }
  };

  // Dynamic Price Calculator
  const getPricesSummary = () => {
    const base = model.basePrice;
    const trim = selectedTrim ? convertUahToUsd(selectedTrim.price) : 0;
    const exterior = selectedExterior ? convertUahToUsd(selectedExterior.price) : 0;
    const interior = selectedInterior ? convertUahToUsd(selectedInterior.price) : 0;
    const optionsTotal = selectedOptions.reduce((acc, curr) => acc + convertUahToUsd(curr.price), 0);
    
    const subtotal = base + trim + exterior + interior + optionsTotal;
    
    // Apply global discount (or markup if negative)
    const discountAmount = Math.round(subtotal * (globalDiscount / 100));
    const total = subtotal - discountAmount;
    
    return {
      base,
      trim,
      exterior,
      interior,
      optionsTotal,
      discountAmount,
      total
    };
  };

  const prices = getPricesSummary();

  const handleSaveConfiguration = (e) => {
    e.preventDefault();
    if (!userName || !userEmail || !userPhone) {
      alert('Будь ласка, заповніть усі поля форми, щоб зберегти замовлення!');
      return;
    }

    setIsSaving(true);

    const payload = {
      user: {
        name: userName,
        email: userEmail,
        phone: userPhone
      },
      brand: brand,
      model: model.name,
      year: selectedYear,
      trim: selectedTrim.name,
      exterior_color: selectedExterior.name,
      interior_color: selectedInterior.name,
      options: selectedOptions.map(o => o.name),
      total_price: prices.total
    };

    // Save to server SQLite
    fetch('/api/configurations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })
      .then(res => {
        if (!res.ok) throw new Error('Не вдалося зберегти на сервері');
        return res.json();
      })
      .then((data) => {
        // Double backup locally so customer can see it regardless
        saveToLocalStorage({ ...payload, id: data.id || Date.now(), status: 'Новий запит', created_at: new Date().toISOString() });
        triggerConfetti();
        setIsSaving(false);
        onSaveSuccess();
      })
      .catch(err => {
        console.warn("Server unreachable. Saving exclusively to LocalStorage database.", err);
        // Save to local storage so it persists even in offline mode!
        saveToLocalStorage({ ...payload, id: Date.now(), status: 'Новий запит', created_at: new Date().toISOString() });
        triggerConfetti();
        setIsSaving(false);
        onSaveSuccess();
      });
  };

  const saveToLocalStorage = (newOrder) => {
    try {
      const existing = JSON.parse(localStorage.getItem('local_orders') || '[]');
      existing.unshift(newOrder);
      localStorage.setItem('local_orders', JSON.stringify(existing));
    } catch (e) {
      console.error("Failed to write to localStorage:", e);
    }
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 }
    });
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 500 }}>
          Завантаження студії конфігурації...
        </p>
      </div>
    );
  }

  // Generate color values for CSS filter shift
  const getColorHueShift = (hex) => {
    switch (hex) {
      case '#ffffff': return 'grayscale(1) brightness(1.2)';
      case '#1c1c1c': return 'grayscale(1) brightness(0.4)';
      case '#0f3b82': return 'hue-rotate(210deg) saturate(1.8)';
      case '#ab0f1a': return 'hue-rotate(350deg) saturate(2)';
      case '#004730': return 'hue-rotate(120deg) saturate(1.5)';
      case '#fafafa': return 'grayscale(1) brightness(1.2)';
      case '#090a0a': return 'grayscale(1) brightness(0.3)';
      case '#4f5255': return 'grayscale(1) brightness(0.7)';
      case '#94121b': return 'hue-rotate(345deg) saturate(1.8)';
      case '#162842': return 'hue-rotate(215deg) saturate(1.2)';
      case '#c01221': return 'hue-rotate(350deg) saturate(2.2)';
      case '#b9bbb6': return 'grayscale(0.7) brightness(0.9)';
      case '#0b6623': return 'hue-rotate(100deg) saturate(1.8)';
      case '#fcfcfa': return 'grayscale(1) brightness(1.1)';
      case '#0f0f10': return 'grayscale(1) brightness(0.3)';
      case '#8c9092': return 'grayscale(0.5) brightness(0.8)';
      case '#163a6a': return 'hue-rotate(205deg) saturate(1.5)';
      case '#9a1822': return 'hue-rotate(345deg) saturate(1.8)';
      case '#0c0d0d': return 'grayscale(1) brightness(0.3)';
      case '#163c7b': return 'hue-rotate(210deg) saturate(1.6)';
      case '#5a5e62': return 'grayscale(0.5) brightness(0.7)';
      case '#0b0c10': return 'grayscale(1) brightness(0.2)';
      case '#1c3c72': return 'hue-rotate(210deg) saturate(1.5)';
      case '#8c0a16': return 'hue-rotate(350deg) saturate(2)';
      case '#7a7d82': return 'grayscale(0.5) brightness(0.8)';
      default: return 'none';
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
        <button 
          onClick={onBack}
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--border-glass)',
            color: 'var(--text-main)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.6rem 1.25rem',
            borderRadius: '50px',
            cursor: 'pointer',
            fontSize: '0.85rem',
            fontWeight: 600,
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0, 229, 255, 0.1)'; e.currentTarget.style.borderColor = 'var(--accent-primary)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor = 'var(--border-glass)'; }}
        >
          <ChevronLeft size={16} />
          Назад до моделей
        </button>
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'rgba(0, 229, 255, 0.08)',
          border: '1px solid rgba(0, 229, 255, 0.2)',
          padding: '0.5rem 1rem',
          borderRadius: '50px',
          fontSize: '0.85rem',
          color: 'var(--accent-primary)',
          fontWeight: 700
        }}>
          <Sparkles size={14} />
          Студія конфігурації
        </div>
      </div>

      {/* Two-Column Workspace */}
      <div className="workspace" style={{
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        gap: '2.5rem',
        paddingBottom: '3rem',
      }}>
        
        {/* Left Column: Visual Studio & Summary Board */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Visual Showcase Box */}
          <div className="glass-panel" style={{
            padding: '1.5rem',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Visual Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Ваша конфігурація</span>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{model.name} ({selectedYear})</h2>
              </div>
              <span style={{
                background: 'var(--accent-primary)',
                color: 'var(--text-dark)',
                padding: '0.4rem 1rem',
                borderRadius: '50px',
                fontSize: '0.9rem',
                fontWeight: 700,
                boxShadow: '0 0 10px rgba(0,229,255,0.3)'
              }}>
                ${prices.total.toLocaleString()}
              </span>
            </div>

            {/* Custom 3D-Showcase Image with Paint Reflection and Neon glow */}
            <div style={{
              height: '340px',
              background: '#040608',
              borderRadius: 'var(--radius-md)',
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(255,255,255,0.03)',
              boxShadow: selectedExterior ? `0 10px 40px -10px ${selectedExterior.hex}66, inset 0 0 80px rgba(0,0,0,0.9)` : 'none',
              transition: 'all 0.5s ease',
              background: selectedExterior ? `radial-gradient(circle at center, ${selectedExterior.hex}18 0%, #030507 100%)` : '#040608'
            }}>
              {/* Studio Left Neon Tube */}
              {selectedExterior && (
                <div style={{
                  position: 'absolute',
                  left: '20px',
                  top: '10%',
                  bottom: '10%',
                  width: '3px',
                  background: selectedExterior.hex,
                  borderRadius: '10px',
                  boxShadow: `0 0 15px 2px ${selectedExterior.hex}`,
                  opacity: 0.7
                }} />
              )}
              
              {/* Studio Right Neon Tube */}
              {selectedExterior && (
                <div style={{
                  position: 'absolute',
                  right: '20px',
                  top: '10%',
                  bottom: '10%',
                  width: '3px',
                  background: selectedExterior.hex,
                  borderRadius: '10px',
                  boxShadow: `0 0 15px 2px ${selectedExterior.hex}`,
                  opacity: 0.7
                }} />
              )}

              {/* Main premium vehicle rendering with hue/saturation/brightness filters */}
              <img 
                src={`/images/${brand.toLowerCase()}.png`} 
                alt={model.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: selectedExterior ? getColorHueShift(selectedExterior.hex) : 'none',
                  transition: 'filter 0.5s ease'
                }}
              />
              
              {/* Floor ambient shine under the car */}
              {selectedExterior && (
                <div style={{
                  position: 'absolute',
                  bottom: '25px',
                  left: '10%',
                  right: '10%',
                  height: '6px',
                  background: selectedExterior.hex,
                  borderRadius: '50%',
                  filter: 'blur(10px)',
                  opacity: 0.8,
                  boxShadow: `0 0 25px 6px ${selectedExterior.hex}`
                }} />
              )}
              
              {/* Studio lighting effects */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '50%',
                background: 'linear-gradient(to bottom, rgba(255,255,255,0.04) 0%, transparent 100%)',
                pointerEvents: 'none'
              }} />
            </div>

            {/* Visual Specs Badge List */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div className="spec-badge">Рік: {selectedYear}</div>
              <div className="spec-badge">Клас: {selectedTrim ? selectedTrim.name : ''}</div>
              <div className="spec-badge" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                Колір: <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: selectedExterior ? selectedExterior.hex : '#ffffff', border: '1px solid rgba(255,255,255,0.2)' }}></span> {selectedExterior ? selectedExterior.name : ''}
              </div>
              <div className="spec-badge">Салон: {selectedInterior ? selectedInterior.name : ''}</div>
              <div className="spec-badge" style={{ color: 'var(--accent-primary)' }}>Опцій: {selectedOptions.length}</div>
            </div>
          </div>

          {/* Pricing Board */}
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.75rem' }}>Розрахунок вартості</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Базова ціна {model.name}</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>${prices.base.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Комплектація ({selectedTrim ? selectedTrim.name : ''})</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>+${prices.trim.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Колір кузова ({selectedExterior ? selectedExterior.name : ''})</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>+${prices.exterior.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Оздоблення салону ({selectedInterior ? selectedInterior.name : ''})</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>+${prices.interior.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Додаткові опції ({selectedOptions.length})</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>+${prices.optionsTotal.toLocaleString()}</span>
              </div>
              
              {/* Display admin-applied global discount/markup if active */}
              {globalDiscount !== 0 && (
                <div style={{
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  color: globalDiscount > 0 ? 'var(--accent-success)' : 'rgba(230, 57, 70, 0.9)', 
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  background: globalDiscount > 0 ? 'rgba(0, 230, 118, 0.05)' : 'rgba(230, 57, 70, 0.05)',
                  padding: '0.4rem 0.75rem',
                  borderRadius: 'var(--radius-sm)'
                }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Info size={14} />
                    {globalDiscount > 0 ? `Глобальна знижка салону (-${globalDiscount}%)` : `Спеціальний збір автосалону (+${Math.abs(globalDiscount)}%)`}
                  </span>
                  <span>
                    {globalDiscount > 0 ? '-' : '+'}${Math.abs(prices.discountAmount).toLocaleString()}
                  </span>
                </div>
              )}
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderTop: '2px dashed var(--border-glass)',
                paddingTop: '1.25rem',
                marginTop: '0.5rem',
                fontSize: '1.5rem',
                fontWeight: 800
              }}>
                <span className="gradient-accent-text">Загальна вартість</span>
                <span style={{ color: 'var(--accent-primary)', textShadow: '0 0 10px rgba(0,229,255,0.2)' }}>
                  ${prices.total.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* User Reservation Form */}
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>Оформити замовлення</h3>
            
            <form onSubmit={handleSaveConfiguration} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Ваше ім'я</label>
                <input 
                  type="text" 
                  value={userName} 
                  onChange={(e) => setUserName(e.target.value)} 
                  required
                  placeholder="Олександр Коваленко" 
                  className="input-field" 
                />
              </div>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1rem'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Електронна пошта</label>
                  <input 
                    type="email" 
                    value={userEmail} 
                    onChange={(e) => setUserEmail(e.target.value)} 
                    required
                    placeholder="example@gmail.com" 
                    className="input-field" 
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Телефон</label>
                  <input 
                    type="tel" 
                    value={userPhone} 
                    onChange={(e) => setUserPhone(e.target.value)} 
                    required
                    placeholder="+380 50 123 4567" 
                    className="input-field" 
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSaving}
                className="submit-btn"
              >
                {isSaving ? (
                  <>
                    <div className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }}></div>
                    Збереження...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Зберегти конфігурацію в БД
                  </>
                )}
              </button>
            </form>
          </div>

        </div>

        {/* Right Column: Customization Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Metallic Paint Texture Showcase */}
          {selectedExterior && (
            <div className="glass-panel" style={{ padding: '1rem' }}>
              <div 
                className="metallic-swatch"
                style={{
                  background: `radial-gradient(circle at top left, ${selectedExterior.hex} 20%, #030507 90%)`,
                }}
              >
                <div style={{ textShadow: '0 2px 5px rgba(0,0,0,0.8)' }}>
                  <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(255,255,255,0.7)' }}>Зразок фарби кузова</span>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff' }}>{selectedExterior.name}</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                    Ефект Metallic Gloss
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Year */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', color: '#ffffff' }}>1. Оберіть Рік Випуску</h4>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {configOptions.years.map(y => (
                <button
                  key={y}
                  onClick={() => setSelectedYear(y)}
                  className={`option-badge ${selectedYear === y ? 'active' : ''}`}
                >
                  {y} рік
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Trim / package */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', color: '#ffffff' }}>2. Пакет комплектації</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {configOptions.trims.map(trim => {
                const isActive = selectedTrim && selectedTrim.id === trim.id;
                return (
                  <div
                    key={trim.id}
                    onClick={() => setSelectedTrim(trim)}
                    className={`card-select ${isActive ? 'active' : ''}`}
                  >
                    <div style={{ display: 'flex', justifycontent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{trim.name}</span>
                      <span style={{ fontSize: '0.9rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                        +${convertUahToUsd(trim.price).toLocaleString()}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{trim.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 3: Body Colors */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.15rem', color: '#ffffff' }}>3. Колір кузова (Exterior paint)</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              {configOptions.exteriorColors.map(color => {
                const isActive = selectedExterior && selectedExterior.id === color.id;
                return (
                  <button
                    key={color.id}
                    onClick={() => setSelectedExterior(color)}
                    title={`${color.name} (+$${convertUahToUsd(color.price)})`}
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      background: color.hex,
                      border: isActive ? '3px solid var(--accent-primary)' : '2px solid rgba(255,255,255,0.2)',
                      boxShadow: isActive ? `0 0 15px ${color.hex}` : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.1)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                  >
                    {isActive && <Check size={18} style={{ color: color.hex === '#ffffff' ? '#000' : '#fff', position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontWeight: 800 }} />}
                  </button>
                );
              })}
            </div>
            {selectedExterior && (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
                Обрано: <strong style={{ color: '#fff' }}>{selectedExterior.name}</strong> (+${convertUahToUsd(selectedExterior.price)})
              </p>
            )}
          </div>

          {/* Step 4: Cabin Colors */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.15rem', color: '#ffffff' }}>4. Оздоблення салону</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              {configOptions.interiorColors.map(color => {
                const isActive = selectedInterior && selectedInterior.id === color.id;
                return (
                  <button
                    key={color.id}
                    onClick={() => setSelectedInterior(color)}
                    title={`${color.name} (+$${convertUahToUsd(color.price)})`}
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      background: color.hex,
                      border: isActive ? '3px solid var(--accent-primary)' : '2px solid rgba(255,255,255,0.2)',
                      boxShadow: isActive ? `0 0 15px ${color.hex}` : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.1)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                  >
                    {isActive && <Check size={18} style={{ color: color.hex === '#ededed' ? '#000' : '#fff', position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontWeight: 800 }} />}
                  </button>
                );
              })}
            </div>
            {selectedInterior && (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
                Обрано: <strong style={{ color: '#fff' }}>{selectedInterior.name}</strong> (+${convertUahToUsd(selectedInterior.price)})
              </p>
            )}
          </div>

          {/* Step 5: Options */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.15rem', color: '#ffffff' }}>5. Додаткові опції</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {configOptions.options.map(option => {
                const isChecked = selectedOptions.some(o => o.id === option.id);
                return (
                  <div
                    key={option.id}
                    onClick={() => handleToggleOption(option)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.85rem 1rem',
                      background: isChecked ? 'rgba(0,229,255,0.03)' : 'rgba(255,255,255,0.01)',
                      border: isChecked ? '1px solid rgba(0,229,255,0.25)' : '1px solid rgba(255,255,255,0.03)',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => { if (!isChecked) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                    onMouseLeave={(e) => { if (!isChecked) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.03)'; }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {isChecked ? (
                        <CheckSquare size={18} style={{ color: 'var(--accent-primary)' }} />
                      ) : (
                        <Square size={18} style={{ color: 'var(--text-muted)' }} />
                      )}
                      <span style={{ fontSize: '0.9rem', color: isChecked ? '#fff' : 'var(--text-muted)', fontWeight: isChecked ? 600 : 400 }}>{option.name}</span>
                    </div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                      +${convertUahToUsd(option.price).toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

      {/* Styled inline components to handle premium interactions */}
      <style dangerouslySetInnerHTML={{__html: `
        .spec-badge {
          background: rgba(255,255,255,0.04);
          border: 1px solid var(--border-glass);
          padding: 0.4rem 0.85rem;
          border-radius: 50px;
          font-size: 0.8rem;
          font-weight: 500;
          color: var(--text-muted);
        }
        .option-badge {
          background: rgba(255,255,255,0.02);
          border: 1px solid var(--border-glass);
          color: var(--text-muted);
          padding: 0.6rem 1.25rem;
          border-radius: 50px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.85rem;
          transition: all 0.2s ease;
        }
        .option-badge.active, .option-badge:hover {
          background: rgba(0, 229, 255, 0.08);
          border-color: var(--accent-primary);
          color: #fff;
          box-shadow: var(--glow-shadow);
        }
        .card-select {
          border: 1px solid var(--border-glass);
          background: rgba(255, 255, 255, 0.01);
          border-radius: var(--radius-sm);
          padding: 1rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .card-select.active, .card-select:hover {
          background: rgba(0, 229, 255, 0.04);
          border-color: var(--accent-primary);
          box-shadow: var(--glow-shadow);
        }
        .card-select.active {
          border-width: 2px;
          padding: calc(1rem - 1px);
        }
        .input-field {
          background: rgba(0,0,0,0.2);
          border: 1px solid var(--border-glass);
          color: #fff;
          border-radius: var(--radius-sm);
          padding: 0.75rem 1rem;
          font-size: 0.9rem;
          outline: none;
          transition: all 0.2s ease;
          width: 100%;
        }
        .input-field:focus {
          border-color: var(--accent-primary);
          box-shadow: var(--glow-shadow);
        }
        .submit-btn {
          background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%);
          border: none;
          color: #fff;
          font-weight: 700;
          font-size: 1rem;
          padding: 0.9rem 1.5rem;
          border-radius: var(--radius-sm);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(0,229,255,0.2);
          margin-top: 0.5rem;
        }
        .submit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0,229,255,0.4), 0 0 15px var(--accent-secondary);
        }
        .submit-btn:active {
          transform: translateY(0);
        }
        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        @media (max-width: 992px) {
          .workspace {
            grid-template-columns: 1fr !important;
          }
        }
      `}} />
    </div>
  );
}

export default Configurator;
