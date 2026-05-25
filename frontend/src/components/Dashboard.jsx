import React, { useState, useEffect } from 'react';
import { Trash2, Calendar, FileText, Plus, ChevronDown, ChevronUp, User, Mail, Phone, Download, Lock, LogOut, Percent, BarChart3, TrendingUp, Info } from 'lucide-react';

function Dashboard({ onNewConfig }) {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedConfig, setExpandedConfig] = useState(null);

  // Authentication State
  const [isAdmin, setIsAdmin] = useState(() => {
    return sessionStorage.getItem('is_admin_logged') === 'true';
  });
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  // Admin Features state
  const [globalDiscount, setGlobalDiscount] = useState(0);
  const [stats, setStats] = useState({
    summary: { total_orders: 0, total_revenue: 0 },
    brands: []
  });

  // Offline fallback configurations in case database has no elements
  const DEFAULT_FALLBACKS = [
    {
      id: 1001,
      brand: "Porsche",
      model: "Porsche 911 Carrera GTS",
      year: 2026,
      trim: "GTS Sport Design",
      exterior_color: "Crayon Special Color",
      interior_color: "Bordeaux Red Leather Interior",
      options: ["Система допомоги при паркуванні Surround View", "Зсувний/підйомний скляний люк", "High-End аудіосистема Burmester Surround Sound"],
      total_price: 169350,
      status: "В процесі збірки",
      user_name: "Олександр Коваленко",
      user_email: "olex.kovalenko@example.com",
      user_phone: "+380 50 123 4567",
      created_at: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
      id: 1002,
      brand: "Tesla",
      model: "Tesla Model S Plaid",
      year: 2025,
      trim: "Plaid Tri-Motor",
      exterior_color: "Ultra Red",
      interior_color: "Black and White Ultra Premium",
      options: ["Кермо-штурвал Yoke Steering Wheel", "Full Self-Driving Capability (Повний автопілот)"],
      total_price: 122175,
      status: "Новий запит",
      user_name: "Дмитро Марченко",
      user_email: "d.marchenko@gmail.com",
      user_phone: "+380 67 987 6543",
      created_at: new Date(Date.now() - 3600000 * 24).toISOString()
    }
  ];

  const fetchConfigurations = () => {
    setLoading(true);
    
    // Fetch from SQLite backend
    fetch('/api/configurations')
      .then(res => {
        if (!res.ok) throw new Error('Не вдалося завантажити дані з сервера');
        return res.json();
      })
      .then(data => {
        // Merge with local storage orders so both server database AND local mock orders are preserved!
        const local = JSON.parse(localStorage.getItem('local_orders') || '[]');
        
        // Remove duplicates between local and server using IDs
        const serverIds = new Set(data.map(item => item.id));
        const uniqueLocal = local.filter(item => !serverIds.has(item.id));
        
        const merged = [...data, ...uniqueLocal];
        setConfigs(merged);
        calculateStats(merged);
        setLoading(false);
      })
      .catch(err => {
        console.warn("Backend not reachable. Working exclusively in LocalStorage database mode.", err);
        
        // Read from LocalStorage. If empty, seed default mocks so page has stunning sample data!
        let local = JSON.parse(localStorage.getItem('local_orders') || '[]');
        if (local.length === 0) {
          localStorage.setItem('local_orders', JSON.stringify(DEFAULT_FALLBACKS));
          local = DEFAULT_FALLBACKS;
        }
        setConfigs(local);
        calculateStats(local);
        setLoading(false);
      });
  };

  const fetchSettings = () => {
    fetch('/api/settings')
      .then(res => {
        if (res.ok) return res.json();
        return { global_discount: 0 };
      })
      .then(data => {
        setGlobalDiscount(data.global_discount || 0);
      })
      .catch(() => {
        const localDiscount = parseInt(localStorage.getItem('admin_global_discount') || '0');
        setGlobalDiscount(localDiscount);
      });
  };

  useEffect(() => {
    fetchConfigurations();
    fetchSettings();
  }, []);

  // Recalculate statistics dynamically for full safety in both online and offline mode!
  const calculateStats = (ordersList) => {
    const totalOrders = ordersList.length;
    const totalRevenue = ordersList.reduce((acc, curr) => acc + curr.total_price, 0);
    
    // Group by brand
    const brandMap = {};
    ordersList.forEach(ord => {
      brandMap[ord.brand] = (brandMap[ord.brand] || 0) + 1;
    });
    
    const brandStats = Object.keys(brandMap).map(b => ({
      brand: b,
      count: brandMap[b],
      percentage: Math.round((brandMap[b] / totalOrders) * 100)
    }));

    setStats({
      summary: { total_orders: totalOrders, total_revenue: totalRevenue },
      brands: brandStats
    });
  };

  // Admin login credentials validator
  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (loginUser === 'admin' && loginPass === '1234') {
      setIsAdmin(true);
      sessionStorage.setItem('is_admin_logged', 'true');
      setShowAdminLogin(false);
      setLoginError('');
      setLoginUser('');
      setLoginPass('');
    } else {
      setLoginError('Неправильний логін або пароль!');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('is_admin_logged');
  };

  // Change CRM Order Status
  const handleStatusChange = (id, newStatus) => {
    // 1. Update in local React state first
    const updated = configs.map(c => c.id === id ? { ...c, status: newStatus } : c);
    setConfigs(updated);
    calculateStats(updated);

    // 2. Synchronize to LocalStorage
    const local = JSON.parse(localStorage.getItem('local_orders') || '[]');
    const updatedLocal = local.map(c => c.id === id ? { ...c, status: newStatus } : c);
    localStorage.setItem('local_orders', JSON.stringify(updatedLocal));

    // 3. Make HTTP PUT to SQL server
    fetch(`/api/configurations/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: newStatus })
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to update status on server');
        return res.json();
      })
      .catch(err => {
        console.warn("Server status update failed. Local database successfully synchronized instead.", err);
      });
  };

  // Delete configuration
  const handleDelete = (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Ви впевнені, що хочете видалити цю конфігурацію?')) return;

    // 1. Update local React state
    const filtered = configs.filter(c => c.id !== id);
    setConfigs(filtered);
    calculateStats(filtered);

    // 2. Remove from LocalStorage
    const local = JSON.parse(localStorage.getItem('local_orders') || '[]');
    const filteredLocal = local.filter(c => c.id !== id);
    localStorage.setItem('local_orders', JSON.stringify(filteredLocal));

    // 3. Make HTTP DELETE to server SQL
    fetch(`/api/configurations/${id}`, {
      method: 'DELETE'
    })
      .catch(err => {
        console.warn("Failed to delete on server SQLite. Local database successfully synchronized instead.", err);
      });
  };

  // Global Discount/Markup slider handler
  const handleDiscountChange = (e) => {
    const val = parseInt(e.target.value);
    setGlobalDiscount(val);
    localStorage.setItem('admin_global_discount', val.toString());

    // Update on server settings SQLite
    fetch('/api/settings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ global_discount: val })
    }).catch(err => console.warn("Failed to save settings on server.", err));
  };

  // CSV Excel Export Generator
  const handleExportCSV = () => {
    if (configs.length === 0) return;
    
    // Define headers
    let csvContent = "ID,Brand,Model,Year,Trim,Exterior Color,Interior Color,Options,Total Price,Status,Client Name,Client Email,Client Phone,Created At\n";
    
    // Append rows
    configs.forEach(c => {
      const optionsJoined = (c.options || []).join('; ');
      const row = [
        c.id,
        `"${c.brand}"`,
        `"${c.model}"`,
        c.year,
        `"${c.trim}"`,
        `"${c.exterior_color}"`,
        `"${c.interior_color}"`,
        `"${optionsJoined}"`,
        c.total_price,
        `"${c.status}"`,
        `"${c.user_name}"`,
        `"${c.user_email}"`,
        `"${c.user_phone}"`,
        `"${c.created_at}"`
      ].join(',');
      csvContent += row + "\n";
    });

    // Create browser trigger download
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `drive_studio_orders_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleExpand = (id) => {
    setExpandedConfig(expandedConfig === id ? null : id);
  };

  const getStatusClass = (statusStr) => {
    switch (statusStr) {
      case 'Новий запит': return 'status-new';
      case 'Підтверджено': return 'status-confirmed';
      case 'В процесі збірки': return 'status-assembling';
      case 'Доставка': return 'status-delivering';
      case 'Завершено': return 'status-completed';
      default: return 'status-new';
    }
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 500 }}>
          Отримання бази даних замовлень...
        </p>
      </div>
    );
  }

  // Filter orders: normal clients only see their locally created configurations, admin sees EVERYTHING!
  const getVisibleConfigs = () => {
    if (isAdmin) return configs;
    
    // Regular clients see only what is saved in their localStorage local_orders
    const local = JSON.parse(localStorage.getItem('local_orders') || '[]');
    const localIds = new Set(local.map(item => item.id));
    return configs.filter(c => localIds.has(c.id));
  };

  const visibleConfigs = getVisibleConfigs();

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Admin Login Modal / Panel */}
      {showAdminLogin && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(5, 7, 10, 0.85)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="glass-panel" style={{ padding: '2.5rem', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '1.5rem', border: '1px solid var(--accent-primary)', boxShadow: 'var(--glow-shadow-intense)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--accent-primary)', justifyContent: 'center' }}>
              <Lock size={24} />
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Вхід Адміністратора</h2>
            </div>
            
            <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Логін</label>
                <input 
                  type="text" 
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  className="input-field" 
                  required
                  placeholder="admin" 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Пароль</label>
                <input 
                  type="password" 
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="input-field" 
                  required
                  placeholder="••••" 
                />
              </div>

              {loginError && (
                <p style={{ color: '#e63946', fontSize: '0.8rem', fontWeight: 600, textAlign: 'center' }}>{loginError}</p>
              )}

              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setShowAdminLogin(false)} className="option-badge" style={{ flex: 1, borderRadius: 'var(--radius-sm)' }}>
                  Скасувати
                </button>
                <button type="submit" className="submit-btn" style={{ flex: 1, margin: 0 }}>
                  Увійти
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Title Header */}
      <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginTop: '1rem' }}>
        <div>
          <h1 className="gradient-text" style={{ fontSize: '2.8rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            {isAdmin ? 'Панель Управління Дилера' : 'Мої Конфігурації'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
            {isAdmin ? 'Панель CRM для моніторингу замовлень, аналітики продажів та гнучкого дисконтування.' : 'Переглядайте та редагуйте конфігуровані вами автомобілі.'}
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          {isAdmin ? (
            <button 
              onClick={handleAdminLogout}
              className="option-badge"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                borderColor: '#e63946',
                color: '#e63946'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(230,57,70,0.1)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
            >
              <LogOut size={16} />
              Вийти
            </button>
          ) : (
            <button 
              onClick={() => setShowAdminLogin(true)}
              className="option-badge"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <Lock size={16} />
              Вхід адміна
            </button>
          )}

          <button 
            onClick={onNewConfig}
            className="submit-btn"
            style={{ margin: 0, borderRadius: '50px' }}
          >
            <Plus size={16} />
            Конфігурувати авто
          </button>
        </div>
      </section>

      {/* Admin Panel: Analytics and System Settings */}
      {isAdmin && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Analytics Statistics Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1.5rem'
          }}>
            
            <div className="glass-panel analytics-card analytics-blue">
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Загальна вартість замовлень</span>
              <strong style={{ fontSize: '1.8rem', color: '#fff' }}>${stats.summary.total_revenue.toLocaleString()}</strong>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--accent-success)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
                <TrendingUp size={14} />
                Активний капітал
              </div>
            </div>

            <div className="glass-panel analytics-card analytics-purple">
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Кількість замовлень</span>
              <strong style={{ fontSize: '1.8rem', color: '#fff' }}>{stats.summary.total_orders} авто</strong>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Збережено в базі даних SQLite</span>
            </div>

            <div className="glass-panel analytics-card analytics-green" style={{ gridColumn: 'span 2' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <BarChart3 size={14} /> Популярність Брендів (Розподіл замовлень)
              </span>
              
              {stats.brands.length === 0 ? (
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '0.5rem' }}>Немає даних для аналітики</span>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.5rem' }}>
                  {stats.brands.map(s => (
                    <div key={s.brand} style={{ fontSize: '0.8rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.1rem' }}>
                        <span style={{ fontWeight: 600 }}>{s.brand}</span>
                        <span style={{ color: 'var(--text-muted)' }}>{s.count} од ({s.percentage}%)</span>
                      </div>
                      <div className="stats-bar-container">
                        <div className="stats-bar-fill" style={{ width: `${s.percentage}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Dealership Global Pricing Slider */}
          <div className="glass-panel" style={{
            padding: '1.5rem 2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '2rem',
            border: '1px solid rgba(124, 77, 255, 0.2)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '300px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: 'rgba(124, 77, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-secondary)'
              }}>
                <Percent size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Націнки та Знижки Автосалону</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.15rem' }}>
                  Керуйте глобальними цінами на сайті в реальному часі. Значення міняє кінцеві розрахунки в конфігураторі.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', minWidth: '320px' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <input 
                  type="range" 
                  min="-20" 
                  max="20" 
                  value={globalDiscount}
                  onChange={handleDiscountChange}
                  className="admin-slider"
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  <span>+20% Націнка</span>
                  <span>0% Стандарт</span>
                  <span>-20% Знижка</span>
                </div>
              </div>

              <div style={{
                background: globalDiscount > 0 ? 'rgba(0, 230, 118, 0.1)' : globalDiscount < 0 ? 'rgba(230, 57, 70, 0.1)' : 'rgba(255,255,255,0.05)',
                border: `1px solid ${globalDiscount > 0 ? 'var(--accent-success)' : globalDiscount < 0 ? '#e63946' : 'var(--border-glass)'}`,
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius-sm)',
                minWidth: '85px',
                textAlign: 'center',
                fontSize: '1.1rem',
                fontWeight: 800,
                color: globalDiscount > 0 ? 'var(--accent-success)' : globalDiscount < 0 ? '#e63946' : '#fff'
              }}>
                {globalDiscount > 0 ? `-${globalDiscount}%` : globalDiscount < 0 ? `+${Math.abs(globalDiscount)}%` : '0%'}
              </div>
            </div>
          </div>

          {/* CRM Helper Actions (Export CSV) */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>База даних замовлень SQLite:</span>
            
            <button 
              onClick={handleExportCSV}
              className="option-badge"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                borderColor: 'var(--accent-primary)',
                color: 'var(--accent-primary)',
                fontWeight: 600
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,229,255,0.05)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
            >
              <Download size={14} />
              Експорт в Excel (.CSV)
            </button>
          </div>

        </div>
      )}

      {/* Configured Builds Listing */}
      {visibleConfigs.length === 0 ? (
        <div className="glass-panel" style={{
          padding: '5rem 2rem',
          textAlign: 'center',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.5rem'
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'rgba(0, 229, 255, 0.05)',
            border: '1px solid rgba(0, 229, 255, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-primary)',
            filter: 'drop-shadow(0 0 10px rgba(0, 229, 255, 0.2))'
          }}>
            <FileText size={36} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Немає збережених конфігурацій</h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto' }}>
              {isAdmin ? 'База даних замовлень наразі пуста.' : 'Ви ще не створили жодного кастомного автомобіля. Почніть проектування прямо зараз!'}
            </p>
          </div>
          {!isAdmin && (
            <button 
              onClick={onNewConfig}
              className="submit-btn"
              style={{ padding: '0.75rem 2rem', borderRadius: '50px', background: 'rgba(0,229,255,0.1)', border: '1px solid var(--accent-primary)', color: 'var(--accent-primary)', boxShadow: 'none' }}
            >
              Створити першу збірку
            </button>
          )}
        </div>
      ) : (
        /* Grid list of configurations */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingBottom: '3rem' }}>
          {visibleConfigs.map(config => {
            const isExpanded = expandedConfig === config.id;
            const dateStr = new Date(config.created_at).toLocaleDateString('uk-UA', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div 
                key={config.id} 
                className="glass-panel"
                style={{
                  borderRadius: 'var(--radius-md)',
                  border: isExpanded ? '1px solid var(--accent-primary)' : '1px solid var(--border-glass)',
                  boxShadow: isExpanded ? 'var(--glow-shadow)' : '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onClick={() => toggleExpand(config.id)}
              >
                {/* Collapsed Header Summary */}
                <div style={{
                  padding: '1.5rem 2rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1.5rem',
                  background: isExpanded ? 'rgba(0,229,255,0.02)' : 'transparent'
                }}>
                  {/* Brand & Model Name */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{
                      width: '60px',
                      height: '60px',
                      background: '#07090c',
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                      border: '1px solid rgba(255,255,255,0.05)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <img 
                        src={`/images/${config.brand.toLowerCase()}.png`} 
                        alt={config.brand}
                        style={{ width: '90%', height: '90%', objectFit: 'contain' }}
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{config.model}</h2>
                        
                        {/* Interactive Status selector for Admin, plain badge for Customer */}
                        {isAdmin ? (
                          <select
                            value={config.status || 'Новий запит'}
                            onClick={(e) => e.stopPropagation()} // Prevent card collapse
                            onChange={(e) => handleStatusChange(config.id, e.target.value)}
                            className={`select-field ${getStatusClass(config.status)}`}
                            style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', height: '24px', fontWeight: 700, borderRadius: '50px' }}
                          >
                            <option value="Новий запит">Новий запит</option>
                            <option value="Підтверджено">Підтверджено</option>
                            <option value="В процесі збірки">В процесі збірки</option>
                            <option value="Доставка">Доставка</option>
                            <option value="Завершено">Завершено</option>
                          </select>
                        ) : (
                          <span className={`status-tag ${getStatusClass(config.status)}`}>
                            {config.status || 'Новий запит'}
                          </span>
                        )}
                      </div>
                      
                      <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Calendar size={12} />
                          {config.year} рік
                        </span>
                        <span>•</span>
                        <span>{config.trim}</span>
                      </div>
                    </div>
                  </div>

                  {/* Price, Action & Expansion controls */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>Кінцева ціна</span>
                      <strong style={{ fontSize: '1.5rem', color: 'var(--accent-primary)', fontWeight: 800 }}>
                        ${config.total_price.toLocaleString()}
                      </strong>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <button
                        onClick={(e) => handleDelete(config.id, e)}
                        title="Видалити"
                        style={{
                          background: 'rgba(230, 57, 70, 0.1)',
                          border: '1px solid rgba(230, 57, 70, 0.2)',
                          color: '#e63946',
                          width: '38px',
                          height: '38px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = '#e63946'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(230, 57, 70, 0.1)'; e.currentTarget.style.color = '#e63946'; }}
                      >
                        <Trash2 size={16} />
                      </button>
                      <button
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid var(--border-glass)',
                          color: 'var(--text-main)',
                          width: '38px',
                          height: '38px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Detailed View */}
                {isExpanded && (
                  <div style={{
                    padding: '2rem',
                    borderTop: '1px solid var(--border-glass)',
                    background: 'rgba(0,0,0,0.15)',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '2.5rem'
                  }} className="expanded-grid">
                    
                    {/* Left: Configuration parameters */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>Специфікація</h3>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Бренд</span>
                          <span style={{ fontWeight: 600 }}>{config.brand}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Модель</span>
                          <span style={{ fontWeight: 600 }}>{config.model}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Рік випуску</span>
                          <span style={{ fontWeight: 600 }}>{config.year}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Клас комплектації</span>
                          <span style={{ fontWeight: 600 }}>{config.trim}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Колір кузова</span>
                          <span style={{ fontWeight: 600 }}>{config.exterior_color}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Оздоблення салону</span>
                          <span style={{ fontWeight: 600 }}>{config.interior_color}</span>
                        </div>
                      </div>

                      {/* Display Selected Options */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Обрані додаткові опції ({config.options.length}):</span>
                        {config.options.length === 0 ? (
                          <span style={{ fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>Немає обраних опцій</span>
                        ) : (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                            {config.options.map((opt, idx) => (
                              <span 
                                key={idx} 
                                style={{
                                  background: 'rgba(0, 229, 255, 0.05)',
                                  border: '1px solid rgba(0, 229, 255, 0.15)',
                                  padding: '0.3rem 0.75rem',
                                  borderRadius: '50px',
                                  fontSize: '0.75rem',
                                  color: 'var(--accent-primary)',
                                  fontWeight: 500
                                }}
                              >
                                {opt}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right: Client Details & Date */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>Дані клієнта</h3>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.9rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <User size={16} style={{ color: 'var(--accent-primary)' }} />
                          <div>
                            <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>ПІБ</span>
                            <span style={{ fontWeight: 600 }}>{config.user_name}</span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <Mail size={16} style={{ color: 'var(--accent-primary)' }} />
                          <div>
                            <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>Електронна пошта</span>
                            <span style={{ fontWeight: 600 }}>{config.user_email}</span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <Phone size={16} style={{ color: 'var(--accent-primary)' }} />
                          <div>
                            <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>Контактний телефон</span>
                            <span style={{ fontWeight: 600 }}>{config.user_phone}</span>
                          </div>
                        </div>
                        
                        <div style={{
                          borderTop: '1px solid rgba(255,255,255,0.05)',
                          paddingTop: '1rem',
                          marginTop: '0.5rem',
                          color: 'var(--text-muted)',
                          fontSize: '0.75rem'
                        }}>
                          Збережено в базу даних: <strong>{dateStr}</strong>
                        </div>
                      </div>
                    </div>

                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Styled responsive adjustments */}
      <style dangerouslySetInnerHTML={{__html: `
        @media (max-width: 768px) {
          .expanded-grid {
            grid-template-columns: 1fr !important;
            gap: 1.5rem !important;
          }
        }
      `}} />
    </div>
  );
}

export default Dashboard;
