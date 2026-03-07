import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Loader2, Plus, Trash2, BookOpen } from 'lucide-react';
import { toast } from 'sonner';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://192.168.0.143:10000';

interface Quiz {
  id: number;
  title: string;
  description: string;
  course_id: number;
  created_at?: string;
}

export default function Quizzes() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(false);
  const [creatingQuiz, setCreatingQuiz] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Form visibility – only quiz form
  const [activeForm, setActiveForm] = useState<'none' | 'quiz'>('none');

  // Quiz form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [courseId, setCourseId] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('access_token');
    return {
      Authorization: token ? `Bearer ${token}` : '',
    };
  };

  const fetchQuizzes = async () => {
    setLoading(true);
    const quizIdFromQuery = searchParams.get('quiz_id');
    let url = `${BASE_URL}/subadmin/quizzes`;

    if (quizIdFromQuery) {
      url += `?quiz_id=${quizIdFromQuery}`;
    }

    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          ...getAuthHeaders(),
          Accept: 'application/json',
        },
      });

      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem('access_token');
          toast.error('Session expired. Please login again.');
          navigate('/login');
          return;
        }
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();

      if (quizIdFromQuery) {
        let singleQuiz: Quiz | null = null;
        if (Array.isArray(data)) {
          singleQuiz = data[0] ?? null;
        } else if (data && typeof data === 'object' && 'id' in data) {
          singleQuiz = data as Quiz;
        }
        setQuizzes(singleQuiz ? [singleQuiz] : []);
      } else {
        setQuizzes(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Fetch quizzes failed:', err);
      toast.error('Could not load quizzes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizzes();
  }, [searchParams]);

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !courseId || isNaN(Number(courseId))) {
      toast.error('Please fill all required fields correctly');
      return;
    }

    setCreatingQuiz(true);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('course_id', courseId.trim());
      if (file) formData.append('file', file);

      const res = await fetch(`${BASE_URL}/subadmin/quizzes`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || errData.message || 'Failed to create quiz');
      }

      toast.success('Quiz created successfully!');
      setActiveForm('none');
      resetQuizForm();
      fetchQuizzes();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create quiz');
    } finally {
      setCreatingQuiz(false);
    }
  };

  const handleDeleteQuiz = async () => {
    if (!deletingId) return;

    try {
      const res = await fetch(`${BASE_URL}/subadmin/quizzes/${deletingId}`, {
        method: 'DELETE',
        headers: {
          ...getAuthHeaders(),
          Accept: 'application/json',
        },
      });

      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem('access_token');
          toast.error('Session expired. Please login again.');
          navigate('/login');
          return;
        }
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || errData.message || 'Failed to delete quiz');
      }

      toast.success('Quiz deleted successfully');
      setQuizzes((prev) => prev.filter((q) => q.id !== deletingId));
      setDeletingId(null);
    } catch (err: any) {
      toast.error(err.message || 'Could not delete quiz');
    }
  };

  const resetQuizForm = () => {
    setTitle('');
    setDescription('');
    setCourseId('');
    setFile(null);
  };

  const toggleQuizForm = () => {
    setActiveForm(activeForm === 'quiz' ? 'none' : 'quiz');
  };

  const showTable = activeForm === 'none';

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quizzes Management</h1>
          <p className="text-muted-foreground">Create and manage quizzes</p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={toggleQuizForm}
            variant={activeForm === 'quiz' ? 'default' : 'outline'}
          >
            <Plus className="mr-2 h-4 w-4" />
            {activeForm === 'quiz' ? 'Close Form' : 'New Quiz'}
          </Button>
        </div>
      </div>

      {/* Quiz Creation Form */}
      {activeForm === 'quiz' && (
        <Card className="mb-10">
          <CardHeader>
            <CardTitle>Create New Quiz</CardTitle>
            <CardDescription>Fill in the quiz details</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateQuiz} className="space-y-6">
              <div className="grid gap-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Mid-term Assessment - Python Basics"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Covers variables, loops, functions..."
                  rows={3}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="courseId">Course ID *</Label>
                <Input
                  id="courseId"
                  type="number"
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  placeholder="e.g. 42"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="file">Attachment (optional)</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".pdf,.doc,.docx,.zip,.png,.jpg"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </div>

              <div className="flex gap-3">
                <Button type="submit" disabled={creatingQuiz}>
                  {creatingQuiz && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {creatingQuiz ? 'Creating...' : 'Create Quiz'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setActiveForm('none')}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Quizzes Table */}
      {showTable && (
        <>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">Your Quizzes</h2>
          </div>

          <div className="rounded-md border">
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
              </div>
            ) : quizzes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <BookOpen className="h-14 w-14 text-muted-foreground mb-4" />
                <h3 className="text-xl font-medium">No quizzes yet</h3>
                <p className="text-muted-foreground mt-2">
                  Create a new quiz to get started
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Course ID</TableHead>
                    <TableHead className="w-44 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quizzes.map((quiz) => (
                    <TableRow key={quiz.id} className="hover:bg-muted/60">
                      <TableCell className="font-medium">{quiz.id}</TableCell>
                      <TableCell className="font-medium">{quiz.title}</TableCell>
                      <TableCell>{quiz.course_id}</TableCell>
                      <TableCell className="text-right space-x-2">
                        {/* <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => navigate(`/subadmin/quiz-view/${quiz.id}`)}
                          title="Manage Questions"
                        >
                          <BookOpen className="h-4 w-4" />
                        </Button> */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                          onClick={() => setDeletingId(quiz.id)}
                          title="Delete Quiz"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Quiz?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All questions belonging to this quiz will also be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteQuiz}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
