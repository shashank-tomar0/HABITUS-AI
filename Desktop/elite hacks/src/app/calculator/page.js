'use client';

import { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import mandiData from '@/data/mandi-rates.json';
import Link from 'next/link';
import { useFarmer } from '@/context/FarmerContext';

export default function CalculatorPage() {
  const { profile } = useFarmer();

  const [crop, setCrop] = useState('');
  const [acres, setAcres] = useState('');
  const [seedCost, setSeedCost] = useState('');
  const [fertCost, setFertCost] = useState('');
  const [laborCost, setLaborCost] = useState('');

  const [result, setResult] = useState(null);

  const calculateROI = (e) => {
    e.preventDefault();

    // Find the latest modal price for the selected crop
    const commodity = mandiData.find(m => m.commodity === crop);
    const marketPricePerQuintal = commodity ? commodity.prices[commodity.prices.length - 1].modal : 2000;

    // Average yield estimations (quintals per acre)
    const yieldMux = {
      'Tomato': 150,
      'Wheat': 15,
      'Rice': 20,
      'Onion': 100,
      'Mustard': 8
    };

    const estimatedYieldQuintals = (yieldMux[crop] || 20) * parseFloat(acres);

    // Costs
    const totalSetupCost = parseFloat(seedCost) + parseFloat(fertCost) + parseFloat(laborCost);

    // Revenue
    const grossRevenue = estimatedYieldQuintals * marketPricePerQuintal;
    const netProfit = grossRevenue - totalSetupCost;

    setResult({
      grossRevenue,
      totalSetupCost,
      netProfit,
      estimatedYieldQuintals,
      marketPricePerQuintal,
      roi: ((netProfit / totalSetupCost) * 100).toFixed(1)
    });
  };

  const COLORS = ['#22c55e', '#ef4444']; // Green for Profit, Red for Cost

  return (
    <div className="container" style={{ padding: '40px 24px', maxWidth: '1000px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '16px' }}>
          Farm Profitability Calculator 📊
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          Input your farm size and costs. We'll use live Mandi market data to project your harvest revenue and net profit.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
        {/* Form Column */}
        <div className="card" style={{ padding: '32px' }}>
          <form onSubmit={calculateROI}>
            <div className="input-group" style={{ marginBottom: '20px' }}>
              <label className="input-label">Select Crop</label>
              <select className="select" required value={crop} onChange={e => setCrop(e.target.value)}>
                <option value="">Choose Crop...</option>
                {mandiData.map(m => (
                  <option key={m.commodity} value={m.commodity}>{m.commodity}</option>
                ))}
              </select>
            </div>

            <div className="input-group" style={{ marginBottom: '20px' }}>
              <label className="input-label">Farm Size (Acres)</label>
              <input className="input" type="number" required placeholder="e.g. 5" value={acres} onChange={e => setAcres(e.target.value)} />
            </div>

            <h3 style={{ fontSize: '1.2rem', marginTop: '32px', marginBottom: '16px' }}>Estimated Costs (₹)</h3>

            <div className="input-group" style={{ marginBottom: '16px' }}>
              <label className="input-label">Seeds & Saplings</label>
              <input className="input" type="number" required placeholder="₹20,000" value={seedCost} onChange={e => setSeedCost(e.target.value)} />
            </div>

            <div className="input-group" style={{ marginBottom: '16px' }}>
              <label className="input-label">Fertilizer & Pesticides</label>
              <input className="input" type="number" required placeholder="₹15,000" value={fertCost} onChange={e => setFertCost(e.target.value)} />
            </div>

            <div className="input-group" style={{ marginBottom: '32px' }}>
              <label className="input-label">Labor & Machinery</label>
              <input className="input" type="number" required placeholder="₹30,000" value={laborCost} onChange={e => setLaborCost(e.target.value)} />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              Calculate Projection
            </button>
          </form>
        </div>

        {/* Results Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {!result ? (
            <div className="card" style={{ padding: '40px', textAlign: 'center', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
              Fill out your farm details to see your projected harvest profitability.
            </div>
          ) : (
            <>
              <div className="card" style={{ padding: '24px', background: result.netProfit > 0 ? 'var(--green-50)' : '#fef2f2', borderColor: result.netProfit > 0 ? 'var(--green-300)' : '#fecaca' }}>
                <h3 style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Projected Net Profit</h3>
                <div style={{ fontSize: '3rem', fontWeight: 900, color: result.netProfit > 0 ? 'var(--green-700)' : '#dc2626' }}>
                  ₹{result.netProfit.toLocaleString('en-IN')}
                </div>
                <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                  <span className="badge badge-green">ROI: {result.roi}%</span>
                  <span className="badge badge-gray">Based on ₹{result.marketPricePerQuintal}/qtl Market Price</span>
                </div>
              </div>

              <div className="card" style={{ padding: '24px', flex: 1 }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Revenue Breakdown</h3>

                <div style={{ height: '250px', width: '100%' }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Net Profit', value: result.netProfit > 0 ? result.netProfit : 0 },
                          { name: 'Total Costs', value: result.totalSetupCost }
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell fill={COLORS[0]} />
                        <Cell fill={COLORS[1]} />
                      </Pie>
                      <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '24px', borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>Est. Harvest Yield</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{result.estimatedYieldQuintals} Quintals</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>Gross Revenue</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>₹{result.grossRevenue.toLocaleString('en-IN')}</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
