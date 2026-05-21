const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function walk(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    if (!fs.statSync(dirPath).isDirectory() || !dirPath.includes('node_modules')) {
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walk(dirPath, callback) : callback(path.join(dir, f));
    }
  });
}

walk(srcDir, (filePath) => {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    content = content.replace(/import\s*\{[^}]*\}\s*from\s*['"]react-router-dom['"];?\s*/g, '');
    content = content.replace(/<Link([^>]*)to=/g, '<Link$1href=');
    content = content.replace(/useNavigate\(\)/g, 'useRouter()');

    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated ${filePath}`);
    }
  }
});
