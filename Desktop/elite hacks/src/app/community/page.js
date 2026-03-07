'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useData } from '@/context/DataContext';
import styles from './page.module.css';

const categories = ['All', 'Pest Control', 'Fertilizer', 'Crop Selection', 'Yield Improvement', 'Plant Health', 'Irrigation', 'Market Advice'];

export default function CommunityPage() {
  const { questions, isDataReady, trustLevel } = useData();
  const { profile } = useFarmer();

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [sortBy, setSortBy] = useState('latest');

  const filteredQuestions = useMemo(() => {
    if (!isDataReady) return [];

    let result = [...questions].filter(q => {
      const matchSearch = q.title.toLowerCase().includes(search.toLowerCase()) ||
        q.body.toLowerCase().includes(search.toLowerCase()) ||
        q.crop.toLowerCase().includes(search.toLowerCase());
      const matchCategory = activeCategory === 'All' || q.category === activeCategory;
      return matchSearch && matchCategory;
    });

    if (sortBy === 'votes') result.sort((a, b) => b.votes - a.votes);
    else if (sortBy === 'latest') result.sort((a, b) => new Date(b.date) - new Date(a.date));
    else if (sortBy === 'unanswered') result = result.filter(q => q.answers.length === 0);

    return result;
  }, [search, activeCategory, sortBy, questions, isDataReady]);

  return (
    <div className={styles.page}>
      <section className={styles.header}>
        <div className="container">
          <div className={styles.headerTop}>
            <div>
              <h1 className={styles.title}>💬 Community Q&A</h1>
              <p className={styles.subtitle}>
                Ask questions, share knowledge, get expert answers from agricultural scientists.
              </p>
            </div>
            <Link href="/community/ask" className="btn btn-primary">
              ✍️ Ask Question
            </Link>
          </div>
          <aside className={styles.sidebar}>
            {/* Gamification Profile Card */}
            {profile ? (
              <div className="card" style={{ padding: '24px', marginBottom: '24px', textAlign: 'center' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--green-100)', color: 'var(--green-700)', fontSize: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontWeight: 'bold' }}>
                  {profile.name.charAt(0)}
                </div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{profile.name}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>{profile.state}</p>

                <div style={{ background: 'var(--bg-secondary)', padding: '12px', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Trust Score</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--green-600)' }}>{trustLevel} pts</span>
                  </div>
                  <div style={{ height: '6px', background: 'var(--border-light)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min((trustLevel / 50) * 100, 100)}%`, background: trustLevel >= 50 ? 'var(--amber-500)' : 'var(--green-500)' }}></div>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '8px', textAlign: 'left' }}>
                    {trustLevel >= 50 ? '🏆 You are an Expert Contributor!' : `Earn ${50 - trustLevel} more pts for Expert Badge`}
                  </p>
                </div>
              </div>
            ) : (
              <div className="card" style={{ padding: '24px', marginBottom: '24px', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🌱</div>
                <h3>Join the Community</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '8px', marginBottom: '16px' }}>
                  Sign in to earn Trust Points, help other farmers, and unlock the Expert badge.
                </p>
              </div>
            )}

            <div className="card" style={{ padding: '24px' }}>
              <h3 className={styles.sidebarTitle}>Trending Tags</h3>
              {/* Placeholder for trending tags content */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
                <span className="badge badge-info">Pest Control</span>
                <span className="badge badge-success">Fertilizer</span>
                <span className="badge badge-warning">Crop Selection</span>
                <span className="badge badge-danger">Yield Improvement</span>
                <span className="badge badge-primary">Plant Health</span>
                <span className="badge badge-secondary">Irrigation</span>
              </div>
            </div>
          </aside>
          <div className={styles.stats}>
            <div className={styles.statItem}>
              <span className={styles.statValue}>{isDataReady ? questions.length : 0}</span>
              <span className={styles.statLabel}>Total Questions</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statValue}> {isDataReady ? questions.reduce((acc, q) => acc + q.answers.length, 0) : 0}</span>
              <span className={styles.statLabel}>Total Answers</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statValue}>{isDataReady ? questions.filter(q => q.answers.some(a => a.isExpert)).length : 0}</span>
              <span className={styles.statLabel}>Expert Answers</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.controls}>
        <div className="container">
          <div className={styles.controlsInner}>
            <div className={styles.searchBox}>
              <span className={styles.searchIcon}>🔍</span>
              <input
                type="text"
                placeholder="Search questions by keyword, crop..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            <div className={styles.sortBtns}>
              {['votes', 'latest', 'unanswered'].map(s => (
                <button
                  key={s}
                  className={`${styles.sortBtn} ${sortBy === s ? styles.sortBtnActive : ''}`}
                  onClick={() => setSortBy(s)}
                >
                  {s === 'votes' ? '🔥 Top' : s === 'latest' ? '🕐 Latest' : '❓ Unanswered'}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.categoryTabs}>
            {categories.map(c => (
              <button
                key={c}
                className={`${styles.catTab} ${activeCategory === c ? styles.catTabActive : ''}`}
                onClick={() => setActiveCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className={styles.resultCount}>{filteredQuestions.length} question{filteredQuestions.length !== 1 ? 's' : ''}</p>
          <div className={styles.questionList}>
            {filteredQuestions.map((q, i) => (
              <Link
                key={q.id}
                href={`/community/${q.id}`}
                className={styles.questionCard}
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className={styles.qVotes}>
                  <span className={styles.qVoteCount}>{q.votes}</span>
                  <span className={styles.qVoteLabel}>votes</span>
                </div>
                <div className={styles.qContent}>
                  <div className={styles.qMeta}>
                    <span className={`badge ${q.answers.some(a => a.isExpert) ? 'badge-green' : 'badge-info'}`}>
                      {q.answers.length} {q.answers.length === 1 ? 'answer' : 'answers'}
                    </span>
                    <span className="badge badge-amber">{q.crop}</span>
                    <span className={styles.qCategory}>{q.category}</span>
                  </div>
                  <h3 className={styles.qTitle}>{q.title}</h3>
                  <p className={styles.qBody}>{q.body.slice(0, 150)}...</p>
                  <div className={styles.qFooter}>
                    <span className={styles.qAuthor}>
                      {q.authorRole === 'Expert' ? '🎓' : '👨‍🌾'} {q.author}
                    </span>
                    <span className={styles.qDate}>{q.date}</span>
                    <span className={styles.qViews}>👁 {q.views} views</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
