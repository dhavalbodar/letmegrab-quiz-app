import { useState } from 'react';
import { useQuiz } from '../../context/QuizContext';
import { LayoutList, Users } from 'lucide-react';
import { QuestionsList } from './QuestionsList';
import { ResultsPanel } from './ResultsPanel';

export default function AdminDashboard() {
  const { questions, addQuestion, removeQuestion } = useQuiz();
  const [successMsg, setSuccessMsg] = useState('');
  const [activeTab, setActiveTab] = useState('questions'); // 'questions' | 'results'
  const [results, setResults] = useState([]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'results') {
      setResults(JSON.parse(localStorage.getItem('quiz_results') || '[]'));
    }
  };

  const MAX_QUESTIONS = 10;

  return (
    <div className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Tabs Navigation */}
      <div className="flex bg-white rounded-xl shadow-sm border border-gray-200 p-1 mb-8 w-fit mx-auto">
        <button
          onClick={() => handleTabChange('questions')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'questions' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}
        >
          <LayoutList className="w-4 h-4" />
          Manage Questions
        </button>
        <button
          onClick={() => handleTabChange('results')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'results' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}
        >
          <Users className="w-4 h-4" />
          View Results
        </button>
      </div>

      {activeTab === 'questions' ? (
        <QuestionsList
          questions={questions}
          addQuestion={addQuestion}
          removeQuestion={removeQuestion}
          maxQuestions={MAX_QUESTIONS}
          successMsg={successMsg}
          setSuccessMsg={setSuccessMsg}
        />
      ) : (
        <ResultsPanel results={results} />
      )}

    </div>
  );
}
