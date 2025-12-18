
import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Link } from 'react-router-dom';
import Header from './components/Header';
import QuizPortal from './components/QuizPortal';
import QuizPlayer from './components/QuizPlayer';
import Leaderboard from './components/Leaderboard';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Quiz, Difficulty, QuestionType } from './types';
import { BookOpen, Rocket, Play, ChevronRight, Sparkles, Trophy } from 'lucide-react';

const LandingPage: React.FC = () => {
  const [quizzes] = useLocalStorage<Quiz[]>('quizzes', []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 animate-in fade-in duration-700">
      <div className="text-center mb-16">
        <div className="inline-flex items-center px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-sm font-bold mb-6">
          <Sparkles className="w-4 h-4 mr-2" /> Powered by Gemini AI
        </div>
        <h1 className="text-5xl sm:text-7xl font-black text-slate-900 mb-6 tracking-tight">
          Master Any Topic <br /><span className="text-indigo-600">Through Play.</span>
        </h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
          Create, share, and compete in interactive quizzes. Challenge yourself or build the ultimate quiz library locally on your device.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link 
            to="/admin" 
            className="w-full sm:w-auto px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all flex items-center justify-center shadow-xl shadow-slate-200"
          >
            Create a Quiz <Rocket className="ml-2 w-5 h-5" />
          </Link>
          <a 
            href="#explore"
            className="w-full sm:w-auto px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all flex items-center justify-center shadow-sm"
          >
            Explore Library
          </a>
        </div>
      </div>

      <div id="explore" className="mb-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-slate-900">Featured Quizzes</h2>
          <span className="text-slate-400 font-medium">{quizzes.length} quizzes available</span>
        </div>

        {quizzes.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center shadow-sm">
            <div className="bg-indigo-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-10 h-10 text-indigo-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">Library is Empty</h3>
            <p className="text-slate-500 mb-8 max-w-sm mx-auto">Your personal quiz library is currently empty. Head to the Admin portal to create your first masterpiece.</p>
            <Link to="/admin" className="text-indigo-600 font-bold hover:underline inline-flex items-center">
              Go to Admin Portal <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {quizzes.map(quiz => (
              <div key={quiz.id} className="group bg-white rounded-3xl border border-slate-200 overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
                <div className="h-40 bg-slate-50 flex items-center justify-center relative overflow-hidden">
                   <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 opacity-10 group-hover:opacity-20 transition-opacity" />
                   <BookOpen className="w-16 h-16 text-indigo-300 group-hover:scale-110 transition-transform duration-500" />
                   <div className="absolute top-4 left-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase shadow-sm ${
                      quiz.difficulty === Difficulty.EASY ? 'bg-white text-green-600' :
                      quiz.difficulty === Difficulty.MEDIUM ? 'bg-white text-yellow-600' :
                      'bg-white text-red-600'
                    }`}>
                      {quiz.difficulty}
                    </span>
                   </div>
                </div>
                <div className="p-8">
                  <div className="text-xs font-bold text-indigo-600 uppercase mb-2 tracking-widest">{quiz.category}</div>
                  <h3 className="text-2xl font-bold mb-3 group-hover:text-indigo-600 transition-colors">{quiz.title}</h3>
                  <p className="text-slate-500 mb-6 line-clamp-2 leading-relaxed">{quiz.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-400">{quiz.questions.length} Questions</span>
                    <Link 
                      to={`/play/${quiz.id}`}
                      className="p-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all active:scale-95"
                    >
                      <Play className="w-5 h-5 fill-current" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-slate-200 pt-16">
        <div className="p-6">
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4">
            <Rocket className="w-6 h-6 text-indigo-600" />
          </div>
          <h4 className="font-bold text-lg mb-2">Local Persistence</h4>
          <p className="text-slate-500 text-sm">All data stays on your machine. No accounts, no cloud, just privacy.</p>
        </div>
        <div className="p-6">
          <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-4">
            <Sparkles className="w-6 h-6 text-purple-600" />
          </div>
          <h4 className="font-bold text-lg mb-2">AI Assisted</h4>
          <p className="text-slate-500 text-sm">Generate questions and explanations instantly with Gemini AI support.</p>
        </div>
        <div className="p-6">
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center mb-4">
            <Trophy className="w-6 h-6 text-amber-600" />
          </div>
          <h4 className="font-bold text-lg mb-2">Interactive Hall of Fame</h4>
          <p className="text-slate-500 text-sm">Real-time local leaderboard with celebratory effects for top scores.</p>
        </div>
      </div>
    </div>
  );
}

const App: React.FC = () => {
  const [quizzes, setQuizzes] = useLocalStorage<Quiz[]>('quizzes', []);

  // Initialize with some demo data if empty
  useEffect(() => {
    if (quizzes.length === 0) {
      const demoQuiz: Quiz = {
        id: 'demo-1',
        title: 'General Trivia Challenge',
        description: 'A mix of history, science, and pop culture to get you started.',
        category: 'General Knowledge',
        difficulty: Difficulty.MEDIUM,
        createdAt: Date.now(),
        questions: [
          {
            id: 'q1',
            type: QuestionType.MCQ,
            text: 'Which planet is known as the Red Planet?',
            options: ['Earth', 'Mars', 'Jupiter', 'Venus'],
            correctAnswer: 'Mars',
            points: 1,
            timeLimit: 15,
            explanation: 'Mars is known as the Red Planet due to iron oxide (rust) on its surface.'
          },
          {
            id: 'q2',
            type: QuestionType.TRUE_FALSE,
            text: 'The Great Wall of China is visible from space with the naked eye.',
            correctAnswer: 'False',
            points: 1,
            timeLimit: 10,
            explanation: 'Actually, it is not visible to the human eye from low Earth orbit without magnification.'
          },
          {
            id: 'q3',
            type: QuestionType.SHORT_ANSWER,
            text: 'What is the chemical symbol for Gold?',
            correctAnswer: 'Au',
            points: 2,
            timeLimit: 20,
            explanation: 'Au comes from the Latin word for gold, "aurum".'
          }
        ]
      };
      setQuizzes([demoQuiz]);
    }
  }, []);

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/admin" element={<QuizPortal />} />
            <Route path="/play/:quizId" element={<QuizPlayer />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
          </Routes>
        </main>
        <footer className="py-12 border-t border-slate-200 text-center">
          <div className="text-slate-400 text-sm">
            © {new Date().getFullYear()} QuizMaster Pro. All data is stored locally.
          </div>
        </footer>
      </div>
    </HashRouter>
  );
};

export default App;
