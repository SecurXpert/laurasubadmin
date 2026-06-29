const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src', 'pages');

const replacements = [
  // Names
  { from: 'GuestExams', to: 'Exams' },
  { from: 'guest-exams', to: 'exams' },
  { from: 'GuestExam', to: 'Exam' },
  { from: 'guest_exam', to: 'exam' },
  { from: 'CreateGuestExamModal', to: 'CreateExamModal' },
  { from: 'ViewGuestExam', to: 'ViewExam' },

  { from: 'GuestCompilerQuestions', to: 'CompilerQuestions' },
  { from: 'guest-compiler-questions', to: 'compiler-questions' },
  { from: 'GuestCompilerQuestion', to: 'CompilerQuestion' },
  { from: 'guest-compiler-question', to: 'compiler-question' },
  { from: 'ViewGuestCompilerQuestion', to: 'ViewCompilerQuestion' },
  { from: 'UploadGuestCompilerCSV', to: 'UploadCompilerCSV' },

  // API Endpoints
  { from: '/guest/exam/', to: '/exam/' },
  { from: '/guest/compiler-questions/', to: '/compiler-questions/' }
];

const filesToClone = [
  { src: 'GuestExams.tsx', dest: 'Exams.tsx' },
  { src: 'CreateGuestExamModal.tsx', dest: 'CreateExamModal.tsx' },
  { src: 'ViewGuestExam.tsx', dest: 'ViewExam.tsx' },
  { src: 'GuestCompilerQuestions.tsx', dest: 'CompilerQuestions.tsx' },
  { src: 'GuestCompilerQuestion.tsx', dest: 'CompilerQuestion.tsx' },
  { src: 'ViewGuestCompilerQuestion.tsx', dest: 'ViewCompilerQuestion.tsx' },
  { src: 'UploadGuestCompilerCSV.tsx', dest: 'UploadCompilerCSV.tsx' }
];

let allSuccess = true;

filesToClone.forEach(f => {
  try {
    let content = fs.readFileSync(path.join(dir, f.src), 'utf8');
    replacements.forEach(r => {
      content = content.split(r.from).join(r.to);
    });
    fs.writeFileSync(path.join(dir, f.dest), content);
    console.log('Created ' + f.dest);
  } catch (err) {
    console.error('Error processing ' + f.src + ':', err.message);
    allSuccess = false;
  }
});

if (allSuccess) {
  console.log('Successfully duplicated all files.');
}
