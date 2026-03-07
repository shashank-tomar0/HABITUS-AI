'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import crops from '@/data/crops.json';
import styles from './page.module.css';

export default function CropDetail() {
  const { slug } = useParams();
  const crop = crops.find(c => c.id === slug);
  const [activeTab, setActiveTab] = useState('overview');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToSpeak = `${crop.name_en}. ${crop.description_en}. Best practices include: ${crop.best_practices.join('. ')}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'en-IN';
    utterance.rate = 0.9;

    utterance.onend = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (!crop) {
    return (
      <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>
        <h2>Crop not found</h2>
        <Link href="/crops" className="btn btn-primary" style={{ marginTop: '20px' }}>
          ← Back to Crop Library
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📋' },
    { id: 'soil', label: 'Soil & Irrigation', icon: '💧' },
    { id: 'pests', label: 'Pest Management', icon: '🐛' },
    { id: 'fertilizer', label: 'Fertilizer Schedule', icon: '🧪' },
  ];

  return (
    <div className={styles.page}>
      {/* Back Nav */}
      <div className="container">
        <Link href="/crops" className={styles.backLink}>← Back to Crop Library</Link>
      </div>

      {/* Hero */}
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroInner}>
            <div className={styles.heroIcon}>{crop.emoji}</div>
            <div className={styles.heroInfo}>
              <div className={styles.heroMeta}>
                <span className={`badge ${crop.season.includes('Kharif') ? 'badge-amber' : 'badge-green'}`}>
                  {crop.season}
                </span>
                <span className="badge badge-info">{crop.duration}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '4px' }}>
                <h1 className={styles.heroTitle} style={{ margin: 0 }}>{crop.name_en}</h1>
                <button
                  onClick={handleSpeak}
                  className={`btn ${isSpeaking ? 'btn-secondary' : 'btn-primary'}`}
                  style={{ borderRadius: '50px', padding: '6px 12px', fontSize: '0.85rem' }}
                >
                  {isSpeaking ? '⏹ Stop' : '🔊 Listen'}
                </button>
              </div>
              <p className={styles.heroTitleHi}>{crop.name_hi}</p>
              <p className={styles.heroDesc}>{crop.description_en}</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className={styles.quickStats}>
            <div className={styles.quickStat}>
              <span className={styles.quickStatIcon}>🌡️</span>
              <div>
                <div className={styles.quickStatLabel}>Temperature</div>
                <div className={styles.quickStatValue}>{crop.temperature}</div>
              </div>
            </div>
            <div className={styles.quickStat}>
              <span className={styles.quickStatIcon}>🌍</span>
              <div>
                <div className={styles.quickStatLabel}>Altitude</div>
                <div className={styles.quickStatValue}>{crop.altitude}</div>
              </div>
            </div>
            <div className={styles.quickStat}>
              <span className={styles.quickStatIcon}>📦</span>
              <div>
                <div className={styles.quickStatLabel}>Yield/Hectare</div>
                <div className={styles.quickStatValue}>{crop.yield_per_hectare}</div>
              </div>
            </div>
            <div className={styles.quickStat}>
              <span className={styles.quickStatIcon}>💧</span>
              <div>
                <div className={styles.quickStatLabel}>Water Needs</div>
                <div className={styles.quickStatValue}>{crop.water_needs.split('—')[0]?.trim()}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className={styles.tabSection}>
        <div className="container">
          <div className={styles.tabBar}>
            {tabs.map(t => (
              <button
                key={t.id}
                className={`${styles.tab} ${activeTab === t.id ? styles.tabActive : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                <span>{t.icon}</span> {t.label}
              </button>
            ))}
          </div>

          <div className={styles.tabContent}>
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className={styles.tabPanel}>
                <div className={styles.panelGrid}>
                  <div className={styles.panelCard}>
                    <h3 className={styles.panelCardTitle}>📍 Major Growing States</h3>
                    <div className={styles.statesList}>
                      {crop.states.map((s, i) => (
                        <span key={s} className={styles.stateChip}>
                          {i + 1}. {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className={styles.panelCard}>
                    <h3 className={styles.panelCardTitle}>✅ Best Practices</h3>
                    <ul className={styles.practiceList}>
                      {crop.best_practices.map((bp, i) => (
                        <li key={i} className={styles.practiceItem}>
                          <span className={styles.practiceCheck}>✓</span>
                          {bp}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Soil & Irrigation Tab */}
            {activeTab === 'soil' && (
              <div className={styles.tabPanel}>
                <div className={styles.panelGrid}>
                  <div className={styles.panelCard}>
                    <h3 className={styles.panelCardTitle}>🌍 Soil Requirements</h3>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>Soil Type</span>
                      <span className={styles.infoValue}>{crop.soil_type}</span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>मिट्टी का प्रकार</span>
                      <span className={styles.infoValue} style={{ fontFamily: 'var(--font-hindi)' }}>{crop.soil_type_hi}</span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>Temperature Range</span>
                      <span className={styles.infoValue}>{crop.temperature}</span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>Altitude</span>
                      <span className={styles.infoValue}>{crop.altitude}</span>
                    </div>
                  </div>

                  <div className={styles.panelCard}>
                    <h3 className={styles.panelCardTitle}>💧 Irrigation Needs</h3>
                    <div className={styles.irrigationBox}>
                      <div className={styles.irrigationLevel}>
                        <span className={styles.irrigationIcon}>💧</span>
                        <span className={styles.irrigationText}>{crop.water_needs}</span>
                      </div>
                      <div className={styles.irrigationHi} style={{ fontFamily: 'var(--font-hindi)' }}>
                        {crop.water_needs_hi}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Pest Management Tab */}
            {activeTab === 'pests' && (
              <div className={styles.tabPanel}>
                <div className={styles.pestGrid}>
                  {crop.pests.map((pest, i) => (
                    <div key={i} className={styles.pestCard}>
                      <div className={styles.pestHeader}>
                        <div>
                          <h4 className={styles.pestName}>{pest.name}</h4>
                          <p className={styles.pestNameHi}>{pest.name_hi}</p>
                        </div>
                        <span className={`badge ${pest.severity === 'High' ? 'badge-danger' : pest.severity === 'Medium' ? 'badge-amber' : 'badge-green'}`}>
                          {pest.severity}
                        </span>
                      </div>
                      <div className={styles.pestTreatment}>
                        <span className={styles.pestTreatmentLabel}>💊 Treatment:</span>
                        {pest.treatment}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fertilizer Schedule Tab */}
            {activeTab === 'fertilizer' && (
              <div className={styles.tabPanel}>
                <div className={styles.fertTimeline}>
                  {crop.fertilizer_schedule.map((fert, i) => (
                    <div key={i} className={styles.fertItem}>
                      <div className={styles.fertDot}>
                        <div className={styles.fertDotInner}>{i + 1}</div>
                        {i < crop.fertilizer_schedule.length - 1 && <div className={styles.fertLine}></div>}
                      </div>
                      <div className={styles.fertContent}>
                        <h4 className={styles.fertStage}>{fert.stage}</h4>
                        <p className={styles.fertStageHi}>{fert.stage_hi}</p>
                        <div className={styles.fertDetails}>
                          <div className={styles.fertDetail}>
                            <span className={styles.fertDetailLabel}>NPK Dosage</span>
                            <span className={styles.fertDetailValue}>{fert.npk}</span>
                          </div>
                          <div className={styles.fertDetail}>
                            <span className={styles.fertDetailLabel}>Timing</span>
                            <span className={styles.fertDetailValue}>{fert.timing}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
