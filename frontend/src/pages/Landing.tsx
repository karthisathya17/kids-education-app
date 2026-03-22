import { Link } from "react-router-dom";
import { BookOpen, Star, Trophy, Users, Sparkles, ArrowRight, CheckCircle } from "lucide-react";

export default function Landing() {
  const features = [
    {
      icon: <BookOpen className="h-8 w-8" />,
      title: "Interactive Lessons",
      description: "Engaging reading, math, science lessons designed for young learners",
      color: "bg-red-100 text-red-600",
    },
    {
      icon: <Star className="h-8 w-8" />,
      title: "Earn Stars & Rewards",
      description: "Kids earn stars and points as they complete lessons and quizzes",
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      icon: <Trophy className="h-8 w-8" />,
      title: "Track Progress",
      description: "Parents can monitor learning progress with detailed dashboards",
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: "Multiple Profiles",
      description: "Add multiple children with personalized learning paths",
      color: "bg-green-100 text-green-600",
    },
  ];

  const subjects = [
    { name: "Reading", emoji: "📚", color: "bg-red-400" },
    { name: "Math", emoji: "🔢", color: "bg-blue-400" },
    { name: "Science", emoji: "🔬", color: "bg-green-400" },
    { name: "Art & Music", emoji: "🎨", color: "bg-yellow-400" },
    { name: "Social Skills", emoji: "🤝", color: "bg-purple-400" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-8xl">🌟</div>
          <div className="absolute top-40 right-20 text-6xl">📚</div>
          <div className="absolute bottom-20 left-1/4 text-7xl">🎨</div>
          <div className="absolute bottom-10 right-1/3 text-5xl">🔢</div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 relative">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-medium">Fun Learning for Kids Ages 3-8</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              Make Learning an{" "}
              <span className="text-yellow-300">Adventure!</span>
            </h1>
            <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              KidLearn turns education into a fun, gamified experience with interactive lessons,
              rewards, and progress tracking that kids and parents love.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 bg-white text-purple-600 px-8 py-4 rounded-full text-lg font-bold hover:shadow-xl transition-all hover:scale-105"
              >
                Start Learning Free <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 bg-white/20 backdrop-blur-sm text-white px-8 py-4 rounded-full text-lg font-bold hover:bg-white/30 transition-all border border-white/30"
              >
                Parent Login
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 100" className="w-full h-auto">
            <path
              fill="#ffffff"
              d="M0,64L48,58.7C96,53,192,43,288,48C384,53,480,75,576,80C672,85,768,75,864,64C960,53,1056,43,1152,42.7C1248,43,1344,53,1392,58.7L1440,64L1440,100L1392,100C1344,100,1248,100,1152,100C1056,100,960,100,864,100C768,100,672,100,576,100C480,100,384,100,288,100C192,100,96,100,48,100L0,100Z"
            />
          </svg>
        </div>
      </section>

      {/* Subjects */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-gray-800 mb-8">
            Explore 5 Fun Subjects
          </h2>
          <div className="flex flex-wrap justify-center gap-4">
            {subjects.map((subject) => (
              <div
                key={subject.name}
                className={`${subject.color} text-white px-6 py-3 rounded-full flex items-center gap-2 text-lg font-semibold shadow-md hover:scale-105 transition-transform cursor-default`}
              >
                <span className="text-2xl">{subject.emoji}</span>
                {subject.name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Why Kids & Parents Love KidLearn
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              We combine the best of education and fun to create a learning experience that keeps kids engaged
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow border border-gray-100"
              >
                <div className={`${feature.color} w-14 h-14 rounded-xl flex items-center justify-center mb-4`}>
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center mb-16">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: "1", title: "Sign Up Free", desc: "Create a parent account and add your child's profile" },
              { step: "2", title: "Choose a Subject", desc: "Pick from Reading, Math, Science, Art, and more" },
              { step: "3", title: "Learn & Earn", desc: "Complete lessons, earn stars, and track progress" },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-500">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Start Your Child's Learning Journey?
          </h2>
          <p className="text-white/90 text-lg mb-8">
            Join thousands of families making learning fun!
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-8">
            {["No credit card required", "Fun & safe for kids", "Track progress easily"].map((item) => (
              <div key={item} className="flex items-center gap-2 text-white/90">
                <CheckCircle className="h-5 w-5 text-yellow-300" />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-purple-600 px-8 py-4 rounded-full text-lg font-bold hover:shadow-xl transition-all hover:scale-105"
          >
            Get Started Free <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-xl">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              <span className="text-white font-bold text-lg">KidLearn</span>
            </div>
            <p className="text-sm">&copy; 2026 KidLearn. Making learning fun for every child.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
