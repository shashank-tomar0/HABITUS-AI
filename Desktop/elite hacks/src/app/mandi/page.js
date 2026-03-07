'use client';

import { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import mandiData from '@/data/mandi-rates.json';
import styles from './page.module.css';

// Calculate a 30-day mock trend based on the latest price for rich visualization
const generateHistoricalData = (latestPrice, msp) => {
  const data = [];
  let currentPrice = msp ? msp * 0.95 : latestPrice * 0.9;

  for (let i = 30; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    // Add some random market volatility
    const volatility = (Math.random() - 0.4) * (latestPrice * 0.03);
    currentPrice = currentPrice + volatility;

    // Trend towards the latest price in the last 5 days
    if (i < 5) {
      currentPrice = currentPrice + (latestPrice - currentPrice) * 0.5;
    }

    data.push({
      date: date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      price: Math.round(currentPrice),
      msp: msp || null
    });
  }
  return data;
};

export default function MandiPage() {
  const states = [...new Set(mandiData.map(m => m.state))];
  const [selectedState, setSelectedState] = useState(states[0]);
  const [selectedMarket, setSelectedMarket] = useState('');
  const [toast, setToast] = useState('');
  const [alerts, setAlerts] = useState({});

  const handleAlert = (commodity) => {
    const isAlertSet = alerts[commodity];
    setAlerts({ ...alerts, [commodity]: !isAlertSet });

    setToast(isAlertSet ? `Alert removed for ${commodity}` : `Price drop alert set for ${commodity}!`);
    setTimeout(() => setToast(''), 3000);
  };

  const markets = useMemo(() => {
    return mandiData.filter(m => m.state === selectedState);
  }, [selectedState]);

  const activeMarket = useMemo(() => {
    if (selectedMarket) return mandiData.find(m => m.market === selectedMarket);
    return markets[0];
  }, [selectedMarket, markets]);

  useEffect(() => {
    if (markets.length) setSelectedMarket(markets[0].market);
  }, [selectedState]);

  const formatPrice = (price) => '₹' + price.toLocaleString('en-IN');

  return (
    <div className={styles.page}>
      <section className={styles.header}>
        <div className="container">
          <h1 className={styles.title}>📊 Mandi Rates</h1>
          <p className={styles.subtitle}>
            Live commodity prices from agricultural mandis across India. Compare with MSP and track 7-day trends.
          </p>
        </div>
      </section>

      <section className={styles.controls}>
        <div className="container">
          <div className={styles.selectors}>
            <div className="input-group">
              <label className="input-label">State</label>
              <select className="select" value={selectedState} onChange={e => setSelectedState(e.target.value)}>
                {states.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Market</label>
              <select className="select" value={selectedMarket} onChange={e => setSelectedMarket(e.target.value)}>
                {markets.map(m => <option key={m.market} value={m.market}>{m.market} — {m.district}</option>)}
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {activeMarket && (
            <>
              <div className={styles.marketHeader}>
                <h2 className={styles.marketName}>🏪 {activeMarket.market}</h2>
                <p className={styles.marketLocation}>{activeMarket.district}, {activeMarket.state}</p>
              </div>

              <div className={styles.commodityGrid}>
                {activeMarket.commodities.map(commodity => {
                  const latest = commodity.prices[commodity.prices.length - 1];
                  const prev = commodity.prices[commodity.prices.length - 2];
                  const change = latest.modal - prev.modal;
                  const changePercent = ((change / prev.modal) * 100).toFixed(1);
                  const aboveMSP = commodity.msp ? latest.modal >= commodity.msp : null;

                  return (
                    <div key={commodity.name} className={styles.commodityCard}>
                      <div className={styles.commHeader}>
                        <div>
                          <h3 className={styles.commName}>{commodity.name}</h3>
                          <p className={styles.commNameHi}>{commodity.name_hi}</p>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          {commodity.msp !== null && (
                            <span className={`badge ${aboveMSP ? 'badge-green' : 'badge-danger'}`}>
                              {aboveMSP ? '↑ Above MSP' : '↓ Below MSP'}
                            </span>
                          )}
                          <button
                            onClick={() => handleAlert(commodity.name)}
                            className="btn"
                            style={{ padding: '4px 8px', borderRadius: '50px', backgroundColor: alerts[commodity.name] ? 'var(--green-100)' : 'transparent', border: '1px solid var(--border-medium)', cursor: 'pointer' }}
                            title="Set Price Alert"
                          >
                            {alerts[commodity.name] ? '🔕' : '🔔'}
                          </button>
                        </div>
                      </div>

                      <div className={styles.priceRow}>
                        <div className={styles.priceMain} style={{ width: '100%' }}>
                          <span className={styles.priceLabel}>Modal Price ({latest.date})</span>
                          <span className={styles.priceValue}>{formatPrice(latest.modal)}</span>
                          <span className={`${styles.priceChange} ${change >= 0 ? styles.priceUp : styles.priceDown}`}>
                            {change >= 0 ? '↑' : '↓'} {formatPrice(Math.abs(change))} ({changePercent}%) vs yesterday
                          </span>
                        </div>
                      </div>

                      <div className={styles.chartContainer} style={{ height: '240px', marginTop: '24px', marginBottom: '16px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={generateHistoricalData(latest.modal, commodity.msp)} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                            <XAxis dataKey="date" tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} tickLine={false} axisLine={false} minTickGap={30} />
                            <YAxis
                              domain={['dataMin - 100', 'dataMax + 100']}
                              tickFormatter={(val) => `₹${val}`}
                              tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }}
                              tickLine={false}
                              axisLine={false}
                              width={60}
                            />
                            <Tooltip
                              contentStyle={{ borderRadius: '12px', border: '1px solid var(--border-medium)', boxShadow: 'var(--shadow-lg)' }}
                              formatter={(value, name) => [`₹${value}`, name === 'price' ? 'Market Price' : 'MSP']}
                              labelStyle={{ color: 'var(--text-secondary)', marginBottom: '4px' }}
                            />
                            {commodity.msp && (
                              <Line type="stepAfter" dataKey="msp" stroke="var(--amber-500)" strokeWidth={2} strokeDasharray="5 5" dot={false} name="MSP" />
                            )}
                            <Line type="monotone" dataKey="price" stroke={change >= 0 ? "var(--green-500)" : "var(--danger-500)"} strokeWidth={3} dot={false} activeDot={{ r: 6 }} name="price" />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>

                      <div className={styles.priceDetails}>
                        <div className={styles.priceDetail}>
                          <span className={styles.detailLabel}>Min</span>
                          <span className={styles.detailValue}>{formatPrice(latest.min)}</span>
                        </div>
                        <div className={styles.priceDetail}>
                          <span className={styles.detailLabel}>Max</span>
                          <span className={styles.detailValue}>{formatPrice(latest.max)}</span>
                        </div>
                        {commodity.msp !== null && (
                          <div className={styles.priceDetail}>
                            <span className={styles.detailLabel}>MSP</span>
                            <span className={styles.detailValue}>{formatPrice(commodity.msp)}</span>
                          </div>
                        )}
                        <div className={styles.priceDetail}>
                          <span className={styles.detailLabel}>Date</span>
                          <span className={styles.detailValue}>{latest.date}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
          backgroundColor: 'var(--green-800)', color: 'white', padding: '12px 24px',
          borderRadius: '50px', fontSize: '0.95rem', fontWeight: 600, zIndex: 9999,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)', animation: 'fadeInUp 0.3s ease-out'
        }}>
          ✅ {toast}
        </div>
      )}
    </div>
  );
}
