import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuiz } from '../../context/QuizContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../../components/ui/Card';
import { Clock, AlertCircle } from 'lucide-react';

const TIMER_MINUTES = 5;

export default function QuizPage() {
  const { questions } = useQuiz();
  const { user } = useAuth();
  const navigate = useNavigate();

  const readUsers = useCallback(() => {
    try {
      return JSON.parse(localStorage.getItem('users') || '[]');
    } catch {
      return [];
    }
  }, []);

  const writeUsers = useCallback((users) => {
    localStorage.setItem('users', JSON.stringify(users));
  }, []);

  const getUserRecord = useCallback(() => {
    if (!user?.id) return null;
    const users = readUsers();
    return users.find((u) => u.id === user.id) || null;
  }, [readUsers, user]);

  const readLegacyQuizStateValue = useCallback((key, fallback) => {
    if (!user?.id) return fallback;
    try {
      const saved = localStorage.getItem(`quizState_${user.id}_${key}`);
      return saved !== null ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  }, [user]);

  const getInitialState = useCallback((key, fallback) => {
    const record = getUserRecord();
    const fromUser = record?.quizState?.[key];
    if (fromUser !== undefined) return fromUser;
    return readLegacyQuizStateValue(key, fallback);
  }, [getUserRecord, readLegacyQuizStateValue]);

  const [hasStarted, setHasStarted] = useState(() => getInitialState('hasStarted', false));
  const [currentIdx, setCurrentIdx] = useState(() => getInitialState('currentIdx', 0));
  const [answers, setAnswers] = useState(() => getInitialState('answers', {}));
  const [timeLeft, setTimeLeft] = useState(() => getInitialState('timeLeft', TIMER_MINUTES * 60));

  const persistQuizStateToUser = useCallback((nextState) => {
    if (!user?.id) return;
    if (user?.role !== 'user') return;

    const users = readUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx === -1) return;

    const existing = users[idx] || {};
    users[idx] = {
      ...existing,
      quizState: {
        ...(existing.quizState || {}),
        ...nextState,
        updatedAt: new Date().toISOString()
      }
    };
    writeUsers(users);
  }, [readUsers, user, writeUsers]);

  const clearLegacyQuizStateKeys = useCallback(() => {
    if (!user?.id) return;
    localStorage.removeItem(`quizState_${user.id}_hasStarted`);
    localStorage.removeItem(`quizState_${user.id}_currentIdx`);
    localStorage.removeItem(`quizState_${user.id}_answers`);
    localStorage.removeItem(`quizState_${user.id}_timeLeft`);
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    if (user?.role !== 'user') return;

    const record = getUserRecord();
    const hasUserQuizState = record?.quizState && Object.keys(record.quizState).length > 0;
    if (hasUserQuizState) return;

    const legacyHasStarted = readLegacyQuizStateValue('hasStarted', undefined);
    const legacyCurrentIdx = readLegacyQuizStateValue('currentIdx', undefined);
    const legacyAnswers = readLegacyQuizStateValue('answers', undefined);
    const legacyTimeLeft = readLegacyQuizStateValue('timeLeft', undefined);

    const hasAnyLegacy =
      legacyHasStarted !== undefined ||
      legacyCurrentIdx !== undefined ||
      legacyAnswers !== undefined ||
      legacyTimeLeft !== undefined;

    if (!hasAnyLegacy) return;

    const migratedState = {};
    if (legacyHasStarted !== undefined) migratedState.hasStarted = legacyHasStarted;
    if (legacyCurrentIdx !== undefined) migratedState.currentIdx = legacyCurrentIdx;
    if (legacyAnswers !== undefined) migratedState.answers = legacyAnswers;
    if (legacyTimeLeft !== undefined) migratedState.timeLeft = legacyTimeLeft;

    persistQuizStateToUser(migratedState);
    clearLegacyQuizStateKeys();
  }, [
    clearLegacyQuizStateKeys,
    getUserRecord,
    persistQuizStateToUser,
    readLegacyQuizStateValue,
    user?.id,
    user?.role
  ]);

  useEffect(() => {
    persistQuizStateToUser({ hasStarted });
  }, [hasStarted, persistQuizStateToUser]);

  useEffect(() => {
    persistQuizStateToUser({ currentIdx });
  }, [currentIdx, persistQuizStateToUser]);

  useEffect(() => {
    persistQuizStateToUser({ answers });
  }, [answers, persistQuizStateToUser]);

  useEffect(() => {
    persistQuizStateToUser({ timeLeft });
  }, [timeLeft, persistQuizStateToUser]);

  const finishQuiz = useCallback(() => {
    // Calculate Score
    let correct = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correctAnswer) {
        correct += 1;
      }
    });
    
    const result = {
      id: Date.now().toString(),
      userId: user?.id || 'unknown',
      userName: user?.name || user?.email || 'Anonymous',
      correct,
      total: questions.length,
      incorrect: questions.length - correct,
      percentage: questions.length > 0 ? (correct / questions.length) * 100 : 0,
      timestamp: new Date().toISOString()
    };
    
    const savedResults = JSON.parse(localStorage.getItem('quiz_results') || '[]');
    savedResults.push(result);
    localStorage.setItem('quiz_results', JSON.stringify(savedResults));

    if (user?.id && user?.role === 'user') {
      try {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const idx = users.findIndex((u) => u.id === user.id);
        if (idx !== -1) {
          users[idx] = { ...users[idx], quizState: null };
          localStorage.setItem('users', JSON.stringify(users));
        }
      } catch {
        console.error('Error clearing quiz state');
      }
    }
    clearLegacyQuizStateKeys();

    navigate('/result', { state: result, replace: true });
  }, [answers, clearLegacyQuizStateKeys, navigate, questions, user]);

  // Check if user already took the test
  useEffect(() => {
    if (user) {
      const savedResults = JSON.parse(localStorage.getItem('quiz_results') || '[]');
      const userAlreadyTookQuiz = savedResults.some(res => res.userId === user.id || res.userName === user.email);
      if (userAlreadyTookQuiz) {
        navigate('/submitted', { replace: true });
      }
    }
  }, [user, navigate]);

  // Timer logic
  useEffect(() => {
    let timer;
    if (hasStarted && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (hasStarted && timeLeft === 0) {
      finishQuiz();
    }
    return () => clearInterval(timer);
  }, [hasStarted, timeLeft, finishQuiz]);

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      finishQuiz();
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  if (!questions || questions.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-lg text-center p-8">
          <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">No Questions Available</h2>
          <p className="text-gray-600 mb-6">The admin hasn't added any questions yet. Please check back later.</p>
        </Card>
      </div>
    );
  }

  if (!hasStarted) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-3xl font-bold">Ready to Start?</CardTitle>
          </CardHeader>
          <CardContent className="text-center pt-4 pb-8 space-y-6">
            <p className="text-gray-600 text-lg">
              The quiz consists of <span className="font-bold text-gray-900">{questions.length} questions</span>.
            </p>
            <div className="bg-blue-50 p-4 rounded-lg inline-block">
              <div className="flex items-center gap-2 text-blue-800 font-medium text-lg">
                <Clock className="w-6 h-6" />
                You have {TIMER_MINUTES} minutes to complete it.
              </div>
            </div>
            <ul className="text-sm text-gray-500 text-left list-disc pl-8 space-y-1">
              <li>Once started, the timer cannot be paused.</li>
              <li>You must select an answer before proceeding.</li>
              <li>The quiz will automatically submit when time is up.</li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button size="lg" className="w-full text-lg h-14" onClick={() => setHasStarted(true)}>
              Start Quiz
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const isLastQuestion = currentIdx === questions.length - 1;
  const hasAnsweredCurrent = answers[currentIdx] !== undefined;

  return (
    <div className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col">
      {/* Header Info */}
      <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div>
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Progress</p>
          <p className="text-xl font-bold text-blue-600">
            Question {currentIdx + 1} <span className="text-gray-400 font-medium text-lg">/ {questions.length}</span>
          </p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-lg ${timeLeft < 60 ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-gray-100 text-gray-800'}`}>
          <Clock className="w-5 h-5" />
          {formatTime(timeLeft)}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
        <div 
          className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
          style={{ width: `${((currentIdx) / questions.length) * 100}%` }}
        ></div>
      </div>

      {/* Question Card */}
      <Card className="flex-1 flex flex-col">
        <CardHeader>
          <CardTitle className="text-2xl leading-relaxed">{currentQuestion.question}</CardTitle>
        </CardHeader>
        <CardContent className="flex-1">
          <div className="space-y-3 mt-4">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = answers[currentIdx] === idx;
              return (
                <label 
                  key={idx} 
                  className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    isSelected 
                      ? 'border-blue-500 bg-blue-50 shadow-sm' 
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="quiz-option"
                    className="w-5 h-5 text-blue-600 border-gray-300 focus:ring-blue-500"
                    onChange={() => setAnswers({...answers, [currentIdx]: idx})}
                    checked={isSelected}
                  />
                  <span className={`ml-4 text-lg ${isSelected ? 'text-blue-900 font-medium' : 'text-gray-700'}`}>
                    {opt}
                  </span>
                </label>
              );
            })}
          </div>
        </CardContent>
        <CardFooter className="flex justify-between border-t border-gray-100 pt-6">
          <Button 
            size="lg" 
            variant="outline"
            onClick={handlePrev} 
            disabled={currentIdx === 0}
            className={currentIdx === 0 ? 'invisible' : ''}
          >
            Previous
          </Button>
          <Button 
            size="lg" 
            onClick={handleNext} 
            disabled={!hasAnsweredCurrent}
            className={isLastQuestion ? 'bg-green-600 hover:bg-green-700' : ''}
          >
            {isLastQuestion ? 'Submit Quiz' : 'Next Question'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
