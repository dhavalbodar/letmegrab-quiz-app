import { useMemo } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { PlusCircle, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';

const questionSchema = Yup.object().shape({
  question: Yup.string().required('Question text is required'),
  options: Yup.array()
    .of(Yup.string().required('Option text is required'))
    .min(4, 'Exactly 4 options are required')
    .max(4, 'Exactly 4 options are required')
    .test('unique', 'Options must be unique', (options) => {
      if (!options) return true;
      const filledOptions = options.filter((opt) => opt && opt.trim() !== '');
      return new Set(filledOptions).size === filledOptions.length;
    }),
  correctAnswer: Yup.number().required('Selecting a correct answer is required').min(0).max(3)
});

export function QuestionsList({
  questions,
  addQuestion,
  removeQuestion,
  maxQuestions = 10,
  successMsg,
  setSuccessMsg
}) {
  const isLimitReached = useMemo(() => questions.length >= maxQuestions, [questions.length, maxQuestions]);

  const formik = useFormik({
    initialValues: {
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0
    },
    validationSchema: questionSchema,
    onSubmit: (values, { resetForm }) => {
      if (isLimitReached) return;

      addQuestion(values);
      setSuccessMsg('Question added successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
      resetForm();
    }
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Add Question Form */}
      <section>
        <Card className="h-full">
          <CardHeader className="bg-white border-b border-gray-100">
            <CardTitle className="flex justify-between items-center text-xl text-gray-800">
              <span>Add New Question</span>
              <span
                className={`text-sm py-1 px-3 rounded-full font-medium ${
                  isLimitReached ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                }`}
              >
                {questions.length} / {maxQuestions} Added
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {isLimitReached ? (
              <div className="bg-yellow-50 text-yellow-800 p-4 rounded-lg flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-yellow-600" />
                <p>Maximum question limit ({maxQuestions}) reached. You cannot add more questions.</p>
              </div>
            ) : (
              <form onSubmit={formik.handleSubmit} className="space-y-6">
                {successMsg && (
                  <div className="bg-green-50 text-green-700 p-3 rounded-md text-sm font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> {successMsg}
                  </div>
                )}

                <Input
                  label="Question Text"
                  name="question"
                  value={formik.values.question}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.question && formik.errors.question}
                  placeholder="Enter the quiz question..."
                  className="mb-4 text-base py-3 h-12"
                />

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="block text-sm font-medium text-gray-700">
                      Options (Select the correct one)
                    </label>
                    {formik.errors.options && typeof formik.errors.options === 'string' && (
                      <span className="text-sm font-medium text-red-500">{formik.errors.options}</span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    {[0, 1, 2, 3].map((index) => (
                      <div key={index} className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="correctAnswer"
                          className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
                          onChange={() => formik.setFieldValue('correctAnswer', index)}
                          checked={formik.values.correctAnswer === index}
                        />
                        <div className="flex-1">
                          <Input
                            name={`options[${index}]`}
                            placeholder={`Option ${index + 1}`}
                            value={formik.values.options[index]}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={
                              formik.touched.options?.[index] &&
                              Array.isArray(formik.errors.options) &&
                              formik.errors.options[index]
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Button type="submit" className="w-full gap-2 mt-2" disabled={formik.isSubmitting}>
                  <PlusCircle className="w-5 h-5" />
                  Add Question
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Existing Questions List */}
      <section>
        <Card className="h-full bg-gray-50 border-gray-200">
          <CardHeader className="border-b border-gray-200 bg-gray-100">
            <CardTitle className="text-xl text-gray-800">Question Bank</CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-y-auto max-h-[600px]">
            {questions.length === 0 ? (
              <div className="text-center p-10 text-gray-500 flex flex-col items-center">
                <div className="bg-gray-200 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <Trash2 className="w-8 h-8 text-gray-400" />
                </div>
                <p>No questions added yet.</p>
                <p className="text-sm">Use the form to create your quiz.</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {questions.map((q, idx) => (
                  <li key={q.id} className="p-4 hover:bg-gray-100 transition-colors bg-white">
                    <div className="flex items-start gap-4">
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                        {idx + 1}
                      </span>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <p className="font-medium text-gray-900">{q.question}</p>
                          <button
                            onClick={() => removeQuestion(q.id)}
                            className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-md transition-colors"
                            title="Delete question"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <ul className="grid grid-cols-2 gap-2 text-sm">
                          {q.options.map((opt, oIdx) => (
                            <li
                              key={oIdx}
                              className={`px-2 py-1 rounded border ${
                                oIdx === q.correctAnswer
                                  ? 'bg-green-50 border-green-200 text-green-700 font-medium'
                                  : 'bg-gray-50 border-gray-200 text-gray-600'
                              }`}
                            >
                              {String.fromCharCode(65 + oIdx)}. {opt}
                              {oIdx === q.correctAnswer && (
                                <CheckCircle2 className="w-3 h-3 inline ml-1" />
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

