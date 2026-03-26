import { Link, Navigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  let userAlreadyTookQuiz = false;
  if (user && user.role === 'user') {
    const savedResults = JSON.parse(localStorage.getItem('quiz_results') || '[]');
    userAlreadyTookQuiz = savedResults.some(res => res.userId === user.id || res.userName === user.email);
  }

  if (user) {
    if (user.role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to={userAlreadyTookQuiz ? '/submitted' : '/quiz'} replace />;
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-50">
      <section className="w-full bg-blue-600 text-white py-20 px-4 text-center">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">Welcome to Quiz Application</h1>
        <p className="text-xl text-blue-100 max-w-2xl mx-auto">
          The ultimate platform to test your knowledge. Choose your entry point below to begin.
        </p>
      </section>

      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl w-full">
          {userAlreadyTookQuiz ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center md:col-span-2">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Response Already Submitted</h2>
              <span className="inline-block bg-gray-100 text-gray-700 font-medium px-4 py-2 rounded-lg">
                Your results have been securely recorded.
              </span>
            </div>
          ) : (
            <>
              {/* User Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center hover:shadow-md transition-shadow">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">For Users</h2>
                <p className="text-gray-600 mb-6">Take quizzes, navigate questions, and view your results immediately.</p>
                <Link to="/user" className="w-full block">
                  <Button size="lg" className="w-full">Login as User</Button>
                </Link>
              </div>

              {/* Admin Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center hover:shadow-md transition-shadow">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">For Admins</h2>
                <p className="text-gray-600 mb-6">Create quizzes, manage questions, and review overall analytics.</p>
                <Link to="/admin" className="w-full block">
                  <Button variant="outline" size="lg" className="w-full border-blue-600 text-blue-600 hover:bg-blue-50">
                    Login as Admin
                  </Button>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
