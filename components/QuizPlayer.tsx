
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Quiz, QuizResult, QuestionType } from '../types';
import { Timer, CheckCircle2, XCircle, ChevronRight, Trophy, Share2, ArrowLeft } from 'lucide-react';
import { generateExplanation } from '../services/geminiService';

const QuizPlayer: React.FC = () => {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const [quizzes] = useLocalStorage<Quiz[]>('quizzes', []);
  const [results, setResults] = useLocalStorage<QuizResult[]>('results', []);
  
  const quiz = quizzes.find(q => q.id === quizId);
  
  const [playerName, setPlayerName] = useState('');
  const [gameStarted, setGameStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [isGameOver, setIsGameOver] = useState(false);
  const [startTime, setStartTime] = useState(0);

  // Fix: Using any for timerRef to avoid "Cannot find namespace 'NodeJS'" error in browser environments
  const timerRef = useRef<any>(null);

  const currentQuestion = quiz?.questions[currentQuestionIndex];

  const handleStart = () => {
    if (!playerName.trim()) return;
    setGameStarted(true);
    setStartTime(Date.now());
    if (quiz?.questions[0].timeLimit) {
      setTimeLeft(quiz.questions[0].timeLimit);
    }
  };

  const nextQuestion = useCallback(() => {
    if (!quiz) return;
    setShowFeedback(false);
    setAiExplanation(null);
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      const nextQ = quiz.questions[currentQuestionIndex + 1];
      if (nextQ.timeLimit) {
        setTimeLeft(nextQ.timeLimit);
      }
    } else {
      endGame();
    }
  }, [currentQuestionIndex, quiz]);

  const endGame = useCallback(() => {
    setIsGameOver(true);
    const totalTime = Math.floor((Date.now() - startTime) / 1000);
    const totalPossible = quiz?.questions.reduce((sum, q) => sum + q.points, 0) || 0;
    
    const newResult: QuizResult = {
      id: crypto.randomUUID(),
      quizId: quizId!,
      playerName,
      score,
      totalPossible,
      timeTaken: totalTime,
      date: Date.now(),
      accuracy: Math.round((score / totalPossible) * 100) || 0
    };

    setResults([...results, newResult]);

    // Trigger fireworks if perfect score or top result
    if (newResult.accuracy >= 90) {
      // @ts-ignore
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [quiz, score, startTime, playerName, results, setResults, quizId]);

  const handleAnswer = async (answer: string) => {
    if (showFeedback || !currentQuestion) return;

    const isCorrect = answer.toLowerCase().trim() === currentQuestion.correctAnswer.toLowerCase().trim();
    if (isCorrect) {
      setScore(prev => prev + currentQuestion.points);
    }

    setAnswers({ ...answers, [currentQuestion.id]: answer });
    setShowFeedback(true);

    if (!isCorrect && !currentQuestion.explanation) {
       const expl = await generateExplanation(currentQuestion.text, currentQuestion.correctAnswer);
       setAiExplanation(expl);
    }

    if (timerRef.current) clearInterval(timerRef.current);
  };

  useEffect(() => {
    if (gameStarted && !isGameOver && !showFeedback && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleAnswer('SKIPPED');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStarted, isGameOver, showFeedback, timeLeft]);

  if (!quiz) return <div className="p-8 text-center">Quiz not found.</div>;

  if (!gameStarted) {
    return (
      <div className="max-w-md mx-auto p-4 flex flex-col justify-center min-h-[80vh] animate-in fade-in duration-500">
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100">
          <button onClick={() => navigate('/')} className="mb-6 p-2 text-slate-400 hover:text-slate-600 transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">{quiz.title}</h2>
            <p className="text-slate-500">{quiz.description}</p>
          </div>
          
          <div className="space-y-4 mb-8">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Questions</span>
              <span className="font-bold text-slate-900">{quiz.questions.length}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Total Points</span>
              <span className="font-bold text-indigo-600">{quiz.questions.reduce((s, q) => s + q.points, 0)}</span>
            </div>
          </div>

          <label className="block text-sm font-bold text-slate-700 mb-2">Your Name</label>
          <input 
            type="text" 
            autoFocus
            value={playerName} 
            onChange={e => setPlayerName(e.target.value)}
            placeholder="Enter your name to start..."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none mb-6"
          />
          
          <button 
            disabled={!playerName.trim()}
            onClick={handleStart}
            className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 shadow-lg shadow-indigo-100 disabled:opacity-50 transition-all active:scale-95"
          >
            Start Quiz
          </button>
        </div>
      </div>
    );
  }

  if (isGameOver) {
    const accuracy = Math.round((score / quiz.questions.reduce((s, q) => s + q.points, 0)) * 100);
    return (
      <div className="max-w-md mx-auto p-4 animate-in zoom-in duration-500">
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 text-center">
          <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-10 h-10 text-indigo-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Quiz Complete!</h2>
          <p className="text-slate-500 mb-8">Amazing job, {playerName}!</p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-slate-50 p-4 rounded-2xl">
              <div className="text-2xl font-bold text-indigo-600">{score}</div>
              <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Score</div>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl">
              <div className="text-2xl font-bold text-indigo-600">{accuracy}%</div>
              <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Accuracy</div>
            </div>
          </div>

          <div className="space-y-3">
            <button 
              onClick={() => navigate('/leaderboard')}
              className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700"
            >
              View Leaderboard
            </button>
            <button 
              onClick={() => navigate('/')}
              className="w-full py-4 text-slate-600 hover:bg-slate-50 rounded-xl font-bold"
            >
              Back to Home
            </button>
          </div>
          
          <button 
            onClick={() => {
              navigator.clipboard.writeText(`I just scored ${score} on the ${quiz.title} quiz! Try to beat me!`);
              alert("Result copied to clipboard!");
            }}
            className="mt-6 flex items-center justify-center mx-auto text-sm text-indigo-600 font-bold hover:underline"
          >
            <Share2 className="w-4 h-4 mr-2" /> Share Results
          </button>
        </div>
      </div>
    );
  }

  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  return (
    <div className="max-w-2xl mx-auto p-4 mt-8">
      {/* Header / HUD */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex-grow mr-6">
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-600 transition-all duration-500" 
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </div>
        </div>
        {currentQuestion?.timeLimit && (
          <div className={`flex items-center px-4 py-2 rounded-full font-bold ${timeLeft <= 5 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-600'}`}>
            <Timer className="w-4 h-4 mr-2" />
            {timeLeft}s
          </div>
        )}
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 min-h-[300px] flex flex-col">
        <h3 className="text-2xl font-bold text-slate-900 mb-8">{currentQuestion?.text}</h3>
        
        <div className="space-y-3 flex-grow">
          {currentQuestion?.type === QuestionType.MCQ && currentQuestion.options?.map((opt, idx) => {
            const isSelected = answers[currentQuestion.id] === opt;
            const isCorrect = opt === currentQuestion.correctAnswer;
            let btnClass = "w-full p-4 rounded-xl text-left font-semibold border-2 transition-all flex justify-between items-center ";
            
            if (showFeedback) {
              if (isCorrect) btnClass += "bg-green-50 border-green-500 text-green-700";
              else if (isSelected) btnClass += "bg-red-50 border-red-500 text-red-700";
              else btnClass += "bg-slate-50 border-slate-200 text-slate-400 opacity-50";
            } else {
              btnClass += "border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 active:bg-indigo-100";
            }

            return (
              <button 
                key={idx}
                disabled={showFeedback}
                onClick={() => handleAnswer(opt)}
                className={btnClass}
              >
                <span>{opt}</span>
                {showFeedback && isCorrect && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                {showFeedback && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-600" />}
              </button>
            );
          })}

          {currentQuestion?.type === QuestionType.TRUE_FALSE && ['True', 'False'].map((opt) => {
            const isSelected = answers[currentQuestion.id] === opt;
            const isCorrect = opt === currentQuestion.correctAnswer;
            let btnClass = "w-full p-4 rounded-xl text-left font-semibold border-2 transition-all flex justify-between items-center ";
            if (showFeedback) {
              if (isCorrect) btnClass += "bg-green-50 border-green-500 text-green-700";
              else if (isSelected) btnClass += "bg-red-50 border-red-500 text-red-700";
              else btnClass += "bg-slate-50 border-slate-200 text-slate-400 opacity-50";
            } else {
              btnClass += "border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 active:bg-indigo-100";
            }
            return (
              <button 
                key={opt}
                disabled={showFeedback}
                onClick={() => handleAnswer(opt)}
                className={btnClass}
              >
                <span>{opt}</span>
                {showFeedback && isCorrect && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                {showFeedback && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-600" />}
              </button>
            );
          })}

          {currentQuestion?.type === QuestionType.SHORT_ANSWER && (
            <div className="space-y-4">
              <input 
                type="text"
                disabled={showFeedback}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAnswer(e.currentTarget.value);
                }}
                className={`w-full p-4 rounded-xl font-semibold border-2 outline-none ${showFeedback ? 'bg-slate-50 border-slate-200' : 'border-indigo-200 focus:border-indigo-500'}`}
                placeholder="Type your answer and press Enter..."
              />
              {showFeedback && (
                <div className={`p-4 rounded-xl ${answers[currentQuestion.id]?.toLowerCase() === currentQuestion.correctAnswer.toLowerCase() ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                  Correct Answer: <span className="font-bold">{currentQuestion.correctAnswer}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {showFeedback && (
          <div className="mt-8 animate-in slide-in-from-top-2 duration-300">
            {(currentQuestion?.explanation || aiExplanation) && (
              <div className="mb-6 p-4 bg-indigo-50 rounded-xl text-sm text-indigo-800 leading-relaxed border border-indigo-100">
                <span className="font-bold block mb-1">Did you know?</span>
                {currentQuestion?.explanation || aiExplanation}
              </div>
            )}
            <button 
              onClick={nextQuestion}
              className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center hover:bg-slate-800 transition-all"
            >
              {currentQuestionIndex === quiz.questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
              <ChevronRight className="w-5 h-5 ml-2" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizPlayer;
