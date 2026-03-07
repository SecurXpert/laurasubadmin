import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, FileUp, Loader2, CheckCircle2, AlertCircle, X, Plus } from 'lucide-react';
import { toast } from 'sonner';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'; 

const GuestQuestions = () => {
  const navigate = useNavigate();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [responseMessage, setResponseMessage] = useState<string | null>(null);

  const accessToken = localStorage.getItem('access_token');
  if (!accessToken) {
    toast.error('Please login first');
    navigate('/login', { replace: true });
    return null;
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.csv')) {
      toast.error('Please select a .csv file');
      return;
    }

    setFile(selectedFile);
    setUploadSuccess(false);
    setResponseMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Please enter a quiz title');
      return;
    }

    if (!file) {
      toast.error('Please select a CSV file');
      return;
    }

    setUploading(true);
    setUploadSuccess(false);
    setResponseMessage(null);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('file', file);

      const response = await fetch(`${API_BASE_URL}/sub-admin/guest-quiz/upload-mcq-csv`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: formData,
      });

      const text = await response.text();

      if (!response.ok) {
        let errorMsg = 'Upload failed';
        try {
          const json = JSON.parse(text);
          errorMsg = json.message || json.error || errorMsg;
        } catch {
          errorMsg = text || errorMsg;
        }
        throw new Error(errorMsg);
      }

      let successMsg = 'CSV uploaded successfully';
      try {
        const json = JSON.parse(text);
        successMsg = json.message || successMsg;
        setResponseMessage(JSON.stringify(json, null, 2));
      } catch {
        setResponseMessage(text);
      }

      toast.success(successMsg);
      setUploadSuccess(true);


    } catch (err: any) {
      console.error(err);
      const msg = err.message || 'Something went wrong during upload';
      toast.error(msg);
      setResponseMessage(msg);
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setFile(null);
    setUploadSuccess(false);
    setResponseMessage(null);
    setShowForm(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-800 mb-3">Guest Quiz Management</h1>
          <p className="text-gray-600">Upload new MCQ question sets for guest users</p>
        </div>

        {!showForm ? (
          <div className="flex justify-center">
            <Button
              onClick={() => setShowForm(true)}
              size="lg"
              className="h-16 px-10 text-lg gap-3 shadow-lg hover:shadow-xl transition-all"
            >
              <Plus className="h-6 w-6" />
              Upload New Guest Quiz CSV
            </Button>
          </div>
        ) : (
          <Card className="border-t-4 border-primary shadow-xl max-w-2xl mx-auto">
            <CardHeader className="relative space-y-1 pb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileUp className="h-8 w-8 text-primary" />
                  <CardTitle className="text-2xl">Upload MCQ Questions (CSV)</CardTitle>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={resetForm}
                  disabled={uploading}
                  className="absolute top-4 right-4"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <CardDescription>
                Upload a properly formatted CSV file containing guest quiz multiple-choice questions.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title */}
                <div className="space-y-2">
                  <Label htmlFor="title">Quiz Title <span className="text-red-500">*</span></Label>
                  <Input
                    id="title"
                    placeholder="e.g. General Knowledge Quiz - February 2026"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={uploading}
                    required
                  />
                </div>

                {/* File Upload */}
                <div className="space-y-2">
                  <Label htmlFor="file">MCQ CSV File <span className="text-red-500">*</span></Label>
                  <div className="border-2 border-dashed border-muted-foreground/50 rounded-lg p-10 text-center hover:border-primary/50 transition-colors">
                    <input
                      id="file"
                      type="file"
                      accept=".csv"
                      onChange={handleFileChange}
                      disabled={uploading}
                      className="hidden"
                    />
                    <label htmlFor="file" className="cursor-pointer">
                      <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-xl font-medium mb-1">
                        {file ? file.name : 'Click to browse or drag & drop your CSV file'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {file
                          ? `${(file.size / 1024).toFixed(1)} KB • ${file.type}`
                          : 'Supported format: .csv • Recommended max size: 2MB'}
                      </p>
                    </label>
                  </div>
                </div>

                {/* Status / Message */}
                {responseMessage && (
                  <div
                    className={`p-5 rounded-lg border ${
                      uploadSuccess
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      {uploadSuccess ? (
                        <CheckCircle2 className="h-6 w-6 text-green-600 mt-1 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="h-6 w-6 text-red-600 mt-1 flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <p
                          className={`font-semibold text-base ${
                            uploadSuccess ? 'text-green-800' : 'text-red-800'
                          }`}
                        >
                          {uploadSuccess ? 'Upload Successful' : 'Upload Failed'}
                        </p>
                        <pre className="mt-3 text-sm whitespace-pre-wrap font-mono bg-black/5 p-4 rounded border border-black/10 overflow-auto max-h-60">
                          {responseMessage}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-4 pt-4">
                  <Button
                    type="submit"
                    className="flex-1 h-12 text-base"
                    disabled={uploading || !file || !title.trim()}
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      'Upload CSV File'
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="h-12 px-8"
                    onClick={resetForm}
                    disabled={uploading}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <p className="text-center text-sm text-muted-foreground mt-10">
          Ensure your CSV file matches the expected format defined by the backend system.
        </p>
      </div>
    </div>
  );
};

export default GuestQuestions;

