const fs = require('fs');
const path = require('path');

const uiDir = path.join(__dirname, 'src', 'components', 'ui');
const files = fs.readdirSync(uiDir).filter(f => f.endsWith('.tsx'));

let fixedCount = 0;
for (const file of files) {
  const filePath = path.join(uiDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  if (content.includes('<<<<<<< HEAD')) {
    // Regex to match the conflict block and capture the HEAD part
    const regex = /<<<<<<< HEAD\r?\n([\s\S]*?)\r?\n=======\r?\n[\s\S]*?\r?\n>>>>>>> [a-f0-9]+\r?\n?/g;
    const newContent = content.replace(regex, '$1\n');
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`Fixed ${file}`);
    fixedCount++;
  }
}
console.log(`Total files fixed: ${fixedCount}`);
