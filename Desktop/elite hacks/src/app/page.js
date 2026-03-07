'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useFarmer } from '@/context/FarmerContext';
import styles from './page.module.css';

const modules = [
  {
    href: '/scanner',
    icon: '🔍',
    title: 'AI Crop Scanner',
    titleHi: 'एआई फसल स्कैनर',
    description: 'Upload a photo of a diseased plant and let our Groq Vision AI instantly diagnose it and recommend treatments.',
    color: 'amber',
    stats: 'Instant Diagnosis'
  },
  {
    href: '/crops',
    icon: '🌾',
    title: 'Crop Library',
    titleHi: 'फसल पुस्तकालय',
    description: 'Comprehensive crop profiles with seasonality, soil requirements, pest management, and fertilizer schedules for 10+ Indian crops.',
    color: 'green',
    stats: '10+ Crops'
  },
  {
    href: '/community',
    icon: '💬',
    title: 'Community Q&A',
    titleHi: 'समुदाय प्रश्नोत्तर',
    description: 'Ask questions, share knowledge, and get expert answers from agricultural scientists and experienced farmers.',
    color: 'blue',
    stats: '50+ Questions'
  },
  {
    href: '/mandi',
    icon: '📊',
    title: 'Mandi Rates',
    titleHi: 'मंडी भाव',
    description: 'Live commodity prices from mandis across India. Track trends, compare with MSP, and make informed selling decisions.',
    color: 'amber',
    stats: '8+ Markets'
  },
  {
    href: '/transport',
    icon: '🚛',
    title: 'Transport Support',
    titleHi: 'परिवहन सहायता',
    description: 'Connect with verified logistics providers, request pickups, and get competitive quotes for transporting your produce.',
    color: 'earth',
    stats: '15+ Providers'
  }
];

const stats = [
  { value: '10+', label: 'Crop Profiles', icon: '🌱' },
  { value: '50+', label: 'Expert Answers', icon: '🎓' },
  { value: '8+', label: 'Mandi Markets', icon: '🏪' },
  { value: '100%', label: 'Free to Use', icon: '💚' }
];

const features = [
  { icon: '🌐', title: 'Bilingual', titleHi: 'द्विभाषी', desc: 'Full Hindi & English support throughout the platform' },
  { icon: '📱', title: 'Mobile First', titleHi: 'मोबाइल पहले', desc: 'Designed for smartphones — works perfectly on any device' },
  { icon: '🔍', title: 'Smart Search', titleHi: 'स्मार्ट खोज', desc: 'Find crops, questions, and rates instantly with live search' },
  { icon: '👨‍🌾', title: 'Farmer First', titleHi: 'किसान पहले', desc: 'Built specifically for the needs of Indian farmers' },
  { icon: '📊', title: 'Data Driven', titleHi: 'डेटा आधारित', desc: 'Real market data and agricultural intelligence at your fingertips' },
  { icon: '🤝', title: 'Community', titleHi: 'समुदाय', desc: 'Learn from experienced farmers and agricultural experts' },
];

export default function Home() {
  const { profile, isReady } = useFarmer();
  const [weatherData, setWeatherData] = useState(null);

  const isPersonalized = !!profile;
  const userLocation = isPersonalized && profile.state ? profile.state : 'Nashik';

  useEffect(() => {
    async function fetchWeather() {
      try {
        const res = await fetch(`/api/weather?location=${userLocation}`);
        const data = await res.json();
        setWeatherData(data);
      } catch (err) {
        console.error("Failed to load live weather.");
      }
    }
    fetchWeather();
  }, [userLocation]);

  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroOverlay}></div>
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <span>🌾</span> Built for India&apos;s Farmers
          </div>
          <h1 className={styles.heroTitle}>
            Krishi<span className={styles.heroGreen}>Saathi</span>
          </h1>
          <p className={styles.heroSubtitle}>
            Your intelligent farming companion — crop guidance, community support,
            live mandi rates, and transport logistics in one platform.
          </p>
          <div className={styles.heroCTA}>
            <Link href="/crops" className="btn btn-primary btn-lg">
              🌾 Explore Crops
            </Link>
            <Link href="/mandi" className="btn btn-secondary btn-lg">
              📊 Check Mandi Rates
            </Link>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <div className={styles.heroCard}>
            <div className={styles.heroCardIcon}>🌾</div>
            <div className={styles.heroCardTitle}>Rice (Paddy)</div>
            <div className={styles.heroCardMeta}>Kharif · 120-150 days</div>
            <div className={styles.heroCardStats}>
              <span className="badge badge-green">High Yield</span>
              <span className="badge badge-amber">Water Intensive</span>
            </div>
          </div>
        </div>
      </section>

      {/* Weather & Disease Forecast (Wow Feature) */}
      <section className={styles.weatherSection}>
        <div className="container">
          <div className={styles.weatherCard}>
            <div className={styles.statsCard}>
              <div className={styles.statsHeader}>
                <span className={styles.statsIcon}>🌤️</span>
                <div>
                  <h3 className={styles.statsTitle}>{userLocation} Weather</h3>
                  <p className={styles.statsSubtitle}>
                    {weatherData ? weatherData.desc : 'Loading live data...'}
                  </p>
                </div>
              </div>
              <div className={styles.weatherGrid}>
                <div className={styles.weatherItem}>
                  <span className={styles.weatherVal}>{weatherData ? `${weatherData.temp}°C` : '--°C'}</span>
                  <span className={styles.weatherLabel}>Temperature</span>
                </div>
                <div className={styles.weatherItem}>
                  <span className={styles.weatherVal}>{weatherData ? `${weatherData.humidity}%` : '--%'}</span>
                  <span className={styles.weatherLabel}>Humidity</span>
                </div>
                <div className={styles.weatherItem}>
                  <span className={styles.weatherVal}>{weatherData ? `${weatherData.wind} km/h` : '--'}</span>
                  <span className={styles.weatherLabel}>Wind Speed</span>
                </div>
              </div>
            </div>
            <div className={styles.diseaseAlert}>
              <span className={styles.alertIcon}>⚠️</span>
              <div className={styles.alertContent}>
                <h4 className={styles.alertTitle}>Disease Alert: High Humidity Detected</h4>
                <p className={styles.alertDesc}>
                  Conditions are favorable for <strong>Early Blight</strong> in Tomatoes and Potatoes.
                  Recommended action: Apply preventative spray of Mancozeb 75% WP @ 2.5g/L water today.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className={styles.statsBar}>
        <div className="container">
          <div className={styles.statsGrid}>
            {stats.map((stat, i) => (
              <div key={i} className={styles.statItem}>
                <span className={styles.statIcon}>{stat.icon}</span>
                <span className={styles.statValue}>{stat.value}</span>
                <span className={styles.statLabel}>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modules Section */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
            <h2 className="section-title">Everything a Farmer Needs</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Four powerful modules designed to support every aspect of farming — from planting to selling.
            </p>
          </div>
          <div className={styles.modulesGrid}>
            {modules.map((mod) => (
              <Link key={mod.href} href={mod.href} className={`${styles.moduleCard} ${styles[`moduleCard${mod.color}`]}`}>
                <div className={styles.moduleIcon}>{mod.icon}</div>
                <div className={styles.moduleStats}>{mod.stats}</div>
                <h3 className={styles.moduleTitle}>{mod.title}</h3>
                <p className={styles.moduleDesc}>{mod.description}</p>
                <div className={styles.moduleArrow}>
                  Explore →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={`section ${styles.featuresSection}`}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
            <h2 className="section-title">Why KrishiSaathi?</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Built with modern technology, designed for Indian agriculture.
            </p>
          </div>
          <div className={styles.featuresGrid}>
            {features.map((f, i) => (
              <div key={i} className={styles.featureCard}>
                <div className={styles.featureIcon}>{f.icon}</div>
                <h4 className={styles.featureTitle}>{f.title}</h4>
                <p className={styles.featureDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <div className="container">
          <div className={styles.ctaCard}>
            <h2 className={styles.ctaTitle}>Ready to grow smarter?</h2>
            <p className={styles.ctaDesc}>
              Join thousands of farmers using KrishiSaathi to make better decisions.
            </p>
            <div className={styles.ctaCTA}>
              <Link href="/crops" className="btn btn-primary btn-lg">
                Get Started — It&apos;s Free
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
