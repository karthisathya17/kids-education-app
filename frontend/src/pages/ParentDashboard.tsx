import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboard, getChildProgress, getAchievements } from "../services/api";
import type { DashboardStats, LessonProgress, Achievement } from "../types";
import { ArrowLeft, Star, Trophy, Flame, BookOpen, Users, TrendingUp, Award } from "lucide-react";

export default function ParentDashboard() {
  const { user, children, activeChild, refreshChildren } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChildId, setSelectedChildId] = useState<number | null>(activeChild?.id || null);

  useEffect(() => {
    refreshChildren();
  }, []);

  useEffect(() => {
    if (!selectedChildId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([
      getDashboard(selectedChildId),
      getChildProgress(selectedChildId),
      getAchievements(selectedChildId),
    ])
      .then(([statsData, progressData, achievementsData]) => {
        setStats(statsData);
        setProgress(progressData);
        setAchievements(achievementsData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedChildId]);

  const avatarEmojis: Record<string, string> = {
    bear: "🐻", cat: "🐱", dog: "🐶", rabbit: "🐰",
    fox: "🦊", panda: "🐼", lion: "🦁", owl: "🦉",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-gray-500 hover:text-purple-600 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Parent Dashboard</h1>
            <p className="text-gray-500 mt-1">
              Welcome, {user?.name}! Monitor your children's learning progress.
            </p>
          </div>
          <Link
            to="/setup"
            className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-medium hover:bg-purple-200 transition-colors"
          >
            <Users className="h-4 w-4" /> Add Child
          </Link>
        </div>

        {/* Child Selector */}
        {children.length > 0 && (
          <div className="flex flex-wrap gap-3 mb-8">
            {children.map((child) => (
              <button
                key={child.id}
                onClick={() => setSelectedChildId(child.id)}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all ${
                  selectedChildId === child.id
                    ? "border-purple-500 bg-purple-50"
                    : "border-gray-100 bg-white hover:border-purple-200"
                }`}
              >
                <span className="text-2xl">{avatarEmojis[child.avatar] || "🐻"}</span>
                <div className="text-left">
                  <p className="font-bold text-sm text-gray-900">{child.name}</p>
                  <p className="text-xs text-gray-500">
                    Age {child.age} &middot; Level {child.current_level}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {children.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
            <div className="text-5xl mb-4">👶</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No Children Added Yet</h2>
            <p className="text-gray-500 mb-6">
              Add your child's profile to start tracking their learning journey!
            </p>
            <Link
              to="/setup"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-full font-semibold hover:shadow-lg transition-all"
            >
              Add Child Profile
            </Link>
          </div>
        )}

        {loading && selectedChildId && (
          <div className="text-center py-12">
            <div className="animate-bounce text-5xl mb-4">📊</div>
            <p className="text-gray-500">Loading progress data...</p>
          </div>
        )}

        {!loading && stats && selectedChildId && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center gap-2 mb-2">
                  <div className="bg-yellow-100 p-2 rounded-lg">
                    <Star className="h-5 w-5 text-yellow-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-900">{stats.total_stars}</p>
                <p className="text-xs text-gray-500 mt-1">Total Stars</p>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center gap-2 mb-2">
                  <div className="bg-purple-100 p-2 rounded-lg">
                    <Trophy className="h-5 w-5 text-purple-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-900">{stats.total_points}</p>
                <p className="text-xs text-gray-500 mt-1">Total Points</p>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center gap-2 mb-2">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <BookOpen className="h-5 w-5 text-green-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.completed_lessons}/{stats.total_lessons}
                </p>
                <p className="text-xs text-gray-500 mt-1">Lessons Done</p>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center gap-2 mb-2">
                  <div className="bg-orange-100 p-2 rounded-lg">
                    <Flame className="h-5 w-5 text-orange-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-900">{stats.current_streak}</p>
                <p className="text-xs text-gray-500 mt-1">Day Streak</p>
              </div>
            </div>

            {/* Subject Progress */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-purple-500" /> Subject Progress
              </h2>
              <div className="space-y-4">
                {stats.subjects_progress.map((subject) => (
                  <div key={subject.subject_id}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-700">{subject.name}</span>
                      <span className="text-sm text-gray-500">
                        {subject.completed_lessons}/{subject.total_lessons} ({subject.progress_percent}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-3">
                      <div
                        className="h-3 rounded-full transition-all duration-500"
                        style={{
                          width: `${subject.progress_percent}%`,
                          backgroundColor: subject.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Award className="h-5 w-5 text-purple-500" /> Achievements
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {achievements.map((a) => (
                  <div
                    key={a.id}
                    className={`p-3 rounded-xl text-center ${
                      a.earned ? "bg-yellow-50 border border-yellow-200" : "bg-gray-50 border border-gray-100 opacity-50"
                    }`}
                  >
                    <div className="text-2xl mb-1">
                      {a.earned ? "🏅" : "🔒"}
                    </div>
                    <p className="text-xs font-medium text-gray-700 truncate">{a.name}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Completed Lessons */}
            {progress.filter((p) => p.status === "completed").length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Completed Lessons</h2>
                <div className="space-y-3">
                  {progress
                    .filter((p) => p.status === "completed")
                    .map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-3 bg-green-50 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <div className="bg-green-100 p-2 rounded-lg">
                            <BookOpen className="h-4 w-4 text-green-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">Lesson #{p.lesson_id}</p>
                            <p className="text-xs text-gray-500">
                              Score: {p.score}% &middot; Attempts: {p.attempts}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: p.stars_earned }).map((_, i) => (
                            <Star key={i} className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
