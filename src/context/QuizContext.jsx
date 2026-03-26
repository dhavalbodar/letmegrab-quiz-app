import { createContext, useContext, useState } from 'react';

const QuizContext = createContext(null);

export function QuizProvider({ children }) {
  const [questions, setQuestions] = useState(() => {
    const saved = localStorage.getItem('quiz_questions');
    return saved ? JSON.parse(saved) : [];
  });

  const addQuestion = (question) => {
    const newQuestions = [...questions, { ...question, id: Date.now() }];
    setQuestions(newQuestions);
    localStorage.setItem('quiz_questions', JSON.stringify(newQuestions));
  };

  const removeQuestion = (id) => {
    const newQuestions = questions.filter(q => q.id !== id);
    setQuestions(newQuestions);
    localStorage.setItem('quiz_questions', JSON.stringify(newQuestions));
  };

  return (
    <QuizContext.Provider value={{ questions, addQuestion, removeQuestion }}>
      {children}
    </QuizContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useQuiz = () => {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
};
