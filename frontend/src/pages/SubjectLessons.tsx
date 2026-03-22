import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getLessonsBySubject, getSubjects, getChildProgress } from "../services/api";
import type { Lesson, Subject, LessonProgress } from "../types";
import { ArrowLeft, Clock, Star, CheckCircle, Play } from "lucide-react";

export default function SubjectLessons() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const { activeChild } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [subject, setSubject] = useState<Subject | null>(null);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!subjectId) return;
    const sid = Number(subjectId);
    Promise.all([
      getLessonsBySubject(sid),
      getSubjects(),
      activeChild ? getChildProgress(activeChild.id) : Promise.resolve([]),
    ])
      .then(([lessonsData, subjects, progressData]) => {
        setLessons(lessonsData);
        setSubject(subjects.find((s) => s.id === sid) || null);
        setProgress(progressData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [subjectId, activeChild]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-bounce text-5xl">📚</div>
      </div>
    );
  }

  const getProgressForLesson = (lessonId: number) =>
    progress.find((p) => p.lesson_id === lessonId);

  const subjectEmojis: Record<string, string> = {
    Reading: "📚", Math: "🔢", Science: "🔬",
    "Art & Music": "🎨", "Social Skills": "🤝",
  };

  const difficultyColors: Record<string, string> = {
    beginner: "bg-green-100 text-green-700",
    intermediate: "bg-yellow-100 text-yellow-700",
    advanced: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-gray-500 hover:text-purple-600 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>

        {subject && (
          <div
            className="rounded-2xl p-6 mb-8 text-white"
            style={{ background: `linear-gradient(135deg, ${subject.color}, ${subject.color}dd)` }}
          >
            <div className="flex items-center gap-4">
              <span className="text-5xl">{subjectEmojis[subject.name] || "📖"}</span>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">{subject.name}</h1>
                <p className="text-white/80 mt-1">{subject.description}</p>
                <p className="text-white/60 text-sm mt-2">{lessons.length} lessons available</p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {lessons.map((lesson, index) => {
            const prog = getProgressForLesson(lesson.id);
            const isCompleted = prog?.status === "completed";
            const isStarted = prog && !isCompleted;

            return (
              <Link
                key={lesson.id}
                to={`/lesson/${lesson.id}`}
                className={`block bg-white rounded-2xl p-5 shadow-sm border transition-all hover:shadow-md ${
                  isCompleted ? "border-green-200" : "border-gray-100"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                      isCompleted
                        ? "bg-green-100 text-green-600"
                        : isStarted
                        ? "bg-yellow-100 text-yellow-600"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle className="h-6 w-6" />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-gray-900">{lesson.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${difficultyColors[lesson.difficulty]}`}>
                        {lesson.difficulty}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{lesson.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {lesson.estimated_minutes} min
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="h-3 w-3" /> {lesson.stars_reward} stars
                      </span>
                      <span className="flex items-center gap-1">
                        +{lesson.points_reward} pts
                      </span>
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    {isCompleted ? (
                      <div className="text-center">
                        <div className="text-green-600 font-bold text-lg">{prog.score}%</div>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: prog.stars_earned }).map((_, i) => (
                            <Star key={i} className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-purple-100 text-purple-600 p-2 rounded-full">
                        <Play className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
