import { Card } from '../../components/ui/Card';

export default function AlreadySubmitted() {
  return (
    <div className="flex-1 flex flex-col bg-gray-50">
      <section className="w-full bg-blue-600 text-white py-20 px-4 text-center">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">Welcome to Quiz Application</h1>
        <p className="text-xl text-blue-100 max-w-2xl mx-auto">
          Your quiz attempt has already been recorded.
        </p>
      </section>

      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="w-full max-w-2xl bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Response Already Submitted</h2>
          <span className="inline-block bg-gray-100 text-gray-700 font-medium px-4 py-2 rounded-lg">
            Your results have been securely recorded.
          </span>
        </Card>
      </div>
    </div>
  );
}

