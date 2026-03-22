import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Sparkles } from "lucide-react";

const avatars = [
  { id: "bear", emoji: "🐻", label: "Bear" },
  { id: "cat", emoji: "🐱", label: "Cat" },
  { id: "dog", emoji: "🐶", label: "Dog" },
  { id: "rabbit", emoji: "🐰", label: "Rabbit" },
  { id: "fox", emoji: "🦊", label: "Fox" },
  { id: "panda", emoji: "🐼", label: "Panda" },
  { id: "lion", emoji: "🦁", label: "Lion" },
  { id: "owl", emoji: "🦉", label: "Owl" },
];

const gradeLevels = [
  { id: "pre-k", label: "Pre-K (Ages 3-4)" },
  { id: "kindergarten", label: "Kindergarten (Ages 5-6)" },
  { id: "grade-1", label: "Grade 1 (Ages 6-7)" },
  { id: "grade-2", label: "Grade 2 (Ages 7-8)" },
];

export default function ChildSetup() {
  const [name, setName] = useState("");
  const [age, setAge] = useState(5);
  const [avatar, setAvatar] = useState("bear");
  const [gradeLevel, setGradeLevel] = useState("pre-k");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { addChild } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await addChild({ name, age, avatar, grade_level: gradeLevel });
      navigate("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-yellow-100 text-yellow-700 px-4 py-2 rounded-full mb-4">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-medium">Almost there!</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Set Up Your Child's Profile</h1>
          <p className="text-gray-600 mt-1">Let's personalize their learning experience</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Child's Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                placeholder="Enter your child's name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                min={3}
                max={12}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Choose an Avatar</label>
              <div className="grid grid-cols-4 gap-3">
                {avatars.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setAvatar(a.id)}
                    className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all ${
                      avatar === a.id
                        ? "border-purple-500 bg-purple-50 scale-105"
                        : "border-gray-100 hover:border-purple-200"
                    }`}
                  >
                    <span className="text-3xl mb-1">{a.emoji}</span>
                    <span className="text-xs text-gray-600">{a.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Grade Level</label>
              <div className="grid grid-cols-2 gap-3">
                {gradeLevels.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGradeLevel(g.id)}
                    className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                      gradeLevel === g.id
                        ? "border-purple-500 bg-purple-50 text-purple-700"
                        : "border-gray-100 text-gray-600 hover:border-purple-200"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50"
            >
              {loading ? "Creating Profile..." : "Start Learning!"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
