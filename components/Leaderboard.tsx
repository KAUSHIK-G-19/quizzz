
import React, { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Quiz, QuizResult } from '../types';
import { Trophy, Clock, Target, Calendar, Trash2, Search } from 'lucide-react';

const Leaderboard: React.FC = () => {
  const [quizzes] = useLocalStorage<Quiz[]>('quizzes', []);
  const [results, setResults] = useLocalStorage<QuizResult[]>('results', []);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedQuizId, setSelectedQuizId] = useState<string>('all');

  const filteredResults = results
    .filter(r => {
      const matchQuiz = selectedQuizId === 'all' || r.quizId === selectedQuizId;
      const matchSearch = r.playerName.toLowerCase().includes(searchTerm.toLowerCase());
      return matchQuiz && matchSearch;
    })
    .sort((a, b) => b.score - a.score || a.timeTaken - b.timeTaken);

  const clearLeaderboard = () => {
    if (confirm("Are you sure you want to clear all history? This cannot be undone.")) {
      setResults([]);
    }
  };

  const getQuizTitle = (id: string) => quizzes.find(q => q.id === id)?.title || 'Deleted Quiz';

  return (
    <div className="max-w-6xl mx-auto p-4 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 flex items-center">
            <Trophy className="w-8 h-8 mr-3 text-yellow-500" />
            Hall of Fame
          </h2>
          <p className="text-slate-500">Local record of all-time top performers</p>
        </div>
        <button 
          onClick={clearLeaderboard}
          className="flex items-center px-4 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
        >
          <Trash2 className="w-4 h-4 mr-2" /> Clear History
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-3">Filter by Quiz</label>
            <select 
              value={selectedQuizId}
              onChange={e => setSelectedQuizId(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Quizzes</option>
              {quizzes.map(q => <option key={q.id} value={q.id}>{q.title}</option>)}
            </select>

            <label className="block text-xs font-bold text-slate-500 uppercase mt-6 mb-3">Search Player</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                placeholder="Name..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Rank</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Player</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Quiz</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Score</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Accuracy</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredResults.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                      No results recorded yet.
                    </td>
                  </tr>
                ) : (
                  filteredResults.map((res, idx) => (
                    <tr key={res.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                          idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                          idx === 1 ? 'bg-slate-200 text-slate-700' :
                          idx === 2 ? 'bg-amber-100 text-amber-700' :
                          'text-slate-400'
                        }`}>
                          {idx + 1}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900">{res.playerName}</div>
                        <div className="text-xs text-slate-400 flex items-center mt-0.5">
                          <Calendar className="w-3 h-3 mr-1" />
                          {new Date(res.date).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {getQuizTitle(res.quizId)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center text-indigo-600 font-bold">
                          {res.score}
                          <span className="text-slate-300 text-xs font-normal ml-1">/ {res.totalPossible}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-16 bg-slate-100 h-1.5 rounded-full mr-2 overflow-hidden">
                            <div className="h-full bg-green-500" style={{ width: `${res.accuracy}%` }} />
                          </div>
                          <span className="text-xs font-bold text-slate-600">{res.accuracy}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500 flex items-center pt-6">
                        <Clock className="w-3 h-3 mr-1" />
                        {res.timeTaken}s
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
