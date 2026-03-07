'use client';

import { useState, useRef, useEffect } from 'react';
import styles from './Chatbot.module.css';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hello! I am Krishi AI 🤖. Ask me any farming question in English or Hindi.' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input;
    const currentMessages = [...messages, { role: 'user', content: userText }];

    // Only map role and content for API compatibility
    const apiMessages = currentMessages.map(m => ({
      role: m.role,
      content: m.text || m.content
    }));

    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessages(prev => [...prev, { role: 'assistant', text: data.content }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', text: `Error: ${data.error || 'Please add your GROQ_API_KEY to .env.local'}` }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', text: 'Network error. Could not connect to the API.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <button
        className={`${styles.fab} ${isOpen ? styles.fabHidden : ''}`}
        onClick={() => setIsOpen(true)}
        aria-label="Open Krishi AI Chat"
      >
        <span className={styles.fabIcon}>🤖</span>
      </button>

      <div className={`${styles.chatWindow} ${isOpen ? styles.chatOpen : ''}`}>
        <div className={styles.header}>
          <div className={styles.headerInfo}>
            <span className={styles.headerIcon}>🤖</span>
            <div>
              <h3 className={styles.headerTitle}>Krishi AI</h3>
              <p className={styles.headerStatus}>Online • Ask anything</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={() => setIsOpen(false)}>×</button>
        </div>

        <div className={styles.messagesArea}>
          {messages.map((msg, i) => (
            <div key={i} className={`${styles.message} ${msg.role === 'user' ? styles.userMsg : styles.botMsg}`}>
              {msg.text}
            </div>
          ))}
          {isTyping && (
            <div className={`${styles.message} ${styles.botMsg}`}>
              <div className={styles.typingIndicator}>
                <span></span><span></span><span></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className={styles.inputArea} onSubmit={handleSubmit}>
          <input
            type="text"
            className={styles.input}
            placeholder="Type your question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className={styles.sendBtn} disabled={!input.trim()}>
            Send ↗
          </button>
        </form>
      </div>
    </>
  );
}
