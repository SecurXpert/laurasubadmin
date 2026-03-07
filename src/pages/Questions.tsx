// import { useState, useRef, ChangeEvent, FormEvent, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { Textarea } from '@/components/ui/textarea';
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select';
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from '@/components/ui/card';
// import { AlertCircle, Upload, Loader2, PlusCircle, FileUp } from 'lucide-react';
// import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
// import { toast } from 'sonner';

// // ─── Config ────────────────────────────────────────────────────────────────
// const getAccessToken = () => localStorage.getItem('access_token');
// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://192.168.0.143:10000';

// // ─── Types ─────────────────────────────────────────────────────────────────
// interface Question {
//   id: number;
//   quiz_id: number;
//   question_text: string;
//   option_a: string;
//   option_b: string;
//   option_c: string;
//   option_d: string;
//   file_url?: string | null;
// }

// interface Quiz {
//   id: number;
//   title: string;
//   course_id?: number;
// }

// interface QuestionFormData {
//   quiz_id: string;
//   question_text: string;
//   option_a: string;
//   option_b: string;
//   option_c: string;
//   option_d: string;
//   correct_option: string;
//   trainer_id: string;
//   integer_id?: string;
// }

// // ─── Main Component ────────────────────────────────────────────────────────
// export default function AddQuestion() {
//   const navigate = useNavigate();
//   const fileInputRef = useRef<HTMLInputElement>(null);
//   const bulkFileInputRef = useRef<HTMLInputElement>(null);

//   const [formData, setFormData] = useState<QuestionFormData>({
//     quiz_id: '',
//     question_text: '',
//     option_a: '',
//     option_b: '',
//     option_c: '',
//     option_d: '',
//     correct_option: '',
//     trainer_id: '',
//     integer_id: '',
//   });

//   const [file, setFile] = useState<File | null>(null);
//   const [preview, setPreview] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [fetchLoading, setFetchLoading] = useState(false);
//   const [quizFetchLoading, setQuizFetchLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [questions, setQuestions] = useState<Question[]>([]);
//   const [quizzes, setQuizzes] = useState<Quiz[]>([]);

//   // Bulk upload states
//   const [showForm, setShowForm] = useState(false);
//   const [showBulkForm, setShowBulkForm] = useState(false);
//   const [bulkFile, setBulkFile] = useState<File | null>(null);
//   const [bulkQuizId, setBulkQuizId] = useState<string>('');

//   // ─── Fetch all quizzes on mount ───────────────────────────────────────────
//   useEffect(() => {
//     const fetchQuizzes = async () => {
//       setQuizFetchLoading(true);
//       setError(null);

//       const token = getAccessToken();
//       if (!token) {
//         toast.error('Please log in to view quizzes');
//         navigate('/login');
//         return;
//       }

//       try {
//         const res = await fetch(`${API_BASE_URL}/subadmin/quizzes`, {
//           method: 'GET',
//           headers: {
//             Authorization: `Bearer ${token}`,
//             Accept: 'application/json',
//           },
//         });

//         if (!res.ok) {
//           if (res.status === 401 || res.status === 403) {
//             toast.error('Session expired. Please log in again.');
//             navigate('/login');
//             return;
//           }
//           throw new Error(`Failed to load quizzes (${res.status})`);
//         }

//         const data = await res.json();
//         let quizList: any[] = Array.isArray(data) ? data : data.quizzes ?? data.data ?? data.results ?? [];

//         const formatted = quizList
//           .filter((item) => item?.id && (item.title || item.quiz_title || item.name))
//           .map((item) => ({
//             id: Number(item.id),
//             title: item.title || item.quiz_title || item.name || `Quiz #${item.id}`,
//             course_id: item.course_id,
//           }));

//         setQuizzes(formatted);

//         if (formatted.length === 0) {
//           console.warn('No valid quizzes found', data);
//         }
//       } catch (err: any) {
//         console.error('Fetch quizzes failed:', err);
//         const msg = err.message || 'Could not load available quizzes';
//         setError(msg);
//         toast.error(msg);
//         setQuizzes([]);
//       } finally {
//         setQuizFetchLoading(false);
//       }
//     };

//     fetchQuizzes();
//   }, [navigate]);

//   // ─── Fetch questions when quiz changes ────────────────────────────────────
//   useEffect(() => {
//     const quizId = formData.quiz_id.trim();
//     if (!quizId || !/^\d+$/.test(quizId)) {
//       setQuestions([]);
//       return;
//     }

//     const fetchQuestions = async () => {
//       setFetchLoading(true);
//       setError(null);

//       const token = getAccessToken();
//       if (!token) {
//         toast.error('Please log in');
//         navigate('/login');
//         return;
//       }

//       try {
//         const res = await fetch(`${API_BASE_URL}/subadmin/quiz-view/${quizId}`, {
//           method: 'GET',
//           headers: {
//             Authorization: `Bearer ${token}`,
//             Accept: 'application/json',
//           },
//         });

//         if (!res.ok) {
//           if (res.status === 401 || res.status === 403) {
//             toast.error('Session expired. Please log in again.');
//             navigate('/login');
//             return;
//           }
//           throw new Error(`Failed to fetch questions (${res.status})`);
//         }

//         const data: Question[] = await res.json();
//         setQuestions(data);
//       } catch (err: any) {
//         console.error('Fetch questions failed:', err);
//         const msg = err.message || 'Could not load questions';
//         setError(msg);
//         toast.error(msg);
//         setQuestions([]);
//       } finally {
//         setFetchLoading(false);
//       }
//     };

//     fetchQuestions();
//   }, [formData.quiz_id, navigate]);

//   // ─── Single Question Handlers ─────────────────────────────────────────────
//   const handleTextChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleSelectChange = (name: keyof QuestionFormData) => (value: string) => {
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
//     const selectedFile = e.target.files?.[0];
//     if (!selectedFile) return;

//     if (!selectedFile.type.startsWith('image/')) {
//       toast.error('Only image files are allowed');
//       return;
//     }
//     if (selectedFile.size > 5 * 1024 * 1024) {
//       toast.error('Image size must be less than 5MB');
//       return;
//     }

//     setFile(selectedFile);
//     setPreview(URL.createObjectURL(selectedFile));
//   };

//   const resetForm = () => {
//     setFormData((prev) => ({
//       ...prev,
//       question_text: '',
//       option_a: '',
//       option_b: '',
//       option_c: '',
//       option_d: '',
//       correct_option: '',
//       integer_id: '',
//     }));
//     setFile(null);
//     setPreview(null);
//     if (fileInputRef.current) fileInputRef.current.value = '';
//   };

//   const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     setError(null);

//     if (
//       !formData.quiz_id.trim() ||
//       !formData.question_text.trim() ||
//       !formData.option_a.trim() ||
//       !formData.option_b.trim() ||
//       !formData.option_c.trim() ||
//       !formData.option_d.trim() ||
//       !formData.correct_option ||
//       !formData.trainer_id.trim()
//     ) {
//       setError('Please fill all required fields');
//       toast.error('Missing required fields');
//       return;
//     }

//     const correct = formData.correct_option.toLowerCase().trim();
//     if (!['a', 'b', 'c', 'd'].includes(correct)) {
//       setError('Correct option must be A, B, C or D');
//       toast.error('Invalid correct option');
//       return;
//     }

//     setLoading(true);

//     try {
//       const payload = new FormData();
//       payload.append('quiz_id', formData.quiz_id.trim());
//       payload.append('question_text', formData.question_text.trim());
//       payload.append('option_a', formData.option_a.trim());
//       payload.append('option_b', formData.option_b.trim());
//       payload.append('option_c', formData.option_c.trim());
//       payload.append('option_d', formData.option_d.trim());
//       payload.append('correct_option', correct);
//       payload.append('trainer_id', formData.trainer_id.trim());

//       if (formData.integer_id?.trim() && /^\d+$/.test(formData.integer_id.trim())) {
//         payload.append('integer_id', formData.integer_id.trim());
//       }

//       if (file) {
//         payload.append('image', file);
//       }

//       const token = getAccessToken();
//       if (!token) {
//         toast.error('No authentication token. Please log in again.');
//         navigate('/login');
//         return;
//       }

//       const response = await fetch(`${API_BASE_URL}/subadmin/questions`, {
//         method: 'POST',
//         headers: { Authorization: `Bearer ${token}` },
//         body: payload,
//       });

//       let result;
//       try {
//         result = await response.json();
//       } catch {
//         throw new Error('Server returned invalid JSON');
//       }

//       if (!response.ok) {
//         const errMsg = result.message || result.detail || result.error || `Server error (${response.status})`;
//         throw new Error(errMsg);
//       }

//       toast.success('Question added successfully!');
//       resetForm();
//       setShowForm(false);

//       // Refresh questions
//       const currentQuizId = formData.quiz_id;
//       setFormData((p) => ({ ...p, quiz_id: '' }));
//       setTimeout(() => setFormData((p) => ({ ...p, quiz_id: currentQuizId })), 100);
//     } catch (err: any) {
//       console.error('Failed to add question:', err);
//       const msg = err.message || 'Failed to add question';
//       setError(msg);
//       toast.error(msg);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleCancel = () => {
//     resetForm();
//     setShowForm(false);
//   };

//   // ─── Bulk Upload Handlers ─────────────────────────────────────────────────
//   const handleBulkFileChange = (e: ChangeEvent<HTMLInputElement>) => {
//     const selected = e.target.files?.[0];
//     if (!selected) return;

//     if (!selected.name.toLowerCase().endsWith('.csv')) {
//       toast.error('Please select a .csv file');
//       return;
//     }

//     setBulkFile(selected);
//   };

//   const handleBulkUpload = async (e: FormEvent<HTMLFormElement>) => {
//     e.preventDefault();

//     if (!bulkQuizId || !/^\d+$/.test(bulkQuizId)) {
//       toast.error('Please select a quiz');
//       return;
//     }

//     if (!bulkFile) {
//       toast.error('Please choose a CSV file');
//       return;
//     }

//     setLoading(true);

//     try {
//       const payload = new FormData();
//       payload.append('quiz_id', bulkQuizId);
//       payload.append('file', bulkFile);

//       const token = getAccessToken();
//       if (!token) {
//         toast.error('No authentication token. Please log in.');
//         navigate('/login');
//         return;
//       }

//       const response = await fetch(`${API_BASE_URL}/subadmin/upload-mcq-csv`, {
//         method: 'POST',
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//         body: payload,
//       });

//       let result;
//       try {
//         result = await response.json();
//       } catch {
//         result = { message: 'Non-JSON response from server' };
//       }

//       if (!response.ok) {
//         const errMsg = result?.message || result?.detail || `Upload failed (${response.status})`;
//         throw new Error(errMsg);
//       }

//       toast.success('Bulk upload successful!');
//       setBulkFile(null);
//       setBulkQuizId('');
//       if (bulkFileInputRef.current) bulkFileInputRef.current.value = '';

//       // Refresh if same quiz is selected
//       if (formData.quiz_id === bulkQuizId) {
//         const current = formData.quiz_id;
//         setFormData((p) => ({ ...p, quiz_id: '' }));
//         setTimeout(() => setFormData((p) => ({ ...p, quiz_id: current })), 150);
//       }

//       setShowBulkForm(false);
//     } catch (err: any) {
//       console.error('Bulk upload failed:', err);
//       toast.error(err.message || 'Failed to upload CSV');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ─── Render ────────────────────────────────────────────────────────────────
//   return (
//     <div className="container mx-auto py-8 max-w-4xl">
//       <Card>
//         <CardHeader>
//           <CardTitle className="text-2xl flex items-center justify-between flex-wrap gap-4">
//             Quiz Questions
//             <div className="flex gap-3">
//               <Button
//                 onClick={() => setShowForm(true)}
//                 disabled={showForm || showBulkForm || quizFetchLoading || quizzes.length === 0}
//                 className="gap-2"
//               >
//                 <PlusCircle className="h-4 w-4" />
//                 Add New Question
//               </Button>
//               <Button
//                 variant="secondary"
//                 onClick={() => setShowBulkForm(true)}
//                 disabled={showForm || showBulkForm || quizFetchLoading || quizzes.length === 0}
//                 className="gap-2"
//               >
//                 <FileUp className="h-4 w-4" />
//                 Bulk Upload CSV
//               </Button>
//             </div>
//           </CardTitle>
//           <CardDescription>
//             Select a quiz to manage its questions — add single or upload multiple via CSV
//           </CardDescription>
//         </CardHeader>

//         <CardContent className="space-y-10">
//           {error && (
//             <Alert variant="destructive">
//               <AlertCircle className="h-4 w-4" />
//               <AlertTitle>Error</AlertTitle>
//               <AlertDescription>{error}</AlertDescription>
//             </Alert>
//           )}

//           {/* Quiz Selection */}
//           <div className="max-w-md">
//             <Label>Select Quiz *</Label>
//             <Select
//               value={formData.quiz_id}
//               onValueChange={(val) => {
//                 setFormData((prev) => ({ ...prev, quiz_id: val }));
//                 // Also update bulk quiz if not set
//                 if (!bulkQuizId) setBulkQuizId(val);
//               }}
//               disabled={quizFetchLoading}
//             >
//               <SelectTrigger className="mt-1">
//                 <SelectValue
//                   placeholder={
//                     quizFetchLoading
//                       ? 'Loading quizzes...'
//                       : quizzes.length === 0
//                       ? 'No quizzes available'
//                       : 'Choose a quiz'
//                   }
//                 />
//               </SelectTrigger>
//               <SelectContent>
//                 {quizzes.map((quiz) => (
//                   <SelectItem key={quiz.id} value={quiz.id.toString()}>
//                     {quiz.title}
//                     {quiz.course_id ? ` (Course ${quiz.course_id})` : ''}
//                     {' '}— ID: {quiz.id}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>

//             {quizFetchLoading && (
//               <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
//                 <Loader2 className="h-4 w-4 animate-spin" />
//                 Loading quizzes...
//               </div>
//             )}
//             {!quizFetchLoading && quizzes.length === 0 && (
//               <p className="text-sm text-destructive mt-2">
//                 No quizzes found. Please check your authentication.
//               </p>
//             )}
//           </div>

//           {/* ── Single Question Form ──────────────────────────────────────── */}
//           {showForm && (
//             <form onSubmit={handleSubmit} className="space-y-6 border-b pb-10">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <div>
//                   <Label htmlFor="trainer_id">Trainer ID *</Label>
//                   <Input
//                     id="trainer_id"
//                     name="trainer_id"
//                     type="number"
//                     value={formData.trainer_id}
//                     onChange={handleTextChange}
//                     placeholder="e.g. 1"
//                     required
//                   />
//                 </div>
//                 <div>
//                   <Label htmlFor="integer_id">Question ID (edit mode)</Label>
//                   <Input
//                     id="integer_id"
//                     name="integer_id"
//                     type="number"
//                     value={formData.integer_id ?? ''}
//                     onChange={handleTextChange}
//                     placeholder="Leave blank for new"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <Label htmlFor="question_text">Question Text *</Label>
//                 <Textarea
//                   id="question_text"
//                   name="question_text"
//                   value={formData.question_text}
//                   onChange={handleTextChange}
//                   placeholder="Enter the question here..."
//                   rows={3}
//                   required
//                 />
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 {(['a', 'b', 'c', 'd'] as const).map((letter) => (
//                   <div key={letter}>
//                     <Label htmlFor={`option_${letter}`} className="capitalize">
//                       Option {letter.toUpperCase()} *
//                     </Label>
//                     <Input
//                       id={`option_${letter}`}
//                       name={`option_${letter}`}
//                       value={formData[`option_${letter}`]}
//                       onChange={handleTextChange}
//                       placeholder={`Enter option ${letter.toUpperCase()}`}
//                       required
//                     />
//                   </div>
//                 ))}
//               </div>

//               <div>
//                 <Label>Correct Option *</Label>
//                 <Select
//                   value={formData.correct_option}
//                   onValueChange={handleSelectChange('correct_option')}
//                 >
//                   <SelectTrigger>
//                     <SelectValue placeholder="Select correct answer" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="a">A</SelectItem>
//                     <SelectItem value="b">B</SelectItem>
//                     <SelectItem value="c">C</SelectItem>
//                     <SelectItem value="d">D</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>

//               <div>
//                 <Label>Question Image (optional)</Label>
//                 <div className="mt-2 flex flex-wrap items-center gap-4">
//                   <Button
//                     type="button"
//                     variant="outline"
//                     onClick={() => fileInputRef.current?.click()}
//                     className="gap-2"
//                   >
//                     <Upload className="h-4 w-4" />
//                     Choose Image
//                   </Button>
//                   <input
//                     ref={fileInputRef}
//                     type="file"
//                     accept="image/*"
//                     className="hidden"
//                     onChange={handleFileChange}
//                   />
//                   {file && (
//                     <span className="text-sm text-muted-foreground">
//                       {file.name} • {(file.size / 1024).toFixed(1)} KB
//                     </span>
//                   )}
//                 </div>
//                 {preview && (
//                   <div className="mt-4">
//                     <p className="text-sm font-medium mb-2">Preview:</p>
//                     <img
//                       src={preview}
//                       alt="Preview"
//                       className="max-h-64 w-full object-contain rounded border"
//                     />
//                   </div>
//                 )}
//               </div>

//               <div className="flex gap-4 pt-4">
//                 <Button type="submit" disabled={loading} className="flex-1">
//                   {loading ? (
//                     <>
//                       <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                       Adding...
//                     </>
//                   ) : (
//                     'Add Question'
//                   )}
//                 </Button>
//                 <Button type="button" variant="outline" onClick={handleCancel} disabled={loading}>
//                   Cancel
//                 </Button>
//               </div>
//             </form>
//           )}

//           {/* ── Bulk Upload Form ───────────────────────────────────────────── */}
//           {showBulkForm && (
//             <form
//               onSubmit={handleBulkUpload}
//               className="space-y-6 border rounded-lg p-6 bg-muted/30"
//             >
//               <div>
//                 <Label>Select Quiz for Bulk Upload *</Label>
//                 <Select value={bulkQuizId} onValueChange={setBulkQuizId}>
//                   <SelectTrigger className="mt-1.5">
//                     <SelectValue placeholder="Choose quiz..." />
//                   </SelectTrigger>
//                   <SelectContent>
//                     {quizzes.map((quiz) => (
//                       <SelectItem key={quiz.id} value={quiz.id.toString()}>
//                         {quiz.title} (ID: {quiz.id})
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </div>

//               <div>
//                 <Label>Upload MCQ CSV *</Label>
//                 <div className="mt-2 flex items-center gap-4">
//                   <Button
//                     type="button"
//                     variant="outline"
//                     onClick={() => bulkFileInputRef.current?.click()}
//                     className="gap-2"
//                   >
//                     <Upload className="h-4 w-4" />
//                     Choose CSV File
//                   </Button>
//                   <input
//                     ref={bulkFileInputRef}
//                     type="file"
//                     accept=".csv,text/csv"
//                     className="hidden"
//                     onChange={handleBulkFileChange}
//                   />
//                   {bulkFile && (
//                     <span className="text-sm text-muted-foreground">
//                       {bulkFile.name} • {(bulkFile.size / 1024).toFixed(1)} KB
//                     </span>
//                   )}
//                 </div>
//                 <p className="text-xs text-muted-foreground mt-2">
//                   Expected columns: question_text, option_a, option_b, option_c, option_d, correct_option (A/B/C/D)
//                 </p>
//               </div>

//               <div className="flex gap-4 pt-4">
//                 <Button type="submit" disabled={loading} className="flex-1">
//                   {loading ? (
//                     <>
//                       <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                       Uploading...
//                     </>
//                   ) : (
//                     'Upload Questions'
//                   )}
//                 </Button>
//                 <Button
//                   type="button"
//                   variant="outline"
//                   onClick={() => {
//                     setShowBulkForm(false);
//                     setBulkFile(null);
//                     setBulkQuizId('');
//                     if (bulkFileInputRef.current) bulkFileInputRef.current.value = '';
//                   }}
//                   disabled={loading}
//                 >
//                   Cancel
//                 </Button>
//               </div>
//             </form>
//           )}

//           {/* Questions List */}
//           <div>
//             <div className="flex items-center justify-between mb-4">
//               <h3 className="text-lg font-semibold">
//                 {formData.quiz_id
//                   ? `Questions for: ${
//                       quizzes.find((q) => q.id === Number(formData.quiz_id))?.title ||
//                       `Quiz #${formData.quiz_id}`
//                     }`
//                   : 'Questions'}
//               </h3>
//               {fetchLoading && <Loader2 className="h-5 w-5 animate-spin" />}
//             </div>

//             {questions.length === 0 ? (
//               <div className="text-center py-12 text-muted-foreground">
//                 {formData.quiz_id
//                   ? 'No questions found in this quiz yet.'
//                   : 'Select a quiz above to view or add questions.'}
//               </div>
//             ) : (
//               <div className="space-y-6">
//                 {questions.map((q) => (
//                   <Card key={q.id} className="bg-muted/30">
//                     <CardContent className="pt-6">
//                       <div className="flex justify-between items-start mb-3">
//                         <p className="font-medium">Question #{q.id}</p>
//                         {q.file_url && (
//                           <img
//                             src={q.file_url}
//                             alt="Attached image"
//                             className="max-h-32 rounded border object-contain"
//                           />
//                         )}
//                       </div>
//                       <p className="mb-4 whitespace-pre-wrap">{q.question_text}</p>
//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
//                         <div>A) {q.option_a}</div>
//                         <div>B) {q.option_b}</div>
//                         <div>C) {q.option_c}</div>
//                         <div>D) {q.option_d}</div>
//                       </div>
//                     </CardContent>
//                   </Card>
//                 ))}
//               </div>
//             )}
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// }




import { useState, useRef, ChangeEvent, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { AlertCircle, Upload, Loader2, PlusCircle, FileUp } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from 'sonner';

// ─── Config ────────────────────────────────────────────────────────────────
const getAccessToken = () => localStorage.getItem('access_token');
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://192.168.0.143:10000';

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
export default function AddQuestion() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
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

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [quizFetchLoading, setQuizFetchLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);

  // Form visibility states — only one can be active at a time
  const [showForm, setShowForm] = useState(false);
  const [showBulkForm, setShowBulkForm] = useState(false);
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [bulkQuizId, setBulkQuizId] = useState<string>('');

  const isInEditMode = showForm || showBulkForm;

  // ─── Fetch all quizzes on mount ───────────────────────────────────────────
  useEffect(() => {
    const fetchQuizzes = async () => {
      setQuizFetchLoading(true);
      setError(null);

      const token = getAccessToken();
      if (!token) {
        toast.error('Please log in to view quizzes');
        navigate('/login');
        return;
      }

      try {
        const res = await fetch(`${API_BASE_URL}/subadmin/quizzes`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });

        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            toast.error('Session expired. Please log in again.');
            navigate('/login');
            return;
          }
          throw new Error(`Failed to load quizzes (${res.status})`);
        }

        const data = await res.json();
        let quizList: any[] = Array.isArray(data) ? data : data.quizzes ?? data.data ?? data.results ?? [];

        const formatted = quizList
          .filter((item) => item?.id && (item.title || item.quiz_title || item.name))
          .map((item) => ({
            id: Number(item.id),
            title: item.title || item.quiz_title || item.name || `Quiz #${item.id}`,
            course_id: item.course_id,
          }));

        setQuizzes(formatted);

        if (formatted.length === 0) {
          console.warn('No valid quizzes found', data);
        }
      } catch (err: any) {
        console.error('Fetch quizzes failed:', err);
        const msg = err.message || 'Could not load available quizzes';
        setError(msg);
        toast.error(msg);
        setQuizzes([]);
      } finally {
        setQuizFetchLoading(false);
      }
    };

    fetchQuizzes();
  }, [navigate]);

  // ─── Fetch questions when quiz changes (only when not editing) ────────────
  useEffect(() => {
    if (isInEditMode) return;

    const quizId = formData.quiz_id.trim();
    if (!quizId || !/^\d+$/.test(quizId)) {
      setQuestions([]);
      return;
    }

    const fetchQuestions = async () => {
      setFetchLoading(true);
      setError(null);

      const token = getAccessToken();
      if (!token) {
        toast.error('Please log in');
        navigate('/login');
        return;
      }

      try {
        const res = await fetch(`${API_BASE_URL}/subadmin/quiz-view/${quizId}`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });

        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            toast.error('Session expired. Please log in again.');
            navigate('/login');
            return;
          }
          throw new Error(`Failed to fetch questions (${res.status})`);
        }

        const data: Question[] = await res.json();
        setQuestions(data);
      } catch (err: any) {
        console.error('Fetch questions failed:', err);
        const msg = err.message || 'Could not load questions';
        setError(msg);
        toast.error(msg);
        setQuestions([]);
      } finally {
        setFetchLoading(false);
      }
    };

    fetchQuestions();
  }, [formData.quiz_id, navigate, isInEditMode]);

  // ─── Single Question Handlers ─────────────────────────────────────────────
  const handleTextChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: keyof QuestionFormData) => (value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith('image/')) {
      toast.error('Only image files are allowed');
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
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
    }));
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (
      !formData.quiz_id.trim() ||
      !formData.question_text.trim() ||
      !formData.option_a.trim() ||
      !formData.option_b.trim() ||
      !formData.option_c.trim() ||
      !formData.option_d.trim() ||
      !formData.correct_option ||
      !formData.trainer_id.trim()
    ) {
      setError('Please fill all required fields');
      toast.error('Missing required fields');
      return;
    }

    const correct = formData.correct_option.toLowerCase().trim();
    if (!['a', 'b', 'c', 'd'].includes(correct)) {
      setError('Correct option must be A, B, C or D');
      toast.error('Invalid correct option');
      return;
    }

    setLoading(true);

    try {
      const payload = new FormData();
      payload.append('quiz_id', formData.quiz_id.trim());
      payload.append('question_text', formData.question_text.trim());
      payload.append('option_a', formData.option_a.trim());
      payload.append('option_b', formData.option_b.trim());
      payload.append('option_c', formData.option_c.trim());
      payload.append('option_d', formData.option_d.trim());
      payload.append('correct_option', correct);
      payload.append('trainer_id', formData.trainer_id.trim());

      if (formData.integer_id?.trim() && /^\d+$/.test(formData.integer_id.trim())) {
        payload.append('integer_id', formData.integer_id.trim());
      }

      if (file) {
        payload.append('image', file);
      }

      const token = getAccessToken();
      if (!token) {
        toast.error('No authentication token. Please log in again.');
        navigate('/login');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/subadmin/questions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: payload,
      });

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error('Server returned invalid JSON');
      }

      if (!response.ok) {
        const errMsg = result.message || result.detail || result.error || `Server error (${response.status})`;
        throw new Error(errMsg);
      }

      toast.success('Question added successfully!');
      resetForm();
      setShowForm(false);
    } catch (err: any) {
      console.error('Failed to add question:', err);
      const msg = err.message || 'Failed to add question';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    resetForm();
    setShowForm(false);
  };

  // ─── Bulk Upload Handlers ─────────────────────────────────────────────────
  const handleBulkFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!selected.name.toLowerCase().endsWith('.csv')) {
      toast.error('Please select a .csv file');
      return;
    }

    setBulkFile(selected);
  };

  const handleBulkUpload = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!bulkQuizId || !/^\d+$/.test(bulkQuizId)) {
      toast.error('Please select a quiz');
      return;
    }

    if (!bulkFile) {
      toast.error('Please choose a CSV file');
      return;
    }

    setLoading(true);

    try {
      const payload = new FormData();
      payload.append('quiz_id', bulkQuizId);
      payload.append('file', bulkFile);

      const token = getAccessToken();
      if (!token) {
        toast.error('No authentication token. Please log in.');
        navigate('/login');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/subadmin/upload-mcq-csv`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: payload,
      });

      let result;
      try {
        result = await response.json();
      } catch {
        result = { message: 'Non-JSON response from server' };
      }

      if (!response.ok) {
        const errMsg = result?.message || result?.detail || `Upload failed (${response.status})`;
        throw new Error(errMsg);
      }

      toast.success('Bulk upload successful!');
      setBulkFile(null);
      setBulkQuizId('');
      if (bulkFileInputRef.current) bulkFileInputRef.current.value = '';

      setShowBulkForm(false);
    } catch (err: any) {
      console.error('Bulk upload failed:', err);
      toast.error(err.message || 'Failed to upload CSV');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkCancel = () => {
    setShowBulkForm(false);
    setBulkFile(null);
    setBulkQuizId('');
    if (bulkFileInputRef.current) bulkFileInputRef.current.value = '';
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center justify-between flex-wrap gap-4">
            Quiz Questions
            <div className="flex gap-3">
              <Button
                onClick={() => {
                  setShowForm(true);
                  setShowBulkForm(false);
                }}
                disabled={showForm || showBulkForm || quizFetchLoading || quizzes.length === 0}
                className="gap-2"
              >
                <PlusCircle className="h-4 w-4" />
                Add New Question
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setShowBulkForm(true);
                  setShowForm(false);
                }}
                disabled={showForm || showBulkForm || quizFetchLoading || quizzes.length === 0}
                className="gap-2"
              >
                <FileUp className="h-4 w-4" />
                Bulk Upload CSV
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            Select a quiz to manage its questions — add single or upload multiple via CSV
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-10">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Show selector + list only when NOT editing/adding */}
          {!isInEditMode && (
            <>
              {/* Quiz Selection */}
              <div className="max-w-md">
                <Label>Select Quiz *</Label>
                <Select
                  value={formData.quiz_id}
                  onValueChange={(val) => {
                    setFormData((prev) => ({ ...prev, quiz_id: val }));
                    if (!bulkQuizId) setBulkQuizId(val);
                  }}
                  disabled={quizFetchLoading}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue
                      placeholder={
                        quizFetchLoading
                          ? 'Loading quizzes...'
                          : quizzes.length === 0
                          ? 'No quizzes available'
                          : 'Choose a quiz'
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {quizzes.map((quiz) => (
                      <SelectItem key={quiz.id} value={quiz.id.toString()}>
                        {quiz.title}
                        {quiz.course_id ? ` (Course ${quiz.course_id})` : ''}
                        {' '}— ID: {quiz.id}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {quizFetchLoading && (
                  <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading quizzes...
                  </div>
                )}
                {!quizFetchLoading && quizzes.length === 0 && (
                  <p className="text-sm text-destructive mt-2">
                    No quizzes found. Please check your authentication.
                  </p>
                )}
              </div>

              {/* Questions List */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">
                    {formData.quiz_id
                      ? `Questions for: ${
                          quizzes.find((q) => q.id === Number(formData.quiz_id))?.title ||
                          `Quiz #${formData.quiz_id}`
                        }`
                      : 'Questions'}
                  </h3>
                  {fetchLoading && <Loader2 className="h-5 w-5 animate-spin" />}
                </div>

                {questions.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    {formData.quiz_id
                      ? 'No questions found in this quiz yet.'
                      : 'Select a quiz above to view or add questions.'}
                  </div>
                ) : (
                  <div className="space-y-6">
                    {questions.map((q) => (
                      <Card key={q.id} className="bg-muted/30">
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start mb-3">
                            <p className="font-medium">Question #{q.id}</p>
                            {q.file_url && (
                              <img
                                src={q.file_url}
                                alt="Attached image"
                                className="max-h-32 rounded border object-contain"
                              />
                            )}
                          </div>
                          <p className="mb-4 whitespace-pre-wrap">{q.question_text}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                            <div>A) {q.option_a}</div>
                            <div>B) {q.option_b}</div>
                            <div>C) {q.option_c}</div>
                            <div>D) {q.option_d}</div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Single Question Form – shown exclusively when adding/editing single */}
          {showForm && (
            <form onSubmit={handleSubmit} className="space-y-6 border rounded-lg p-6 bg-muted/30">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="trainer_id">Trainer ID *</Label>
                  <Input
                    id="trainer_id"
                    name="trainer_id"
                    type="number"
                    value={formData.trainer_id}
                    onChange={handleTextChange}
                    placeholder="e.g. 1"
                    required
                  />
                </div>
                {/* <div>
                  <Label htmlFor="integer_id">Question ID (edit mode)</Label>
                  <Input
                    id="integer_id"
                    name="integer_id"
                    type="number"
                    value={formData.integer_id ?? ''}
                    onChange={handleTextChange}
                    placeholder="Leave blank for new"
                  />
                </div> */}
              </div>

              <div>
                <Label htmlFor="question_text">Question Text *</Label>
                <Textarea
                  id="question_text"
                  name="question_text"
                  value={formData.question_text}
                  onChange={handleTextChange}
                  placeholder="Enter the question here..."
                  rows={3}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(['a', 'b', 'c', 'd'] as const).map((letter) => (
                  <div key={letter}>
                    <Label htmlFor={`option_${letter}`} className="capitalize">
                      Option {letter.toUpperCase()} *
                    </Label>
                    <Input
                      id={`option_${letter}`}
                      name={`option_${letter}`}
                      value={formData[`option_${letter}`]}
                      onChange={handleTextChange}
                      placeholder={`Enter option ${letter.toUpperCase()}`}
                      required
                    />
                  </div>
                ))}
              </div>

              <div>
                <Label>Correct Option *</Label>
                <Select
                  value={formData.correct_option}
                  onValueChange={handleSelectChange('correct_option')}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select correct answer" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="a">A</SelectItem>
                    <SelectItem value="b">B</SelectItem>
                    <SelectItem value="c">C</SelectItem>
                    <SelectItem value="d">D</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                {/* <Label>Question Image (optional)</Label> */}
                <div className="mt-2 flex flex-wrap items-center gap-4">
                  {/* <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Choose Image
                  </Button> */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  {file && (
                    <span className="text-sm text-muted-foreground">
                      {file.name} • {(file.size / 1024).toFixed(1)} KB
                    </span>
                  )}
                </div>

                {preview && (
                  <div className="mt-4">
                    <p className="text-sm font-medium mb-2">Preview:</p>
                    <img
                      src={preview}
                      alt="Preview"
                      className="max-h-64 w-full object-contain rounded border"
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    'Add Question'
                  )}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel} disabled={loading}>
                  Cancel
                </Button>
              </div>
            </form>
          )}

          {/* Bulk Upload Form – shown exclusively when in bulk mode */}
          {showBulkForm && (
            <form
              onSubmit={handleBulkUpload}
              className="space-y-6 border rounded-lg p-6 bg-muted/30"
            >
              <div>
                <Label>Select Quiz for Bulk Upload *</Label>
                <Select value={bulkQuizId} onValueChange={setBulkQuizId}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Choose quiz..." />
                  </SelectTrigger>
                  <SelectContent>
                    {quizzes.map((quiz) => (
                      <SelectItem key={quiz.id} value={quiz.id.toString()}>
                        {quiz.title} (ID: {quiz.id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Upload MCQ CSV *</Label>
                <div className="mt-2 flex items-center gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => bulkFileInputRef.current?.click()}
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Choose CSV File
                  </Button>
                  <input
                    ref={bulkFileInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={handleBulkFileChange}
                  />
                  {bulkFile && (
                    <span className="text-sm text-muted-foreground">
                      {bulkFile.name} • {(bulkFile.size / 1024).toFixed(1)} KB
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Expected columns: question_text, option_a, option_b, option_c, option_d, correct_option (A/B/C/D)
                </p>
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    'Upload Questions'
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBulkCancel}
                  disabled={loading}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}