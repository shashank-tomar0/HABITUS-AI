'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useFarmer } from '@/context/FarmerContext';
import { useData } from '@/context/DataContext';

const categories = ['Pest Control', 'Fertilizer', 'Crop Selection', 'Yield Improvement', 'Plant Health', 'Irrigation', 'Market Advice', 'Other'];
const cropOptions = ['Rice', 'Wheat', 'Sugarcane', 'Cotton', 'Tomato', 'Potato', 'Mustard', 'Maize', 'Onion', 'Soybean', 'Other'];

export default function AskQuestionPage() {
  const router = useRouter();
  const { profile } = useFarmer();
  const { addQuestion } = useData();

  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [category, setCategory] = useState('Crop Selection');
  const [relatedCrop, setRelatedCrop] = useState('');
  const [location, setLocation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert('Your browser does not support Voice Dictation. Please use Chrome.');
      return;
    }

    const recognition = new window.webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    // Default to Indian English, can be swapped based on language toggle if needed
    recognition.lang = 'en-IN';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      // Append the spoken text to whatever is already in the details box
      setDetail(prev => prev + (prev ? ' ' : '') + transcript);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const newQuestion = {
      id: Date.now(),
      title,
      detail,
      category,
      relatedCrop,
      author: profile?.name || "Anonymous Farmer",
      authorRole: profile?.role || "Member",
      location: location || profile?.state || "Unknown",
      date: new Date().toISOString().split('T')[0],
      upvotes: 0,
      views: 1,
      answers: []
    };

    addQuestion(newQuestion);

    setTimeout(() => {
      router.push(`/ community / ${newQuestion.id} `);
    }, 500);
  };

  return (
    <div className="container" style={{ maxWidth: '700px', padding: '40px 24px 80px' }}>
      <Link href="/community" style={{ display: 'inline-flex', padding: '16px 0', color: 'var(--text-tertiary)', fontSize: '0.9rem', fontWeight: 500 }}>
        ← Back to Community
      </Link>

      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px' }}>✍️ Ask a Question</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
        Share your farming question and get answers from experts and fellow farmers.
      </p>

      <form onSubmit={handleSubmit} className="card" style={{ padding: '32px' }}>
        <div className="input-group" style={{ marginBottom: '20px' }}>
          <label className="input-label">Question Title *</label>
          <input
            className="input"
            placeholder="e.g. How to control aphids in mustard?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="input-group" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label className="input-label" style={{ margin: 0 }}>Details *</label>
            <button
              type="button"
              onClick={startListening}
              className={`btn ${isListening ? 'btn-danger' : 'btn-secondary'}`}
              style={{ padding: '4px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              {isListening ? '🔴 Recording...' : '🎙️ Dictate Details'}
            </button>
          </div>
          <textarea
            className="textarea"
            placeholder="Describe your problem in detail — include crop variety, location, symptoms, what you've tried..."
            rows={6}
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            required
            style={{ borderColor: isListening ? 'var(--danger-500)' : 'var(--border-medium)' }}
          ></textarea>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <div className="input-group">
            <label className="input-label">Category</label>
            <select
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Related Crop</label>
            <select
              className="select"
              value={relatedCrop}
              onChange={(e) => setRelatedCrop(e.target.value)}
            >
              <option value="">Select crop</option>
              {cropOptions.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="input-group" style={{ marginBottom: '24px' }}>
          <label className="input-label">Your Location (optional)</label>
          <input
            className="input"
            placeholder="e.g. Nashik, Maharashtra"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={isSubmitting}>
          {isSubmitting ? 'Posting...' : '✍️ Post Question'}
        </button>
      </form>
    </div>
  );
}
