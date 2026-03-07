'use client';

import { useState } from 'react';
import { useFarmer } from '@/context/FarmerContext';
import { useData } from '@/context/DataContext';
import styles from './page.module.css';

const crops = ['Rice', 'Wheat', 'Sugarcane', 'Cotton', 'Tomato', 'Potato', 'Onion', 'Maize', 'Mustard', 'Soybean', 'Other'];

export default function TransportPage() {
  const { profile } = useFarmer();
  const { shipments, addShipment, assignProvider, providers, isDataReady } = useData();

  const [step, setStep] = useState(1); // 1: form, 2: searching, 3: quotes, 4: booked
  const [formData, setFormData] = useState({
    crop: '', weight: '', pickup: '', dropoff: '', date: '', notes: ''
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const submitPickupRequest = (e) => {
    e.preventDefault();
    if (!profile) {
      alert("Please sign in as a Farmer first to request transport.");
      return;
    }

    const newShipment = {
      id: Date.now(),
      farmerName: profile.name,
      ...formData,
      status: 'Searching',
      dateRequested: new Date().toISOString()
    };

    addShipment(newShipment);

    // Simulate finding drivers locally
    setStep(2);
    setTimeout(() => {
      setStep(3);
    }, 2500);
  };

  const handleBook = (shipmentId, providerId, price) => {
    assignProvider(shipmentId, providerId, price);
    setStep(4);
  };

  // Only show the active searching shipment for the mock
  const currentShipment = isDataReady ? shipments.find(s => s.status === 'Searching' || s.status === 'Quotes Available') : null;

  const renderStars = (rating) => {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
  };

  return (
    <div className={styles.page}>
      <section className={styles.header}>
        <div className="container">
          <h1 className={styles.title}>🚛 Transport Support</h1>
          <p className={styles.subtitle}>
            Connect with verified logistics providers, request pickups, and get competitive quotes for your produce.
          </p>
        </div>
      </section>

      {/* Progress Steps */}
      <section className={styles.progress}>
        <div className="container">
          <div className={styles.steps}>
            {['Request Pickup', 'Finding Providers', 'Compare Quotes', 'Booking Confirmed'].map((label, i) => (
              <div
                key={label}
                className={`${styles.step} ${step >= (i + 1) ? styles.stepActive : ''} `}
              >
                <div className={styles.stepDot}>{i + 1}</div>
                <span className={styles.stepLabel}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {/* Step 1: Form */}
          {step === 1 && (
            <div className={styles.formSection}>
              <div className={styles.formCard}>
                <h2 className={styles.formTitle}>📋 Request a Pickup</h2>
                <p className={styles.formDesc}>Fill in the details and we&apos;ll find the best transport providers for you.</p>

                <form onSubmit={submitPickupRequest}>
                  <div className={styles.formGrid}>
                    <div className="input-group">
                      <label className="input-label">Crop Type *</label>
                      <select className="select" name="crop" required value={formData.crop} onChange={handleInputChange}>
                        <option value="">Select crop</option>
                        {crops.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>

                    <div className="input-group">
                      <label className="input-label">Quantity (Quintals) *</label>
                      <input className="input" type="number" name="weight" placeholder="e.g. 50" required value={formData.weight} onChange={handleInputChange} />
                    </div>

                    <div className="input-group">
                      <label className="input-label">Pickup Location *</label>
                      <input className="input" name="pickup" placeholder="Village/Town, District, State" required value={formData.pickup} onChange={handleInputChange} />
                    </div>

                    <div className="input-group">
                      <label className="input-label">Drop-off Location *</label>
                      <input className="input" name="dropoff" placeholder="Mandi/Warehouse, District, State" required value={formData.dropoff} onChange={handleInputChange} />
                    </div>

                    <div className="input-group">
                      <label className="input-label">Preferred Date *</label>
                      <input className="input" type="date" name="date" required value={formData.date} onChange={handleInputChange} />
                    </div>

                    <div className="input-group">
                      <label className="input-label">Special Notes</label>
                      <textarea className="textarea" name="notes" placeholder="e.g. Need refrigerated vehicle, early morning pickup..." rows={3} value={formData.notes} onChange={handleInputChange}></textarea>
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '24px' }}>
                    🚛 Find Transport Providers
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Step 2: Finding */}
          {step === 2 && (
            <div className={styles.loadingState}>
              <div className={styles.spinner}></div>
              <h2>Finding providers near you...</h2>
              <p>Matching your request with available transport providers</p>
            </div>
          )}

          {/* Step 3: Quotes */}
          {step === 3 && currentShipment && (
            <div>
              <div className={styles.quotesHeader}>
                <h2>📩 Quotes Received</h2>
                <p>{providers.length} providers are available for your shipment</p>
              </div>
              <div className={styles.quotesGrid}>
                {providers.map((p, i) => {
                  const estimatedDist = 50 + Math.floor(Math.random() * 200);
                  const estimatedCost = estimatedDist * p.pricePerKm;
                  return (
                    <div key={p.id} className={styles.quoteCard} style={{ animationDelay: `${i * 0.1} s` }}>
                      <div className={styles.quoteHeader}>
                        <div>
                          <h3 className={styles.quoteName}>{p.name}</h3>
                          <div className={styles.providerRating}>
                            <span className={styles.stars}>{renderStars(p.rating)}</span>
                            <span>{p.rating} · {p.trips} trips</span>
                          </div>
                        </div>
                        {i === 0 && <span className="badge badge-green">Best Value</span>}
                        {i === 1 && <span className="badge badge-amber">Recommended</span>}
                      </div>
                      <div className={styles.quoteDetails}>
                        <div className={styles.quoteDetail}>
                          <span className={styles.quoteLabel}>Vehicle</span>
                          <span className={styles.quoteValue}>{p.vehicles[0]}</span>
                        </div>
                        <div className={styles.quoteDetail}>
                          <span className={styles.quoteLabel}>Est. Distance</span>
                          <span className={styles.quoteValue}>{estimatedDist} km</span>
                        </div>
                        <div className={styles.quoteDetail}>
                          <span className={styles.quoteLabel}>Est. Cost</span>
                          <span className={styles.quoteValue} style={{ fontSize: '1.2rem', color: 'var(--green-600)' }}>
                            ₹{estimatedCost.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className={styles.quoteDetail}>
                          <span className={styles.quoteLabel}>Rate</span>
                          <span className={styles.quoteValue}>₹{p.pricePerKm}/km</span>
                        </div>
                      </div>
                      <button
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '16px' }}
                        onClick={() => handleBook(currentShipment.id, p.id, estimatedCost)}
                      >
                        ✅ Accept Quote
                      </button>
                    </div>
                  );
                })}
              </div>
              <div style={{ textAlign: 'center', marginTop: '32px' }}>
                <button className="btn btn-secondary" onClick={() => setStep(1)}>
                  ← New Request
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Booking Confirmed */}
          {step === 4 && (
            <div className={styles.successState}>
              <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🎉</div>
              <h2 style={{ fontSize: '1.8rem', marginBottom: '12px' }}>Booking Confirmed!</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
                Your driver has accepted the trip. You will receive an SMS with the driver's phone number and live tracking link shortly.
              </p>
              <button className="btn btn-secondary" onClick={() => {
                setStep(1);
                setFormData({ crop: '', weight: '', pickup: '', dropoff: '', date: '', notes: '' });
              }}>
                Book Another Truck
              </button>
            </div>
          )}
        </div>

        {/* Active Shipments Dashboard (Live Global State) */}
        {isDataReady && shipments.length > 0 && (
          <div style={{ marginTop: 'var(--space-12)' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>📋 Your Active Shipments</h2>
            <div style={{ display: 'grid', gap: '16px' }}>
              {shipments.map((ship) => (
                <div key={ship.id} style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ margin: 0 }}>{ship.crop} ({ship.weight}q)</h3>
                    <span className={`badge ${ship.status === 'Accepted' ? 'badge-green' : 'badge-amber'} `}>
                      {ship.status === 'Accepted' ? '🚚 Driver En Route' : '⏳ Pending Quotes'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '24px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    <div><strong>From:</strong> {ship.pickup}</div>
                    <div><strong>To:</strong> {ship.dropoff}</div>
                    <div><strong>Date:</strong> {ship.date}</div>
                  </div>

                  {ship.status === 'Accepted' && (
                    <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px dashed var(--border-light)', display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <strong>Assigned To:</strong> {providers.find(p => p.id === ship.assignedProvider)?.name}
                      </div>
                      <div style={{ color: 'var(--green-600)', fontWeight: 'bold' }}>
                        Final Price: ₹{ship.finalPrice.toLocaleString('en-IN')}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
