'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import crops from '@/data/crops.json';
import styles from './page.module.css';

const seasons = ['All', 'Kharif', 'Rabi', 'Year-round'];

export default function CropsPage() {
  const [search, setSearch] = useState('');
  const [seasonFilter, setSeason] = useState('All');

  const filtered = useMemo(() => {
    return crops.filter(crop => {
      const matchSearch = crop.name_en.toLowerCase().includes(search.toLowerCase()) ||
        crop.name_hi.includes(search) ||
        crop.soil_type.toLowerCase().includes(search.toLowerCase());
      const matchSeason = seasonFilter === 'All' || crop.season.includes(seasonFilter);
      return matchSearch && matchSeason;
    });
  }, [search, seasonFilter]);

  return (
    <div className={styles.page}>
      {/* Header */}
      <section className={styles.header}>
        <div className="container">
          <div className={styles.headerContent}>
            <h1 className={styles.title}>
              <span className={styles.titleIcon}>🌾</span>
              Crop Library
            </h1>
            <p className={styles.subtitle}>
              Comprehensive profiles for {crops.length} major Indian crops — seasonality,
              soil needs, pest management, and fertilizer schedules.
            </p>
          </div>
        </div>
      </section>

      {/* Search & Filter */}
      <section className={styles.controls}>
        <div className="container">
          <div className={styles.controlsInner}>
            <div className={styles.searchBox}>
              <span className={styles.searchIcon}>🔍</span>
              <input
                type="text"
                placeholder="Search crops by name, soil type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={styles.searchInput}
              />
              {search && (
                <button className={styles.clearBtn} onClick={() => setSearch('')}>✕</button>
              )}
            </div>
            <div className={styles.seasonTabs}>
              {seasons.map(s => (
                <button
                  key={s}
                  className={`${styles.seasonTab} ${seasonFilter === s ? styles.seasonTabActive : ''}`}
                  onClick={() => setSeason(s)}
                >
                  {s === 'Kharif' && '☀️ '}
                  {s === 'Rabi' && '❄️ '}
                  {s === 'Year-round' && '🔄 '}
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Crop Grid */}
      <section className="section">
        <div className="container">
          {filtered.length === 0 ? (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}>🌿</span>
              <h3>No crops found</h3>
              <p>Try adjusting your search or filter.</p>
            </div>
          ) : (
            <>
              <p className={styles.resultCount}>{filtered.length} crop{filtered.length !== 1 ? 's' : ''} found</p>
              <div className={styles.cropGrid}>
                {filtered.map((crop, i) => (
                  <Link
                    key={crop.id}
                    href={`/crops/${crop.id}`}
                    className={styles.cropCard}
                    style={{ animationDelay: `${i * 0.05}s` }}
                  >
                    <div className={styles.cropCardHeader}>
                      <span className={styles.cropEmoji}>{crop.emoji}</span>
                      <span className={`badge ${crop.season.includes('Kharif') ? 'badge-amber' : 'badge-green'}`}>
                        {crop.season}
                      </span>
                    </div>
                    <h3 className={styles.cropName}>{crop.name_en}</h3>
                    <p className={styles.cropNameHi}>{crop.name_hi}</p>
                    <div className={styles.cropMeta}>
                      <div className={styles.cropMetaItem}>
                        <span>🕐</span> {crop.duration}
                      </div>
                      <div className={styles.cropMetaItem}>
                        <span>🌡️</span> {crop.temperature}
                      </div>
                      <div className={styles.cropMetaItem}>
                        <span>🌍</span> {crop.soil_type.split(',')[0]}
                      </div>
                      <div className={styles.cropMetaItem}>
                        <span>💧</span> {crop.water_needs.split('—')[0]?.trim()}
                      </div>
                    </div>
                    <div className={styles.cropStates}>
                      {crop.states.slice(0, 3).map(s => (
                        <span key={s} className={styles.stateTag}>{s}</span>
                      ))}
                      {crop.states.length > 3 && (
                        <span className={styles.stateTag}>+{crop.states.length - 3}</span>
                      )}
                    </div>
                    <div className={styles.cropArrow}>View Details →</div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
