const fs = require('fs');
const path = require('path');

const dirs = ['components', 'hooks', 'contexts', 'lib'].map(d => path.join(__dirname, 'src', d));

function walk(dir, callback) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    if (!fs.statSync(dirPath).isDirectory() || !dirPath.includes('node_modules')) {
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walk(dirPath, callback) : callback(path.join(dir, f));
    }
  });
}

dirs.forEach(srcDir => {
  walk(srcDir, (filePath) => {
    if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // If content contains hooks or frontend specific imports
      if (!content.includes('"use client"') && !content.includes("'use client'")) {
        // Broadly apply "use client" to components, hooks, contexts to preserve Vite SPA behavior
        if (filePath.includes('components') || filePath.includes('hooks') || filePath.includes('contexts')) {
            content = '"use client";\n' + content;
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`Added "use client" to ${filePath}`);
        }
      }
    }
  });
});
