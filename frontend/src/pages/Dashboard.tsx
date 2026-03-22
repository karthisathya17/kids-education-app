import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboard } from "../services/api";
import type { DashboardStats } from "../types";
import { Star, Trophy, Flame, BookOpen, ArrowRight, Zap } from "lucide-react";

const subjectIcons: Record<string, string> = {
  "book-open": "📚",
  calculator: "🔢",
  "flask-conical": "🔬",
  palette: "🎨",
  users: "🤝",
};

export default function Dashboard() {
  const { activeChild, children } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeChild) {
      if (children.length === 0) {
        navigate("/setup");
      }
      return;
    }
    setLoading(true);
    getDashboard(activeChild.id)
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeChild, children, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-bounce text-5xl mb-4">🌟</div>
          <p className="text-gray-500 font-medium">Loading your adventure...</p>
        </div>
      </div>
    );
  }

  if (!activeChild || !stats) return null;

  const avatarEmojis: Record<string, string> = {
    bear: "🐻", cat: "🐱", dog: "🐶", rabbit: "🐰",
    fox: "🦊", panda: "🐼", lion: "🦁", owl: "🦉",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 rounded-3xl p-6 sm:p-8 text-white mb-8 relative overflow-hidden">
          <div className="absolute top-4 right-4 text-6xl opacity-20">🌟</div>
          <div className="flex items-center gap-4 mb-4">
            <div className="text-5xl">{avatarEmojis[activeChild.avatar] || "🐻"}</div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">
                Hi, {activeChild.name}! 👋
              </h1>
              <p className="text-white/80 mt-1">Ready for today's learning adventure?</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 mt-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-300" />
              <span className="font-bold">Level {stats.current_level}</span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-300" />
              <span className="font-bold">{stats.total_stars} Stars</span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-300" />
              <span className="font-bold">{stats.total_points} Points</span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-300" />
              <span className="font-bold">{stats.current_streak} Day Streak</span>
            </div>
          </div>
        </div>

        {/* Overall Progress */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-purple-500" /> Overall Progress
            </h2>
            <span className="text-sm text-gray-500">
              {stats.completed_lessons} / {stats.total_lessons} lessons completed
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-4 rounded-full transition-all duration-500"
              style={{ width: `${stats.total_lessons > 0 ? (stats.completed_lessons / stats.total_lessons) * 100 : 0}%` }}
            />
          </div>
        </div>

        {/* Subjects Grid */}
        <h2 className="text-xl font-bold text-gray-900 mb-4">Choose a Subject</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {stats.subjects_progress.map((subject) => (
            <Link
              key={subject.subject_id}
              to={`/subjects/${subject.subject_id}`}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all hover:scale-102 group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                    style={{ backgroundColor: `${subject.color}20` }}
                  >
                    {subjectIcons[subject.icon] || "📖"}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{subject.name}</h3>
                    <p className="text-sm text-gray-500">
                      {subject.completed_lessons}/{subject.total_lessons} lessons
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-gray-300 group-hover:text-purple-500 transition-colors" />
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                <div
                  className="h-2.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${subject.progress_percent}%`,
                    backgroundColor: subject.color,
                  }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-2 text-right">{subject.progress_percent}% complete</p>
            </Link>
          ))}
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/achievements"
            className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-2xl p-6 text-white hover:shadow-lg transition-all group"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">My Achievements</h3>
                <p className="text-white/80 text-sm mt-1">View your badges and rewards</p>
              </div>
              <Trophy className="h-10 w-10 opacity-80 group-hover:scale-110 transition-transform" />
            </div>
          </Link>
          <Link
            to="/parent"
            className="bg-gradient-to-r from-blue-400 to-indigo-500 rounded-2xl p-6 text-white hover:shadow-lg transition-all group"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Parent Dashboard</h3>
                <p className="text-white/80 text-sm mt-1">View detailed progress reports</p>
              </div>
              <BookOpen className="h-10 w-10 opacity-80 group-hover:scale-110 transition-transform" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
