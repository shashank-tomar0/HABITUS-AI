'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import styles from './page.module.css';

export default function ScannerPage() {
  const [image, setImage] = useState(null);
  const [previewString, setPreviewString] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image must be less than 5MB');
        return;
      }
      setImage(file);
      setError(null);
      setResult(null);

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewString(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      fileInputRef.current.files = e.dataTransfer.files;
      handleImageUpload({ target: { files: e.dataTransfer.files } });
    }
  };

  const analyzeImage = async () => {
    if (!previewString) return;
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      // Remove data:image/...;base64, prefix
      const base64Image = previewString.split(',')[1];

      const response = await fetch('/api/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image }),
      });

      const data = await response.json();

      if (response.ok) {
        // Simple markdown-like parsing to separate sections if possible
        setResult(data.content);
      } else {
        setError(data.error || 'Failed to analyze the image.');
      }
    } catch (err) {
      console.error(err);
      setError('Network error. Could not connect to the vision API.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className="container" style={{ maxWidth: '800px', padding: 'var(--space-12) 0' }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
          <h1 className="section-title">🔍 AI Crop Scanner</h1>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Upload a photo of a diseased or pest-infected plant. Our Groq Vision AI will instantly analyze it and recommend a treatment plan.
          </p>
        </div>

        <div className={styles.scannerWrapper}>
          {!previewString ? (
            <div
              className={styles.uploadArea}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
            >
              <div className={styles.uploadIcon}>📷</div>
              <h3>Drag & Drop your image here</h3>
              <p>or click to browse from your device</p>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/jpeg, image/png, image/webp"
                style={{ display: 'none' }}
              />
              <button className="btn btn-secondary" style={{ marginTop: 'var(--space-4)' }}>
                Select File (Max 5MB)
              </button>
            </div>
          ) : (
            <div className={styles.previewArea}>
              <div className={styles.previewImageWrapper}>
                <img src={previewString} alt="Crop Preview" className={styles.previewImage} />
                <button
                  className={styles.reselectBtn}
                  onClick={() => {
                    setPreviewString(null);
                    setImage(null);
                    setResult(null);
                  }}
                >
                  ✕
                </button>
              </div>

              {!result && !isAnalyzing && (
                <button className={`btn btn-primary btn-lg ${styles.analyzeBtn}`} onClick={analyzeImage}>
                  ✨ Analyze with Krishi AI
                </button>
              )}
            </div>
          )}

          {error && <div className={styles.errorAlert}>⚠️ {error}</div>}

          {isAnalyzing && (
            <div className={styles.analyzingState}>
              <div className={styles.scannerLine}></div>
              <div className={styles.spinner}></div>
              <p>Analyzing leaf patterns and disease markers...</p>
            </div>
          )}

          {result && (
            <div className={styles.resultCard}>
              <div className={styles.resultHeader}>
                <span className={styles.resultIcon}>✅</span>
                <h3>Analysis Complete</h3>
              </div>
              <div className={styles.resultContent}>
                {/* Rendering simple newlines from the AI response */}
                {result.split('\n').map((line, i) => {
                  if (line.startsWith('**') || line.startsWith('##')) {
                    return <h4 key={i} style={{ marginTop: '16px', marginBottom: '8px', color: 'var(--green-700)' }}>{line.replace(/[\*\#]/g, '').trim()}</h4>;
                  }
                  if (line.startsWith('-')) {
                    return <li key={i} style={{ marginLeft: '16px', marginBottom: '4px' }}>{line.substring(1).trim()}</li>;
                  }
                  if (line.trim() === '') return null;
                  return <p key={i} style={{ marginBottom: '8px' }}>{line}</p>;
                })}
              </div>
              <div className={styles.resultWarning}>
                ⚠️ <strong>Note:</strong> This is an AI prediction. Please consult with a local agricultural expert before applying heavy chemicals.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
