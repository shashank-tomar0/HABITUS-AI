'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useFarmer } from '@/context/FarmerContext';
import { useData } from '@/context/DataContext';
import styles from './page.module.css';

export default function QuestionDetail({ params }) {
  const qId = parseInt(params.id);
  const { profile } = useFarmer();
  const { questions, addAnswer, voteQuestion, isDataReady } = useData();

  const [question, setQuestion] = useState(null);
  const [newAnswer, setNewAnswer] = useState('');
  const [hasVoted, setHasVoted] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedContent, setTranslatedContent] = useState(null); // { title: '', detail: '', answers: [] }

  useEffect(() => {
    if (isDataReady) {
      setQuestion(questions.find(q => q.id === qId));
    }
  }, [questions, isDataReady, qId]);

  if (!isDataReady || !question) {
    return (
      <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>
        <h2>Question not found</h2>
        <Link href="/community" className="btn btn-primary" style={{ marginTop: '20px' }}>← Back to Community</Link>
      </div>
    );
  }

  const handleVote = () => {
    voteQuestion(question.id, hasVoted ? -1 : 1);
    setHasVoted(!hasVoted);
  };

  const handleTranslate = async (targetLang) => {
    setIsTranslating(true);
    try {
      // Create a massive string block to save on API calls (Hackathon trick)
      const payload = `TITLE: ${question.title}\nDETAIL: ${question.detail}\n` +
        question.answers.map((a, i) => `A${i}: ${a.content}`).join('\n');

      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: payload, targetLanguage: targetLang })
      });

      const data = await res.json();
      if (data.translatedText) {
        // Simple regex to pull it back apart
        const tTitle = data.translatedText.match(/TITLE:\s*(.*)/)?.[1] || question.title;
        const tDetail = data.translatedText.match(/DETAIL:\s*(.*)/)?.[1] || question.detail;

        let tAnswers = question.answers.map(a => a.content);
        for (let i = 0; i < question.answers.length; i++) {
          const match = data.translatedText.match(new RegExp(`A${i}:\\s*(.*)`));
          if (match) tAnswers[i] = match[1];
        }

        setTranslatedContent({ title: tTitle, detail: tDetail, answers: tAnswers });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSubmitAnswer = (e) => {
    e.preventDefault();
    if (!newAnswer.trim()) return;

    const newAnsObj = {
      id: Date.now(),
      author: profile?.name || "Farmer",
      authorRole: profile?.role || "Member",
      date: new Date().toISOString().split('T')[0],
      content: newAnswer,
      upvotes: 0,
      isExpert: profile?.role === "Expert" || false
    };

    addAnswer(question.id, newAnsObj);
    setNewAnswer('');
  };

  return (
    <div className={styles.page}>
      <div className="container">
        <Link href="/community" className={styles.backLink}>← Back to Community</Link>

        {/* Question */}
        <div className={styles.questionCard}>
          <div className={styles.qHeader}>
            <div className={styles.qMeta}>
              <span className="badge badge-amber">{question.crop}</span>
              <span className="badge badge-info">{question.category}</span>
              <span className={styles.qDate}>{question.date}</span>
              <span className={styles.qViews}>👁 {question.views} views</span>
            </div>
            <div className={styles.qMain}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h1 className={styles.qTitle}>
                  {translatedContent ? translatedContent.title : question.title}
                </h1>

                {/* Translator Buttons */}
                <div style={{ display: 'flex', gap: '8px', zIndex: 10 }}>
                  <button
                    onClick={() => setTranslatedContent(null)}
                    className="btn btn-secondary"
                    style={{ padding: '4px 8px', fontSize: '0.8rem', opacity: !translatedContent ? 1 : 0.6 }}
                  >EN</button>
                  <button
                    onClick={() => handleTranslate('Hindi')}
                    disabled={isTranslating}
                    className="btn btn-primary"
                    style={{ padding: '4px 8px', fontSize: '0.8rem', background: 'var(--amber-500)', opacity: translatedContent ? 1 : 0.6 }}
                  >{isTranslating ? '...' : 'A/अ'}</button>
                </div>
              </div>

              <div className={styles.qMetaLine}>
                <span className={styles.qAuthor}>{question.author}</span>
                <span className="badge badge-gray">{question.authorRole}</span>
                <span className={styles.qDate}>&bull; {question.date}</span>
                {question.location && <span className={styles.qDate}>&bull; {question.location}</span>}
              </div>

              <div className={styles.qDetail}>
                {translatedContent ? translatedContent.detail : question.detail}
              </div>
            </div>
          </div>
          <div className={styles.qFooter}>
            <div className={styles.qAuthorInfo}>
              <span className={styles.qAuthorIcon}>👨‍🌾</span>
              <div>
                <div className={styles.qAuthorName}>{question.author}</div>
                <div className={styles.qAuthorRole}>{question.authorRole}</div>
              </div>
            </div>
            <div className={styles.qVotes}>
              <button className={`${styles.voteBtn} ${hasVoted ? styles.voteBtnActive : ''}`} onClick={handleVote}>▲</button>
              <span className={styles.voteCount}>{question.upvotes}</span>
              <button className={`${styles.voteBtn} ${!hasVoted ? styles.voteBtnActive : ''}`} onClick={handleVote}>▼</button>
            </div>
          </div>
        </div>

        {/* Answers */}
        <div className={styles.answersSection}>
          <h2 className={styles.answersTitle}>
            {question.answers.length} {question.answers.length === 1 ? 'Answer' : 'Answers'}
          </h2>

          {question.answers.map((ans, index) => (
            <div key={ans.id} className={`${styles.answerCard} ${ans.isExpert ? styles.expertAnswer : ''}`}>
              {ans.isExpert && (
                <div className={styles.expertBadge}>
                  🎓 Expert Answer
                </div>
              )}
              <div className={styles.ansMain}>
                <div className={styles.ansHeader}>
                  <span className={styles.ansAuthor}>{ans.author}</span>
                  {ans.isExpert ? (
                    <span className="badge badge-green">Expert</span>
                  ) : (
                    <span className="badge badge-gray">{ans.authorRole}</span>
                  )}
                  <span className={styles.ansDate}>&bull; {ans.date}</span>
                </div>
                <div className={styles.ansContent}>
                  {translatedContent ? translatedContent.answers[index] : ans.content}
                </div>
              </div>
              <div className={styles.answerFooter}>
                <div className={styles.qAuthorInfo}>
                  <span className={styles.qAuthorIcon}>{ans.isExpert ? '🎓' : '👨‍🌾'}</span>
                  <div>
                    <div className={styles.qAuthorName}>{ans.author}</div>
                    <div className={styles.qAuthorRole}>{ans.authorRole} · {ans.date}</div>
                  </div>
                </div>
                <div className={styles.qVotes}>
                  <button
                    className={`${styles.voteBtn} ${ans.hasVoted ? styles.voteBtnActive : ''}`}
                    onClick={() => { /* handle answer vote */ }}
                  >
                    ▲
                  </button>
                  <span className={styles.voteCount}>
                    {ans.upvotes}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Answer Form */}
        <div className={styles.answerForm}>
          <h3 className={styles.answerFormTitle}>Your Answer</h3>
          <textarea
            className="textarea"
            placeholder="Share your knowledge or experience..."
            rows={6}
            value={newAnswer}
            onChange={(e) => setNewAnswer(e.target.value)}
          ></textarea>
          <button
            className="btn btn-primary"
            style={{ marginTop: 'var(--space-4)' }}
            onClick={handleSubmitAnswer}
          >
            ✍️ Post Answer
          </button>
        </div>
      </div>
    </div>
  );
}
