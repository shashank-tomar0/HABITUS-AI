'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useFarmer } from '@/context/FarmerContext';
import styles from './Navbar.module.css';

const navItems = [
  { href: '/', label: 'Home', labelHi: 'होम', icon: '🏠' },
  { href: '/scanner', label: 'AI Scanner', labelHi: 'एआई स्कैनर', icon: '🔍' },
  { href: '/crops', label: 'Crop Library', labelHi: 'फसल पुस्तकालय', icon: '🌾' },
  { href: '/community', label: 'Community', labelHi: 'समुदाय', icon: '💬' },
  { href: '/mandi', label: 'Mandi Rates', labelHi: 'मंडी भाव', icon: '📊' },
  { href: '/transport', label: 'Transport', labelHi: 'परिवहन', icon: '🚛' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [lang, setLang] = useState('en');
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile, login, logout, isReady } = useFarmer();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [name, setName] = useState('');
  const [stateName, setStateName] = useState('Maharashtra');

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    login({ name, state: stateName, role: 'Farmer' });
    setShowLoginModal(false);
  };

  return (
    <>
      <nav className={styles.nav}>
        <div className={styles.navInner}>
          <Link href="/" className={styles.logo}>
            <span className={styles.logoIcon}>🌾</span>
            <span>Krishi<span className={styles.logoGreen}>Saathi</span></span>
          </Link>

          <div className={styles.navLinks}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${pathname === item.href ? styles.navLinkActive : ''}`}
              >
                <span>{item.icon}</span>
                <span>{lang === 'hi' ? item.labelHi : item.label}</span>
              </Link>
            ))}
          </div>

          <div className={styles.langToggle}>
            {isReady && profile ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, lineHeight: 1 }}>{profile.name}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>📍 {profile.state}</span>
                </div>
                <button className="btn btn-secondary" onClick={logout} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Logout</button>
              </div>
            ) : (
              <button className="btn btn-primary" onClick={() => setShowLoginModal(true)} style={{ padding: '8px 16px', borderRadius: '50px' }}>
                👨‍🌾 Sign In
              </button>
            )}
          </div>

          <button
            className={styles.mobileToggle}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      <div className={`${styles.mobileMenu} ${mobileOpen ? styles.open : ''}`}>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={styles.mobileNavLink}
            onClick={() => setMobileOpen(false)}
          >
            <span>{item.icon}</span>
            <span>{lang === 'hi' ? item.labelHi : item.label}</span>
          </Link>
        ))}
        <div className={styles.langToggle} style={{ marginTop: 'auto' }}>
          <button
            className={`${styles.langBtn} ${lang === 'en' ? styles.langBtnActive : ''}`}
            onClick={() => setLang('en')}
          >
            English
          </button>
          <button
            className={`${styles.langBtn} ${lang === 'hi' ? styles.langBtnActive : ''}`}
            onClick={() => setLang('hi')}
          >
            हिन्दी
          </button>
        </div>
      </div>

      {/* Login Modal */}
      {showLoginModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            background: 'var(--bg-primary)', padding: '32px', borderRadius: '16px',
            width: '90%', maxWidth: '400px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
          }}>
            <h2 style={{ marginBottom: '8px', fontSize: '1.5rem', color: 'var(--text-primary)' }}>👨‍🌾 Create Profile</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '0.9rem' }}>
              Personalize your KrishiSaathi experience.
            </p>
            <form onSubmit={handleLoginSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Full Name</label>
                <input required type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ramesh Singh"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-medium)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', outline: 'none' }}
                />
              </div>
              <div style={{ marginBottom: '32px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Farming State</label>
                <select value={stateName} onChange={e => setStateName(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-medium)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', outline: 'none' }}
                >
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Punjab">Punjab</option>
                  <option value="Gujarat">Gujarat</option>
                  <option value="Haryana">Haryana</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Madhya Pradesh">Madhya Pradesh</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowLoginModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
