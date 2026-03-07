import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface GuestQuiz {
  id: string;
  title: string;
  description: string;
  created_at?: string;
}

interface QuestionForm {
  quiz_id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
}

const GuestQuiz = () => {
  const [quizzes, setQuizzes] = useState<GuestQuiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Create quiz form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // Add single question
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [questionForm, setQuestionForm] = useState<QuestionForm>({
    quiz_id: '',
    question_text: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_option: '',
  });
  const [questionSubmitting, setQuestionSubmitting] = useState(false);

  // Bulk upload
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [bulkQuizId, setBulkQuizId] = useState<string>('');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [bulkSubmitting, setBulkSubmitting] = useState(false);

  // Search
  const [searchQuizId, setSearchQuizId] = useState('');

  const API_BASE = 'http://192.168.0.143:10000/sub-admin/guest-quiz/';

  const getAuthHeaders = () => {
    const token = localStorage.getItem('access_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE, { headers: getAuthHeaders() });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setQuizzes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error('Title and description required');
      return;
    }
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), description: description.trim() }),
      });
      if (!res.ok) throw new Error('Create failed');
      toast.success('Quiz created');
      setTitle('');
      setDescription('');
      setShowCreateForm(false);
      fetchQuizzes();
    } catch (err) {
      toast.error('Failed to create quiz');
    }
  };

  const handleDelete = async (id: string, quizTitle: string) => {
    if (!window.confirm(`Delete "${quizTitle}"?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`${API_BASE}${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error('Delete failed');
      toast.success('Deleted');
      fetchQuizzes();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  const handleQuestionChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setQuestionForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionForm.quiz_id) {
      toast.error('Select quiz');
      return;
    }
    if (!questionForm.question_text.trim() || !questionForm.option_a.trim() || !questionForm.option_b.trim()) {
      toast.error('Question and options A & B required');
      return;
    }
    if (!['a','b','c','d'].includes(questionForm.correct_option.toLowerCase())) {
      toast.error('Select correct option (a/b/c/d)');
      return;
    }

    setQuestionSubmitting(true);
    try {
      const payload = {
        quiz_id: Number(questionForm.quiz_id),
        question_text: questionForm.question_text.trim(),
        option_a: questionForm.option_a.trim(),
        option_b: questionForm.option_b.trim(),
        option_c: questionForm.option_c.trim(),
        option_d: questionForm.option_d.trim(),
        correct_option: questionForm.correct_option.toLowerCase(),
      };

      const res = await fetch(`${API_BASE}questions`, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Add question failed');
      toast.success('Question added');
      setShowAddQuestion(false);
      setQuestionForm({
        quiz_id: '',
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: '',
      });
    } catch {
      toast.error('Failed to add question');
    } finally {
      setQuestionSubmitting(false);
    }
  };

  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkQuizId) {
      toast.error('Select quiz');
      return;
    }
    if (!csvFile) {
      toast.error('Select CSV file');
      return;
    }

    setBulkSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('file', csvFile);

      const res = await fetch(`${API_BASE}upload-mcq-csv`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: formData,
      });

      if (!res.ok) throw new Error('Upload failed');
      const result = await res.json();
      toast.success(result.message || 'Questions uploaded');
      setShowBulkUpload(false);
      setCsvFile(null);
      setBulkQuizId('');
      fetchQuizzes();
    } catch {
      toast.error('Bulk upload failed');
    } finally {
      setBulkSubmitting(false);
    }
  };

  const handleSearch = () => {
    if (!searchQuizId.trim()) return fetchQuizzes();
    const filtered = quizzes.filter(q =>
      String(q.id).toLowerCase().includes(searchQuizId.toLowerCase())
    );
    setQuizzes(filtered);
  };

  const handleClear = () => {
    setSearchQuizId('');
    fetchQuizzes();
  };

  useEffect(() => {
    fetchQuizzes();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header & Action Buttons */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Guest Quizzes</h1>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Create Quiz
            </Button>
            <Button
              onClick={() => setShowAddQuestion(!showAddQuestion)}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              Add Question
            </Button>
            <Button
              onClick={() => setShowBulkUpload(!showBulkUpload)}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              Bulk Upload
            </Button>
          </div>
        </div>

        {/* Toggle Forms */}
        {showCreateForm && (
          <Card className="mb-8 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle>Create New Quiz</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateQuiz} className="space-y-5">
                <div>
                  <Label>Title *</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Quiz title"
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short description"
                    rows={3}
                  />
                </div>
                <div className="flex gap-3">
                  <Button type="submit" className="bg-green-600 hover:bg-green-700">
                    Save
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {showAddQuestion && (
          <Card className="mb-8 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle>Add New Question</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddQuestion} className="space-y-5">
                {/* ... same form content as before ... */}
                <div>
                  <Label>Select Quiz *</Label>
                  <Select
                    value={String(questionForm.quiz_id)}
                    onValueChange={(v) => setQuestionForm(prev => ({ ...prev, quiz_id: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose quiz..." />
                    </SelectTrigger>
                    <SelectContent>
                      {quizzes.map(q => (
                        <SelectItem key={q.id} value={String(q.id)}>
                          {q.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Question *</Label>
                  <Textarea
                    name="question_text"
                    value={questionForm.question_text}
                    onChange={handleQuestionChange}
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Option A *</Label>
                    <Input name="option_a" value={questionForm.option_a} onChange={handleQuestionChange} />
                  </div>
                  <div>
                    <Label>Option B *</Label>
                    <Input name="option_b" value={questionForm.option_b} onChange={handleQuestionChange} />
                  </div>
                  <div>
                    <Label>Option C</Label>
                    <Input name="option_c" value={questionForm.option_c} onChange={handleQuestionChange} />
                  </div>
                  <div>
                    <Label>Option D</Label>
                    <Input name="option_d" value={questionForm.option_d} onChange={handleQuestionChange} />
                  </div>
                </div>

                <div>
                  <Label>Correct Option *</Label>
                  <div className="flex gap-2 flex-wrap">
                    {['a','b','c','d'].map(opt => (
                      <Button
                        key={opt}
                        type="button"
                        variant={questionForm.correct_option === opt ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setQuestionForm(prev => ({ ...prev, correct_option: opt }))}
                      >
                        {opt.toUpperCase()}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    type="submit"
                    disabled={questionSubmitting}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {questionSubmitting ? 'Adding...' : 'Add Question'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAddQuestion(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {showBulkUpload && (
          <Card className="mb-8 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle>Bulk Upload Questions (CSV)</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleBulkUpload} className="space-y-5">
                <div>
                  <Label>Select Quiz *</Label>
                  <Select value={bulkQuizId} onValueChange={setBulkQuizId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose quiz..." />
                    </SelectTrigger>
                    <SelectContent>
                      {quizzes.map(q => (
                        <SelectItem key={q.id} value={q.id}>
                          {q.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>CSV File *</Label>
                  <Input
                    type="file"
                    accept=".csv"
                    onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Columns: question,option_a,option_b,option_c,option_d,correct_option
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    type="submit"
                    disabled={bulkSubmitting || !bulkQuizId || !csvFile}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    {bulkSubmitting ? 'Uploading...' : 'Upload CSV'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowBulkUpload(false);
                      setCsvFile(null);
                      setBulkQuizId('');
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Search Bar */}
        <div className="mb-6 bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[260px]">
              <Label className="mb-2 block">Search by Quiz ID</Label>
              <Input
                placeholder="Enter Quiz ID"
                value={searchQuizId}
                onChange={(e) => setSearchQuizId(e.target.value)}
                className="max-w-md"
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleSearch}
                className="bg-black text-white hover:bg-black/90 px-8"
              >
                Search
              </Button>
              <Button
                variant="destructive"
                onClick={handleClear}
                className="px-8"
              >
                Clear
              </Button>
            </div>
          </div>
        </div>

        {/* Quiz List Table */}
        <div className="bg-white rounded-lg shadow border overflow-hidden">
          <div className="px-6 py-4 border-b bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-800">Guest Quiz List</h2>
          </div>

          {loading ? (
            <div className="py-16 flex justify-center">
              <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
            </div>
          ) : quizzes.length === 0 ? (
            <div className="py-16 text-center text-gray-500">
              No guest quizzes found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="w-24 pl-6">ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="w-32 text-right pr-6">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quizzes.map((quiz) => (
                  <TableRow key={quiz.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium pl-6">{quiz.id}</TableCell>
                    <TableCell className="font-medium">{quiz.title}</TableCell>
                    <TableCell className="text-gray-600">
                      {quiz.description || '—'}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(quiz.id, quiz.title)}
                        disabled={deletingId === quiz.id}
                      >
                        {deletingId === quiz.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          'Delete'
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuestQuiz;