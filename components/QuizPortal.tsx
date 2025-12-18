
import React, { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Quiz, Question, QuestionType, Difficulty } from '../types';
import { Plus, Trash2, Edit2, Save, X, ChevronRight, FileJson, Download, Upload, Wand2, Loader2 } from 'lucide-react';
import { suggestQuestions } from '../services/geminiService';

const QuizPortal: React.FC = () => {
  const [quizzes, setQuizzes] = useLocalStorage<Quiz[]>('quizzes', []);
  const [isEditing, setIsEditing] = useState<string | null>(null); // quizId or 'new'
  const [activeQuiz, setActiveQuiz] = useState<Partial<Quiz>>({
    id: '',
    title: '',
    description: '',
    category: '',
    difficulty: Difficulty.EASY,
    questions: []
  });
  const [isAiLoading, setIsAiLoading] = useState(false);

  const startNewQuiz = () => {
    setActiveQuiz({
      id: crypto.randomUUID(),
      title: '',
      description: '',
      category: '',
      difficulty: Difficulty.EASY,
      questions: [],
      createdAt: Date.now()
    });
    setIsEditing('new');
  };

  const handleSaveQuiz = () => {
    if (!activeQuiz.title || activeQuiz.questions?.length === 0) {
      alert("Please provide a title and at least one question.");
      return;
    }

    const updatedQuizzes = isEditing === 'new' 
      ? [...quizzes, activeQuiz as Quiz]
      : quizzes.map(q => q.id === activeQuiz.id ? (activeQuiz as Quiz) : q);
    
    setQuizzes(updatedQuizzes);
    setIsEditing(null);
  };

  const handleDeleteQuiz = (id: string) => {
    if (confirm("Are you sure you want to delete this quiz?")) {
      setQuizzes(quizzes.filter(q => q.id !== id));
    }
  };

  const addQuestion = () => {
    const newQuestion: Question = {
      id: crypto.randomUUID(),
      type: QuestionType.MCQ,
      text: '',
      options: ['', ''],
      correctAnswer: '',
      points: 1,
      timeLimit: 30
    };
    setActiveQuiz(prev => ({
      ...prev,
      questions: [...(prev.questions || []), newQuestion]
    }));
  };

  const updateQuestion = (qId: string, updates: Partial<Question>) => {
    setActiveQuiz(prev => ({
      ...prev,
      questions: prev.questions?.map(q => q.id === qId ? { ...q, ...updates } : q)
    }));
  };

  const deleteQuestion = (qId: string) => {
    setActiveQuiz(prev => ({
      ...prev,
      questions: prev.questions?.filter(q => q.id !== qId)
    }));
  };

  const handleAiSuggest = async () => {
    if (!activeQuiz.title) {
      alert("Please enter a quiz title/topic first so AI knows what to generate!");
      return;
    }
    setIsAiLoading(true);
    try {
      const suggested = await suggestQuestions(activeQuiz.title, 3);
      const newQuestions: Question[] = suggested.map((s: any) => ({
        ...s,
        id: crypto.randomUUID(),
        options: s.options || (s.type === 'TRUE_FALSE' ? ['True', 'False'] : [])
      }));
      setActiveQuiz(prev => ({
        ...prev,
        questions: [...(prev.questions || []), ...newQuestions]
      }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiLoading(false);
    }
  };

  const exportQuizzes = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(quizzes));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "quizzes_export.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const importQuizzes = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target?.result as string);
        if (Array.isArray(imported)) {
          setQuizzes([...quizzes, ...imported]);
          alert("Quizzes imported successfully!");
        }
      } catch (err) {
        alert("Invalid JSON file.");
      }
    };
    reader.readAsText(file);
  };

  if (isEditing) {
    return (
      <div className="max-w-4xl mx-auto p-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-slate-900">
            {isEditing === 'new' ? 'Create New Quiz' : 'Edit Quiz'}
          </h2>
          <div className="flex space-x-2">
            <button 
              onClick={() => setIsEditing(null)}
              className="flex items-center px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <X className="w-4 h-4 mr-2" /> Cancel
            </button>
            <button 
              onClick={handleSaveQuiz}
              className="flex items-center px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm"
            >
              <Save className="w-4 h-4 mr-2" /> Save Quiz
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-2 space-y-4">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <label className="block text-sm font-semibold text-slate-700 mb-1">Quiz Title</label>
              <input 
                type="text" 
                value={activeQuiz.title} 
                onChange={e => setActiveQuiz({...activeQuiz, title: e.target.value})}
                placeholder="e.g., JavaScript Mastery"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              
              <label className="block text-sm font-semibold text-slate-700 mt-4 mb-1">Description</label>
              <textarea 
                value={activeQuiz.description} 
                onChange={e => setActiveQuiz({...activeQuiz, description: e.target.value})}
                placeholder="Describe what players will learn..."
                rows={2}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
              <input 
                type="text" 
                value={activeQuiz.category} 
                onChange={e => setActiveQuiz({...activeQuiz, category: e.target.value})}
                placeholder="e.g., Tech"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />

              <label className="block text-sm font-semibold text-slate-700 mt-4 mb-1">Difficulty</label>
              <select 
                value={activeQuiz.difficulty}
                onChange={e => setActiveQuiz({...activeQuiz, difficulty: e.target.value as Difficulty})}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {Object.values(Difficulty).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold">Questions ({activeQuiz.questions?.length || 0})</h3>
          <div className="flex space-x-2">
            <button 
              onClick={handleAiSuggest}
              disabled={isAiLoading}
              className="flex items-center px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 disabled:opacity-50"
            >
              {isAiLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wand2 className="w-4 h-4 mr-2" />}
              AI Suggest
            </button>
            <button 
              onClick={addQuestion}
              className="flex items-center px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Question
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {activeQuiz.questions?.map((q, idx) => (
            <div key={q.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative group">
              <button 
                onClick={() => deleteQuestion(q.id)}
                className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>

              <div className="flex items-start space-x-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  {idx + 1}
                </span>
                <div className="flex-grow space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Question Type</label>
                      <select 
                        value={q.type}
                        onChange={e => updateQuestion(q.id, { type: e.target.value as QuestionType, options: e.target.value === QuestionType.MCQ ? ['', ''] : [] })}
                        className="w-full p-2 border border-slate-200 rounded text-sm"
                      >
                        <option value={QuestionType.MCQ}>Multiple Choice</option>
                        <option value={QuestionType.TRUE_FALSE}>True / False</option>
                        <option value={QuestionType.SHORT_ANSWER}>Short Answer</option>
                      </select>
                    </div>
                    <div className="flex space-x-2">
                      <div className="flex-1">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Points</label>
                        <input 
                          type="number" 
                          value={q.points} 
                          onChange={e => updateQuestion(q.id, { points: Number(e.target.value) })}
                          className="w-full p-2 border border-slate-200 rounded text-sm"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Timer (s)</label>
                        <input 
                          type="number" 
                          value={q.timeLimit} 
                          onChange={e => updateQuestion(q.id, { timeLimit: Number(e.target.value) })}
                          className="w-full p-2 border border-slate-200 rounded text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Question Text</label>
                    <input 
                      type="text" 
                      value={q.text} 
                      onChange={e => updateQuestion(q.id, { text: e.target.value })}
                      placeholder="Enter your question here..."
                      className="w-full p-2 border border-slate-200 rounded text-sm"
                    />
                  </div>

                  {q.type === QuestionType.MCQ && (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Options (Check the correct one)</label>
                      <div className="space-y-2">
                        {q.options?.map((opt, oIdx) => (
                          <div key={oIdx} className="flex items-center space-x-2">
                            <input 
                              type="radio" 
                              name={`correct-${q.id}`} 
                              checked={q.correctAnswer === opt && opt !== ''} 
                              onChange={() => updateQuestion(q.id, { correctAnswer: opt })}
                              className="w-4 h-4 text-indigo-600"
                            />
                            <input 
                              type="text" 
                              value={opt} 
                              onChange={e => {
                                const newOpts = [...(q.options || [])];
                                newOpts[oIdx] = e.target.value;
                                updateQuestion(q.id, { options: newOpts });
                              }}
                              placeholder={`Option ${oIdx + 1}`}
                              className="flex-grow p-2 border border-slate-200 rounded text-sm"
                            />
                            {q.options && q.options.length > 2 && (
                               <button 
                                onClick={() => {
                                  const newOpts = q.options?.filter((_, i) => i !== oIdx);
                                  updateQuestion(q.id, { options: newOpts });
                                }}
                                className="text-slate-300 hover:text-red-400"
                               >
                                <X className="w-4 h-4" />
                               </button>
                            )}
                          </div>
                        ))}
                        {q.options && q.options.length < 6 && (
                          <button 
                            onClick={() => updateQuestion(q.id, { options: [...(q.options || []), ''] })}
                            className="text-xs text-indigo-600 font-semibold hover:underline"
                          >
                            + Add Option
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {q.type === QuestionType.TRUE_FALSE && (
                    <div className="flex space-x-4">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input 
                          type="radio" 
                          name={`tf-${q.id}`} 
                          checked={q.correctAnswer === 'True'} 
                          onChange={() => updateQuestion(q.id, { correctAnswer: 'True' })}
                        />
                        <span>True</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input 
                          type="radio" 
                          name={`tf-${q.id}`} 
                          checked={q.correctAnswer === 'False'} 
                          onChange={() => updateQuestion(q.id, { correctAnswer: 'False' })}
                        />
                        <span>False</span>
                      </label>
                    </div>
                  )}

                  {q.type === QuestionType.SHORT_ANSWER && (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Correct Answer</label>
                      <input 
                        type="text" 
                        value={q.correctAnswer} 
                        onChange={e => updateQuestion(q.id, { correctAnswer: e.target.value })}
                        placeholder="Expected text answer..."
                        className="w-full p-2 border border-slate-200 rounded text-sm"
                      />
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Succinct Explanation (Optional)</label>
                    <textarea 
                      value={q.explanation} 
                      onChange={e => updateQuestion(q.id, { explanation: e.target.value })}
                      placeholder="Why is this correct?"
                      rows={1}
                      className="w-full p-2 border border-slate-200 rounded text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Quiz Management</h2>
          <p className="text-slate-500">Create, edit, and manage your local quiz library</p>
        </div>
        <div className="flex items-center space-x-3">
          <label className="cursor-pointer flex items-center px-4 py-2 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
            <Upload className="w-4 h-4 mr-2" />
            Import
            <input type="file" className="hidden" accept=".json" onChange={importQuizzes} />
          </label>
          <button 
            onClick={exportQuizzes}
            className="flex items-center px-4 py-2 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
          <button 
            onClick={startNewQuiz}
            className="flex items-center px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Quiz
          </button>
        </div>
      </div>

      {quizzes.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center">
          <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileJson className="w-10 h-10 text-slate-300" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">No quizzes found</h3>
          <p className="text-slate-500 mb-6">Create your first quiz to get started, or import a library.</p>
          <button 
            onClick={startNewQuiz}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Create Your First Quiz
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map(quiz => (
            <div key={quiz.id} className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                  quiz.difficulty === Difficulty.EASY ? 'bg-green-100 text-green-700' :
                  quiz.difficulty === Difficulty.MEDIUM ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {quiz.difficulty}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(quiz.createdAt).toLocaleDateString()}
                </span>
              </div>
              <h3 className="text-xl font-bold mb-2 text-slate-900">{quiz.title}</h3>
              <p className="text-slate-500 text-sm mb-4 flex-grow line-clamp-2">{quiz.description}</p>
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                <div className="text-sm font-medium text-slate-600">
                  {quiz.questions.length} questions
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => { setActiveQuiz(quiz); setIsEditing(quiz.id); }}
                    className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => handleDeleteQuiz(quiz.id)}
                    className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuizPortal;
