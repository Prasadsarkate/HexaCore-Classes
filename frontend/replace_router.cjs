const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function walk(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walk(dirPath, callback) : callback(path.join(dir, f));
  });
}

walk(srcDir, (filePath) => {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    // Replace react-router-dom imports
    // we might have Link, useNavigate, useLocation, useParams, Navigate
    
    // We can't perfectly regex all cases, but we can do major ones.
    if (content.includes('react-router-dom')) {
      content = 'import { useRouter, usePathname, useParams } from "next/navigation";\n' +
                'import Link from "next/link";\n' + content;
      
      content = content.replace(/import\s*{[^}]*}\s*from\s*['"]react-router-dom['"];?\\s*/g, '');
      content = content.replace(/useNavigate\(\)/g, 'useRouter()');
      content = content.replace(/useLocation\(\)/g, 'usePathname()'); // Note: usePathname returns string, while useLocation returns an object { pathname } in React Router. This requires manual fixing if they use location.pathname. 
      content = content.replace(/<Navigate\s+to=/g, '<Link href='); // Rough fix
    }

    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated ${filePath}`);
    }
  }
});
