import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getLesson, getLessonQuestions, submitLesson } from "../services/api";
import type { Lesson, Question, SubmitResult } from "../types";
import { ArrowLeft, Star, Trophy, CheckCircle, XCircle, ArrowRight, RotateCcw } from "lucide-react";

export default function LessonView() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { activeChild, refreshChildren } = useAuth();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<"reading" | "quiz" | "results">("reading");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!lessonId) return;
    Promise.all([getLesson(Number(lessonId)), getLessonQuestions(Number(lessonId))])
      .then(([lessonData, questionsData]) => {
        setLesson(lessonData);
        setQuestions(questionsData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [lessonId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-bounce text-5xl">📖</div>
      </div>
    );
  }

  if (!lesson) return null;

  const lessonContent = lesson.content ? JSON.parse(lesson.content) : null;

  const handleAnswer = (answer: string) => {
    setSelectedAnswer(answer);
    setShowExplanation(true);
    setAnswers((prev) => ({ ...prev, [questions[currentQuestion].id]: answer }));
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    if (!activeChild) return;
    setSubmitting(true);
    try {
      const answerList = Object.entries(answers).map(([qId, answer]) => ({
        question_id: Number(qId),
        answer,
      }));
      const res = await submitLesson(activeChild.id, lesson.id, answerList);
      setResult(res);
      setPhase("results");
      await refreshChildren();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteWithoutQuiz = async () => {
    if (!activeChild) return;
    setSubmitting(true);
    try {
      const res = await submitLesson(activeChild.id, lesson.id, []);
      setResult(res);
      setPhase("results");
      await refreshChildren();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // Reading Phase
  if (phase === "reading") {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link
            to={`/subjects/${lesson.subject_id}`}
            className="inline-flex items-center gap-2 text-gray-500 hover:text-purple-600 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Lessons
          </Link>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6 text-white">
              <h1 className="text-2xl font-bold">{lesson.title}</h1>
              <p className="text-white/80 mt-1">{lesson.description}</p>
            </div>

            <div className="p-6 sm:p-8">
              {lessonContent && (
                <div className="prose max-w-none">
                  <div className="bg-purple-50 rounded-2xl p-6 text-lg leading-relaxed text-gray-700 border-2 border-purple-100">
                    <p className="whitespace-pre-line">{lessonContent.content}</p>
                  </div>
                </div>
              )}

              <div className="mt-8 flex justify-center">
                {questions.length > 0 ? (
                  <button
                    onClick={() => setPhase("quiz")}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-lg transition-all hover:scale-105 flex items-center gap-2"
                  >
                    Take the Quiz! <ArrowRight className="h-5 w-5" />
                  </button>
                ) : (
                  <button
                    onClick={handleCompleteWithoutQuiz}
                    disabled={submitting}
                    className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-lg transition-all hover:scale-105 flex items-center gap-2 disabled:opacity-50"
                  >
                    {submitting ? "Completing..." : "Complete Lesson!"} <CheckCircle className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Quiz Phase
  if (phase === "quiz" && questions.length > 0) {
    const question = questions[currentQuestion];
    const options: string[] = question.options ? JSON.parse(question.options) : [];
    const isCorrect = selectedAnswer === question.correct_answer;

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-500">
                Question {currentQuestion + 1} of {questions.length}
              </span>
              <span className="text-sm font-medium text-purple-600">
                {lesson.title}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6 text-center">
              {question.question_text}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {options.map((option, index) => {
                const letters = ["A", "B", "C", "D"];
                const isSelected = selectedAnswer === option;
                const isRight = option === question.correct_answer;

                let bgClass = "bg-gray-50 border-gray-200 hover:border-purple-300 hover:bg-purple-50";
                if (showExplanation) {
                  if (isRight) bgClass = "bg-green-50 border-green-400";
                  else if (isSelected && !isRight) bgClass = "bg-red-50 border-red-400";
                  else bgClass = "bg-gray-50 border-gray-200 opacity-50";
                } else if (isSelected) {
                  bgClass = "bg-purple-50 border-purple-400";
                }

                return (
                  <button
                    key={option}
                    onClick={() => !showExplanation && handleAnswer(option)}
                    disabled={showExplanation}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${bgClass}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-white border-2 border-current flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {letters[index]}
                      </span>
                      <span className="font-medium text-gray-800">{option}</span>
                      {showExplanation && isRight && (
                        <CheckCircle className="h-5 w-5 text-green-500 ml-auto flex-shrink-0" />
                      )}
                      {showExplanation && isSelected && !isRight && (
                        <XCircle className="h-5 w-5 text-red-500 ml-auto flex-shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {showExplanation && (
              <div className={`rounded-xl p-4 mb-6 ${isCorrect ? "bg-green-50 border border-green-200" : "bg-orange-50 border border-orange-200"}`}>
                <p className={`font-bold ${isCorrect ? "text-green-700" : "text-orange-700"}`}>
                  {isCorrect ? "Correct! Great job! 🎉" : "Not quite right, but keep trying! 💪"}
                </p>
                {question.explanation && (
                  <p className="text-sm text-gray-600 mt-1">{question.explanation}</p>
                )}
              </div>
            )}

            {showExplanation && (
              <div className="flex justify-center">
                <button
                  onClick={handleNext}
                  disabled={submitting}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-3 rounded-full font-bold hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {submitting
                    ? "Submitting..."
                    : currentQuestion < questions.length - 1
                    ? "Next Question"
                    : "See Results!"}{" "}
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Results Phase
  if (phase === "results" && result) {
    const isPassing = result.score >= 70;

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <div className="text-6xl mb-4">{isPassing ? "🎉" : "💪"}</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {isPassing ? "Amazing Job!" : "Good Effort!"}
            </h1>

            <div className="bg-gray-50 rounded-2xl p-6 mb-6">
              <div className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                {result.score}%
              </div>
              {questions.length > 0 && (
                <p className="text-gray-500 text-sm">
                  {result.correct_answers} out of {result.total_questions} correct
                </p>
              )}
            </div>

            <div className="flex justify-center gap-6 mb-6">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-yellow-500 mb-1">
                  <Star className="h-6 w-6 fill-yellow-400" />
                  <span className="text-2xl font-bold">{result.stars_earned}</span>
                </div>
                <p className="text-xs text-gray-500">Stars Earned</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-purple-500 mb-1">
                  <Trophy className="h-6 w-6" />
                  <span className="text-2xl font-bold">{result.points_earned}</span>
                </div>
                <p className="text-xs text-gray-500">Points Earned</p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Link
                to={`/subjects/${lesson.subject_id}`}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                Continue Learning
              </Link>
              {!isPassing && (
                <button
                  onClick={() => {
                    setPhase("reading");
                    setCurrentQuestion(0);
                    setAnswers({});
                    setSelectedAnswer(null);
                    setShowExplanation(false);
                    setResult(null);
                  }}
                  className="flex items-center justify-center gap-2 text-purple-600 py-3 rounded-xl font-semibold hover:bg-purple-50 transition-all"
                >
                  <RotateCcw className="h-4 w-4" /> Try Again
                </button>
              )}
              <Link
                to="/dashboard"
                className="text-gray-500 py-2 hover:text-gray-700 transition-colors text-sm"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
