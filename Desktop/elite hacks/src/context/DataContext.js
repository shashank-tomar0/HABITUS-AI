'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import initialQuestions from '@/data/questions.json';
import initialProviders from '@/data/providers.json';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [questions, setQuestions] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [providers, setProviders] = useState([]);
  const [trustLevel, setTrustLevel] = useState(0); // Gamification Score
  const [isDataReady, setIsDataReady] = useState(false);

  // Load from local storage or initialize with JSON
  useEffect(() => {
    const savedTrust = localStorage.getItem('krishi_trust');
    if (savedTrust) {
      setTrustLevel(parseInt(savedTrust));
    }
    const savedQuestions = localStorage.getItem('krishi_questions');
    if (savedQuestions) {
      setQuestions(JSON.parse(savedQuestions));
    } else {
      setQuestions(initialQuestions);
      localStorage.setItem('krishi_questions', JSON.stringify(initialQuestions));
    }

    const savedShipments = localStorage.getItem('krishi_shipments');
    if (savedShipments) {
      setShipments(JSON.parse(savedShipments));
    }

    setProviders(initialProviders);
    setIsDataReady(true);
  }, []);

  // Community Actions (Gamified)
  const addQuestion = (newQuestion) => {
    const updated = [newQuestion, ...questions];
    setQuestions(updated);
    localStorage.setItem('krishi_questions', JSON.stringify(updated));

    // Gamification step: +5 points for asking
    const newTrust = trustLevel + 5;
    setTrustLevel(newTrust);
    localStorage.setItem('krishi_trust', newTrust.toString());
  };

  const addAnswer = (questionId, newAnswer) => {
    // If trust is > 50, auto flag their answer as expert
    if (trustLevel >= 50 && !newAnswer.isExpert) {
      newAnswer.isExpert = true;
      newAnswer.authorRole = 'Community Expert';
    }

    const updated = questions.map(q => {
      if (q.id === questionId) {
        return { ...q, answers: [...q.answers, newAnswer] };
      }
      return q;
    });
    setQuestions(updated);
    localStorage.setItem('krishi_questions', JSON.stringify(updated));

    // Gamification step: +15 points for helping others
    const newTrust = trustLevel + 15;
    setTrustLevel(newTrust);
    localStorage.setItem('krishi_trust', newTrust.toString());
  };

  const voteQuestion = (questionId, amount) => {
    const updated = questions.map(q => {
      if (q.id === questionId) {
        return { ...q, upvotes: q.upvotes + amount };
      }
      return q;
    });
    setQuestions(updated);
    localStorage.setItem('krishi_questions', JSON.stringify(updated));
  };

  // Transport Actions
  const addShipment = (shipment) => {
    const updated = [shipment, ...shipments];
    setShipments(updated);
    localStorage.setItem('krishi_shipments', JSON.stringify(updated));
  };

  const assignProvider = (shipmentId, providerId, quotePrice) => {
    const updated = shipments.map(s => {
      if (s.id === shipmentId) {
        return { ...s, status: 'Accepted', assignedProvider: providerId, finalPrice: quotePrice };
      }
      return s;
    });
    setShipments(updated);
    localStorage.setItem('krishi_shipments', JSON.stringify(updated));
  };

  return (
    <DataContext.Provider value={{
      questions, addQuestion, addAnswer, voteQuestion,
      shipments, addShipment, assignProvider, providers,
      trustLevel,
      isDataReady
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}
