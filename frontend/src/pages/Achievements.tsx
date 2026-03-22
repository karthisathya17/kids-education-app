import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getAchievements } from "../services/api";
import type { Achievement } from "../types";
import { ArrowLeft, Lock } from "lucide-react";

const achievementIcons: Record<string, string> = {
  baby: "👶",
  "book-open": "📖",
  "graduation-cap": "🎓",
  star: "⭐",
  trophy: "🏆",
  target: "🎯",
  flame: "🔥",
  compass: "🧭",
};

export default function Achievements() {
  const { activeChild } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeChild) return;
    getAchievements(activeChild.id)
      .then(setAchievements)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeChild]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-bounce text-5xl">🏆</div>
      </div>
    );
  }

  const earned = achievements.filter((a) => a.earned);
  const unearned = achievements.filter((a) => !a.earned);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-gray-500 hover:text-purple-600 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>

        <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-3xl p-6 sm:p-8 text-white mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">My Achievements 🏆</h1>
          <p className="text-white/80 mt-2">
            {earned.length} of {achievements.length} badges earned
          </p>
          <div className="w-full bg-white/20 rounded-full h-3 mt-4">
            <div
              className="bg-white h-3 rounded-full transition-all"
              style={{ width: `${achievements.length > 0 ? (earned.length / achievements.length) * 100 : 0}%` }}
            />
          </div>
        </div>

        {earned.length > 0 && (
          <>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Earned Badges</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              {earned.map((achievement) => (
                <div
                  key={achievement.id}
                  className="bg-white rounded-2xl p-5 shadow-sm border-2 border-yellow-200 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-20 h-20 bg-yellow-50 rounded-bl-full" />
                  <div className="flex items-center gap-4 relative">
                    <div className="w-14 h-14 bg-yellow-100 rounded-xl flex items-center justify-center text-3xl">
                      {achievementIcons[achievement.icon || ""] || "🏅"}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{achievement.name}</h3>
                      <p className="text-sm text-gray-500">{achievement.description}</p>
                      <p className="text-xs text-yellow-600 font-medium mt-1">
                        +{achievement.points_reward} points
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {unearned.length > 0 && (
          <>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Locked Badges</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {unearned.map((achievement) => (
                <div
                  key={achievement.id}
                  className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 opacity-60"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center text-2xl relative">
                      {achievementIcons[achievement.icon || ""] || "🏅"}
                      <div className="absolute -bottom-1 -right-1 bg-gray-400 rounded-full p-0.5">
                        <Lock className="h-3 w-3 text-white" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-700">{achievement.name}</h3>
                      <p className="text-sm text-gray-400">{achievement.description}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        +{achievement.points_reward} points when earned
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
