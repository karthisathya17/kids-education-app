import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { BookOpen, LogOut, User, ChevronDown } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { user, activeChild, children, logout, setActiveChild } = useAuth();
  const navigate = useNavigate();
  const [showChildMenu, setShowChildMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const avatarEmojis: Record<string, string> = {
    bear: "🐻",
    cat: "🐱",
    dog: "🐶",
    rabbit: "🐰",
    fox: "🦊",
    panda: "🐼",
    lion: "🦁",
    owl: "🦉",
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-xl">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              KidLearn
            </span>
          </Link>

          {user && (
            <div className="flex items-center gap-4">
              {activeChild && (
                <div className="relative">
                  <button
                    onClick={() => setShowChildMenu(!showChildMenu)}
                    className="flex items-center gap-2 bg-purple-50 px-3 py-2 rounded-full hover:bg-purple-100 transition-colors"
                  >
                    <span className="text-xl">{avatarEmojis[activeChild.avatar] || "🐻"}</span>
                    <span className="font-medium text-purple-700 text-sm">{activeChild.name}</span>
                    <ChevronDown className="h-4 w-4 text-purple-500" />
                  </button>
                  {showChildMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2">
                      {children.map((child) => (
                        <button
                          key={child.id}
                          onClick={() => {
                            setActiveChild(child);
                            setShowChildMenu(false);
                          }}
                          className={`w-full text-left px-4 py-2 hover:bg-purple-50 flex items-center gap-2 ${
                            child.id === activeChild.id ? "bg-purple-50" : ""
                          }`}
                        >
                          <span>{avatarEmojis[child.avatar] || "🐻"}</span>
                          <span className="text-sm">{child.name}</span>
                        </button>
                      ))}
                      <hr className="my-1" />
                      <Link
                        to="/parent"
                        onClick={() => setShowChildMenu(false)}
                        className="w-full text-left px-4 py-2 hover:bg-purple-50 flex items-center gap-2 text-sm text-gray-600"
                      >
                        <User className="h-4 w-4" /> Parent Dashboard
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2">
                <Link
                  to="/parent"
                  className="text-gray-500 hover:text-purple-600 transition-colors"
                  title="Parent Dashboard"
                >
                  <User className="h-5 w-5" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-500 hover:text-red-500 transition-colors"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}

          {!user && (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-purple-600 hover:text-purple-700 font-medium text-sm"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:shadow-lg transition-shadow"
              >
                Sign Up Free
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
