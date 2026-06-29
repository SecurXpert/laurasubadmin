import { useState, useRef, ChangeEvent, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileText, ListOrdered, Info, Tag, Search } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { useSearchParams } from 'react-router-dom';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { AlertCircle, Upload, Loader2, PlusCircle, FileUp, Trash2, Plus, ArrowLeft } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from 'sonner';

// ─── Config ────────────────────────────────────────────────────────────────
const getAccessToken = () => localStorage.getItem('access_token');
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://lauratek.in:8000';

// ─── Types ─────────────────────────────────────────────────────────────────
interface Question {
  id: number;
  quiz_id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  file_url?: string | null;
  correct_option: string;
}

interface Quiz {
  id: number;
  title: string;
  course_id?: number;
}

interface QuestionFormData {
  quiz_id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
  trainer_id: string;
  integer_id?: string;
}



// ─── Main Component ────────────────────────────────────────────────────────
export default function QuestionBank() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams(); // ✅ correct place


  useEffect(() => {
    const quizIdFromURL = searchParams.get('quiz_id');
    if (quizIdFromURL) {
      setFormData(prev => ({ ...prev, quiz_id: quizIdFromURL }));
    }
  }, [searchParams]);
  const bulkFileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<QuestionFormData>({
    quiz_id: '',
    question_text: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_option: '',
    trainer_id: '',
    integer_id: '',
  });

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [quizFetchLoading, setQuizFetchLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [showBulkForm, setShowBulkForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [bulkQuizId, setBulkQuizId] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(null);

  const isInEditMode = showAddForm || showBulkForm;

  // Shuffle function
  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Fetch quizzes
  useEffect(() => {
    const fetchQuizzes = async () => {
      setQuizFetchLoading(true);
      const token = getAccessToken();
      if (!token) {
        toast.error('Please log in to view quizzes');
        navigate('/login');
        return;
      }

      try {
        const res = await fetch(`${API_BASE_URL}/admin/quizzes`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        });

        if (!res.ok) throw new Error(`Failed (${res.status})`);

        const data = await res.json();
        const quizList = Array.isArray(data) ? data : data.quizzes ?? data.data ?? [];
        const formatted = quizList
          .filter((item: any) => item?.id)
          .map((item: any) => ({
            id: Number(item.id),
            title: item.title || item.quiz_title || item.name || `Quiz #${item.id}`,
            course_id: item.course_id,
          }));

        setQuizzes(formatted);
      } catch (err: any) {
        setError(err.message || 'Could not load quizzes');
        toast.error(err.message || 'Could not load quizzes');
      } finally {
        setQuizFetchLoading(false);
      }
    };

    fetchQuizzes();
  }, [navigate]);

  // Fetch questions
  useEffect(() => {
    if (isInEditMode || !formData.quiz_id) {
      setQuestions([]);
      setSelectedQuestion(null);
      return;
    }

    const fetchQuestions = async () => {
      setFetchLoading(true);
      const token = getAccessToken();
      if (!token) return;

      try {
        const res = await fetch(`${API_BASE_URL}/subadmin/quiz-view/${formData.quiz_id}`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        });

        if (!res.ok) throw new Error('Failed to fetch questions');

        const data: Question[] = await res.json();
        const shuffledData = shuffleArray(data);
        setQuestions(shuffledData);
        setSelectedQuestion(shuffledData.length > 0 ? shuffledData[0] : null);
      } catch (err: any) {
        toast.error(err.message || 'Could not load questions');
        setQuestions([]);
      } finally {
        setFetchLoading(false);
      }
    };

    fetchQuestions();
  }, [formData.quiz_id, isInEditMode]);

  // Handlers
  const handleTextChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: keyof QuestionFormData) => (value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData((prev) => ({
      ...prev,
      question_text: '',
      option_a: '',
      option_b: '',
      option_c: '',
      option_d: '',
      correct_option: '',
      integer_id: '',
      trainer_id: '',
    }));
    setIsEditing(false);
    setEditingQuestionId(null);
  };

  const handleEditClick = () => {
    if (!selectedQuestion) return;
    setFormData({
      quiz_id: selectedQuestion.quiz_id.toString(),
      question_text: selectedQuestion.question_text,
      option_a: selectedQuestion.option_a,
      option_b: selectedQuestion.option_b,
      option_c: selectedQuestion.option_c,
      option_d: selectedQuestion.option_d,
      correct_option: selectedQuestion.correct_option,
      trainer_id: '',
      integer_id: '',
    });
    setEditingQuestionId(selectedQuestion.id);
    setIsEditing(true);
    setShowAddForm(true);
  };

  const handleDeleteClick = async () => {
    if (!selectedQuestion) return;
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    
    setLoading(true);
    try {
      const token = getAccessToken();
      if (!token) {
        toast.error('No authentication token');
        navigate('/login');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/subadmin/questions/${selectedQuestion.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete question');
      }

      toast.success('Question deleted successfully!');
      setQuestions((prev) => prev.filter((q) => q.id !== selectedQuestion.id));
      setSelectedQuestion(null);
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete question');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !formData.quiz_id.trim() ||
      !formData.question_text.trim() ||
      !formData.option_a.trim() ||
      !formData.option_b.trim() ||
      !formData.option_c.trim() ||
      !formData.option_d.trim() ||
      !formData.correct_option ||
      (!isEditing && !formData.trainer_id.trim())
    ) {
      toast.error('Please fill all required fields');
      return;
    }

    const correct = formData.correct_option.toLowerCase().trim();
    if (!['a', 'b', 'c', 'd'].includes(correct)) {
      toast.error('Correct option must be A, B, C or D');
      return;
    }

    setLoading(true);

    try {
      const token = getAccessToken();
      if (!token) {
        toast.error('No authentication token');
        navigate('/login');
        return;
      }

      const url = isEditing 
        ? `${API_BASE_URL}/subadmin/questions/${editingQuestionId}`
        : `${API_BASE_URL}/subadmin/questions`;

      let response;
      if (isEditing) {
        // Use JSON for PUT by default, but if backend expects FormData we can switch to it. 
        // For standard REST APIs, JSON is typically accepted for PUT.
        response = await fetch(url, {
          method: 'PUT',
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            quiz_id: Number(formData.quiz_id),
            question_text: formData.question_text.trim(),
            option_a: formData.option_a.trim(),
            option_b: formData.option_b.trim(),
            option_c: formData.option_c.trim(),
            option_d: formData.option_d.trim(),
            correct_option: correct
          }),
        });
      } else {
        const payload = new FormData();
        payload.append('quiz_id', formData.quiz_id.trim());
        payload.append('question_text', formData.question_text.trim());
        payload.append('option_a', formData.option_a.trim());
        payload.append('option_b', formData.option_b.trim());
        payload.append('option_c', formData.option_c.trim());
        payload.append('option_d', formData.option_d.trim());
        payload.append('correct_option', correct);
        payload.append('trainer_id', formData.trainer_id.trim());
        if (formData.integer_id?.trim()) payload.append('integer_id', formData.integer_id.trim());

        response = await fetch(url, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: payload,
        });
      }

      const result = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(result.message || (isEditing ? 'Failed to update question' : 'Failed to add question'));

      toast.success(isEditing ? 'Question updated successfully!' : 'Question added successfully!');
      
      // Update local state if editing
      if (isEditing && editingQuestionId) {
        const updatedQuestion = {
          ...selectedQuestion,
          question_text: formData.question_text.trim(),
          option_a: formData.option_a.trim(),
          option_b: formData.option_b.trim(),
          option_c: formData.option_c.trim(),
          option_d: formData.option_d.trim(),
          correct_option: correct
        } as Question;
        setQuestions(prev => prev.map(q => q.id === editingQuestionId ? updatedQuestion : q));
        setSelectedQuestion(updatedQuestion);
      }

      resetForm();
      setShowAddForm(false);
    } catch (err: any) {
      toast.error(err.message || 'Failed to add question');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAdd = () => {
    resetForm();
    setShowAddForm(false);
  };

  // Bulk Upload (unchanged)
  const handleBulkFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected || !selected.name.toLowerCase().endsWith('.csv')) {
      toast.error('Please select a .csv file');
      return;
    }
    setBulkFile(selected);
  };

  const handleBulkUpload = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!bulkQuizId || !bulkFile) {
      toast.error(!bulkQuizId ? 'Please select a quiz' : 'Please choose a CSV file');
      return;
    }

    setLoading(true);
    try {
      const payload = new FormData();
      payload.append('quiz_id', bulkQuizId);
      payload.append('file', bulkFile);

      const token = getAccessToken();
      if (!token) {
        toast.error('No authentication token');
        navigate('/login');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/subadmin/upload-mcq-csv`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: payload,
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Upload failed');

      toast.success('Bulk upload successful!');
      setBulkFile(null);
      setBulkQuizId('');
      if (bulkFileInputRef.current) bulkFileInputRef.current.value = '';
      setShowBulkForm(false);
      if (formData.quiz_id === bulkQuizId) window.location.reload();
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload CSV');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBulk = () => {
    setShowBulkForm(false);
    setBulkFile(null);
    setBulkQuizId('');
    if (bulkFileInputRef.current) bulkFileInputRef.current.value = '';
  };

  const filteredQuestions = questions.filter((q) =>
    q.question_text.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {!showAddForm ? (
        <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Question Bank</h1>
          <p className="text-muted-foreground">Manage and preview your questions</p>
        </div>

        <div className="flex gap-4">
          <Button
            variant="outline"
            className="flex items-center gap-2 text-[#3B82F6] border-[#3B82F6] hover:bg-blue-50 h-[45px] px-6 rounded-xl font-medium bg-white"
            onClick={() => setShowBulkForm(true)}
          >
            <Upload className="w-4 h-4" />
            Bulk Upload CSV
          </Button>
          <Button
            className="flex items-center gap-2 text-white h-[45px] px-6 rounded-xl font-medium transition-opacity hover:opacity-90 border-none"
            style={{ 
              background: 'linear-gradient(to right, #6366F1, #8B5CF6)',
              boxShadow: '0px 5.4px 8.1px -5.4px #AD46FF40, 0px 13.49px 20.24px -4.05px #AD46FF40' 
            }}
            onClick={() => setShowAddForm(true)}
          >
            <Plus className="w-4 h-4" />
            Add Question
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Main Layout - List + Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Panel */}
        <div className="lg:col-span-5">
          <div className="flex items-center gap-4 mb-6 h-10">
            <Label className="text-gray-500 font-medium whitespace-nowrap text-[15px]">Filter by Quiz:</Label>
            
            <Select
              value={formData.quiz_id}
              onValueChange={(val) => setFormData((prev) => ({ ...prev, quiz_id: val }))}
              disabled={quizFetchLoading}
            >
              <SelectTrigger className="w-[200px] bg-white border-gray-200 rounded-xl h-10 text-[15px] font-medium text-gray-700">
                <SelectValue placeholder="All Quizzes" />
              </SelectTrigger>
              <SelectContent>
                {quizzes.map((quiz) => (
                  <SelectItem key={quiz.id} value={quiz.id.toString()}>
                    {quiz.title} {quiz.course_id ? `(Course ${quiz.course_id})` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <span className="text-[15px] text-gray-500 whitespace-nowrap font-medium">
              {filteredQuestions.length} questions
            </span>
          </div>

          <div 
            className="flex flex-col"
            style={{
              width: '100%',
              maxWidth: '562.91px',
              height: '765.03px',
              gap: '21.59px',
              opacity: 1
            }}
          >
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search questions..."
                className="pl-9 bg-white border-gray-200 rounded-xl py-6"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex-1 overflow-y-auto pr-2 pb-4">
            {fetchLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : questions.length === 0 ? (
              <Card className="p-12 text-center text-muted-foreground bg-gray-50/50 border-dashed">
                Select a quiz to view questions
              </Card>
            ) : (
              <div className="bg-white rounded-[20px] shadow-sm ring-1 ring-gray-100 overflow-hidden">
                {filteredQuestions.map((q) => (
                  <div
                    key={q.id}
                    className={`cursor-pointer transition-all p-5 border-b border-gray-100 last:border-b-0 ${
                      selectedQuestion?.id === q.id 
                        ? 'bg-gradient-to-r from-[#EFF6FF] to-[#FAF5FF]' 
                        : 'bg-white hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedQuestion(q)}
                  >
                    <p className="line-clamp-2 font-medium text-[15px] text-gray-900">{q.question_text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          </div>
        </div>

        {/* Right Panel - Preview */}
        <div className="lg:col-span-7 pt-[64px]">
          {selectedQuestion ? (
            <Card className="border-none shadow-sm ring-1 ring-gray-100 rounded-2xl p-4 sm:p-6 bg-white">
              <CardHeader className="px-0 pt-0 pb-6">
                <CardTitle className="text-2xl sm:text-[26px] font-bold leading-tight text-gray-900">{selectedQuestion.question_text}</CardTitle>
              </CardHeader>
              <CardContent className="px-0 pb-0 space-y-6">
                <div>
                  <p className="text-sm text-gray-500 mb-4 font-medium">Answer Options:</p>
                  <div className="space-y-3">
                    {['A', 'B', 'C', 'D'].map((letter, i) => {
                      const optionKey = `option_${letter.toLowerCase()}` as keyof Question;
                      const optionText = selectedQuestion[optionKey] as string;

                      const isCorrect =
                        selectedQuestion?.correct_option?.toLowerCase() === letter.toLowerCase();

                      return (
                        <div
                          key={i}
                          className={`p-4 sm:p-5 rounded-2xl border flex justify-between items-center transition
              ${isCorrect
                              ? 'bg-[#F2FBF5] border-[#B7E4C7]'
                              : 'bg-[#F8F9FA] border-transparent'
                            }`}
                        >
                          <div className="flex items-center gap-4">
                            {/* LETTER BADGE */}
                            <div
                              className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-semibold shrink-0
                  ${isCorrect
                                  ? 'bg-[#22C55E] text-white'
                                  : 'bg-white text-gray-400 ring-1 ring-gray-200 shadow-sm'
                                }`}
                            >
                              {letter}
                            </div>

                            {/* TEXT */}
                            <span className={isCorrect ? "text-gray-900 font-medium text-[15px]" : "text-gray-500 font-medium text-[15px]"}>{optionText}</span>
                          </div>

                          {/* CORRECT TAG */}
                          {isCorrect && (
                            <span className="text-[#22C55E] bg-[#22C55E]/10 px-3 py-1 rounded text-xs font-semibold">
                              Correct
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-4 pt-6">
                  <Button 
                    onClick={handleEditClick}
                    className="flex-1 bg-[#6366F1] hover:bg-[#5558E3] text-white rounded-xl py-6 text-base font-medium transition-colors"
                    style={{ boxShadow: '0px 5.4px 8.1px -5.4px #AD46FF40, 0px 13.49px 20.24px -4.05px #AD46FF40' }}
                  >
                    Edit Question
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={handleDeleteClick}
                    disabled={loading}
                    className="text-base font-medium text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                    style={{
                      background: '#F9FAFB',
                      width: '107.95px',
                      height: '64.76px',
                      borderRadius: '18.89px',
                      opacity: 1
                    }}
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="h-full flex items-center justify-center py-20 text-center text-muted-foreground border-dashed bg-gray-50/50">
              Select a question from the left to preview
            </Card>
          )}
        </div>
      </div>
        </>
      ) : (
        <div className="w-full flex flex-col space-y-6 pb-12">
          {/* ====================== FULL PAGE ADD QUESTION ====================== */}
          <Button variant="ghost" onClick={handleCancelAdd} className="w-fit text-muted-foreground hover:text-gray-900 mb-2 -ml-4">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Questions
          </Button>

          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">{isEditing ? 'Edit Question' : 'Add Question'}</h2>
              <p className="text-muted-foreground mt-1">{isEditing ? 'Update your question details' : 'Create a new question for guest quizzes'}</p>
            </div>
            <div className="flex gap-4">
              <Button variant="ghost" onClick={handleCancelAdd} className="text-gray-500 font-medium h-[45px] px-6">Cancel</Button>
              <Button
                type="submit"
                form="add-question-form"
                className="flex items-center gap-2 text-white h-[45px] px-6 rounded-xl font-medium transition-opacity hover:opacity-90 border-none"
                style={{ 
                  background: 'linear-gradient(to right, #6366F1, #8B5CF6)',
                  boxShadow: '0px 5.4px 8.1px -5.4px #AD46FF40, 0px 13.49px 20.24px -4.05px #AD46FF40' 
                }}
                disabled={loading}
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? 'Update Question' : 'Save Question'}
              </Button>
            </div>
          </div>

          <form id="add-question-form" onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                  {/* Left Column - Question Details */}
                  <div className="lg:col-span-3 space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <FileText className="w-4 h-4 text-blue-600" />
                          </div>
                          Question Details
                        </CardTitle>
                        <CardDescription>Question text and type</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div>
                          <Label>Select Quiz *</Label>
                          <Select value={formData.quiz_id} onValueChange={handleSelectChange('quiz_id')}>
                            <SelectTrigger className="mt-1.5">
                              <SelectValue placeholder="Select Quiz" />
                            </SelectTrigger>
                            <SelectContent>
                              {quizzes.map((q) => (
                                <SelectItem key={q.id} value={q.id.toString()}>{q.title}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <input
                          type="hidden"
                          name="trainer_id"
                          value={formData.trainer_id}
                          onChange={handleTextChange}
                        />

                        {!isEditing && (
                          <div className="pt-4">
                            <Label>Trainer ID *</Label>
                            <Input
                              type="number"
                              name="trainer_id"
                              value={formData.trainer_id}
                              onChange={handleTextChange}
                              placeholder="Enter Trainer ID"
                              required={!isEditing}
                              className="max-w-xs"
                            />
                          </div>
                        )}

                        <div>
                          <Label>Question *</Label>
                          <Textarea
                            name="question_text"
                            value={formData.question_text}
                            onChange={handleTextChange}
                            placeholder="Enter your question here..."
                            rows={5}
                            className="mt-1.5"
                            required
                          />
                        </div>


                      </CardContent>
                    </Card>

                    {/* Answer Options Section */}
                    <Card>
                      <CardHeader>
                        <div className="flex justify-between items-center">
                          <CardTitle className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                              <ListOrdered className="w-4 h-4 text-purple-600" />
                            </div>
                            Answer Options
                          </CardTitle>
                          <Button type="button" variant="outline" size="sm">
                            + Add Option
                          </Button>
                        </div>
                        <CardDescription>Provide multiple choice answers</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {(['a', 'b', 'c', 'd'] as const).map((letter) => (
                          <div key={letter} className="flex items-center gap-4 bg-gray-50 p-4 rounded-xl">
                            <div className="font-semibold w-6 text-center">{letter.toUpperCase()}</div>
                            <Input
                              name={`option_${letter}`}
                              value={formData[`option_${letter}`]}
                              onChange={handleTextChange}
                              placeholder={`Option ${letter.toUpperCase()}`}
                              className="flex-1"
                              required
                            />
                            <div className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="correct_option"
                                value={letter}
                                checked={formData.correct_option === letter}
                                onChange={(e) => handleSelectChange('correct_option')(e.target.value)}
                                className="w-5 h-5 accent-purple-600"
                              />
                              <Button type="button" variant="ghost" size="icon" className="text-red-500">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <span className="text-blue-600">•</span>
                          Select the radio button to mark the correct answer
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Right Column - Question Info */}
                  <div className="lg:col-span-2">
                    <Card className="sticky top-8">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Info className="w-4 h-4 text-purple-600" />
                          </div>
                          Question Info
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div>
                          <Label>Type</Label>
                          <div className="mt-1.5 px-4 py-2 bg-gray-100 rounded-lg text-sm">Multiple Choice</div>
                        </div>
                        <div>
                          <Label>Options</Label>
                          <div className="mt-1.5 px-4 py-2 bg-gray-100 rounded-lg text-sm">4</div>
                        </div>
                        <div>
                          <Label>Correct Answer</Label>
                          <div className="mt-1.5 px-4 py-2 bg-gray-100 rounded-lg text-sm">
                            {formData.correct_option ? formData.correct_option.toUpperCase() : '—'}
                          </div>
                        </div>

                        <div className="pt-4 border-t">
                          <p className="text-sm font-medium mb-3">Quick Tips:</p>
                          <ul className="space-y-2 text-xs text-muted-foreground">
                            <li>✓ Keep questions clear and concise</li>
                            <li>✓ Ensure only one correct answer</li>
                            <li>✓ Avoid ambiguous wording</li>
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>


              </form>
        </div>
      )}

      {/* Bulk Upload Modal (unchanged) */}
      {showBulkForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Bulk Upload CSV</CardTitle>
              <CardDescription>Upload multiple MCQs using CSV file</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleBulkUpload} className="space-y-6">
                <div>
                  <Label>Select Quiz *</Label>
                  <Select value={bulkQuizId} onValueChange={setBulkQuizId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose quiz" />
                    </SelectTrigger>
                    <SelectContent>
                      {quizzes.map((q) => (
                        <SelectItem key={q.id} value={q.id.toString()}>{q.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Upload CSV File *</Label>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => bulkFileInputRef.current?.click()}
                    className="w-full mt-2 gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Choose CSV File
                  </Button>
                  <input
                    ref={bulkFileInputRef}
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={handleBulkFileChange}
                  />
                  {bulkFile && <p className="text-sm text-green-600 mt-2">Selected: {bulkFile.name}</p>}
                </div>

                <div className="flex gap-4 pt-4">
                  <Button type="submit" disabled={loading} className="flex-1">
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Upload Questions
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCancelBulk} disabled={loading}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}