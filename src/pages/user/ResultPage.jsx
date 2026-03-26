import { useLocation, Navigate } from 'react-router-dom';
import { Card, CardContent } from '../../components/ui/Card';
import { CheckCircle, XCircle } from 'lucide-react';

export default function ResultPage() {
  const location = useLocation();
  const result = location.state;

  if (!result) {
    return <Navigate to="/quiz" replace />;
  }

  const { correct, total, incorrect, percentage } = result;

  let feedback = '';
  let emoji = '';
  let colorClass = '';

  if (percentage >= 80) {
    feedback = 'Excellent Work!';
    emoji = '🎉';
    colorClass = 'text-green-600';
  } else if (percentage >= 50) {
    feedback = 'Good Job!';
    emoji = '👍';
    colorClass = 'text-blue-600';
  } else {
    feedback = 'Better Luck Next Time!';
    emoji = '😔';
    colorClass = 'text-red-600';
  }

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg overflow-hidden border-0 shadow-2xl">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8 text-center">
          <h2 className="text-3xl font-bold mb-2">Quiz Completed!</h2>
          <p className="text-blue-100">Here is your final performance</p>
        </div>
        
        <CardContent className="pt-8 px-8 pb-6 text-center">
          <div className="mb-8">
            <span className="text-6xl">{emoji}</span>
            <h3 className={`text-2xl font-bold mt-4 ${colorClass}`}>{feedback}</h3>
            <p className="text-gray-500 mt-1">You scored {percentage.toFixed(0)}%</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-50 p-4 rounded-xl border border-green-100">
              <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <p className="text-sm text-gray-500 font-medium uppercase">Correct</p>
              <p className="text-3xl font-bold text-green-700">{correct}</p>
            </div>
            
            <div className="bg-red-50 p-4 rounded-xl border border-red-100">
              <XCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
              <p className="text-sm text-gray-500 font-medium uppercase">Incorrect</p>
              <p className="text-3xl font-bold text-red-700">{incorrect}</p>
            </div>
          </div>
          
          <div className="mt-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
            <p className="text-gray-600">Total Questions Attempted: <span className="font-bold text-gray-900">{total}</span></p>
          </div>
          
          <div className="mt-8 text-center bg-blue-50 text-blue-800 p-4 rounded-xl border border-blue-100">
            <p className="font-medium text-sm">You have successfully submitted your test.</p>
            <p className="text-sm mt-1">Your results have been recorded by the administrators. You may now close this window or use the Logout button in the top right.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
