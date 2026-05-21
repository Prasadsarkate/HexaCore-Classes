import fs from 'fs';
const path = 'd:/Mix New Create/HexaCore Classes/frontend/src/app/admin/users/page.tsx';
let content = fs.readFileSync(path, 'utf8');

content = content.replaceAll('<div className="min-h-screen flex items-center justify-center bg-background">', '<div className="min-h-screen flex items-center justify-center bg-slate-950">');
content = content.replaceAll('<div className="min-h-screen bg-background">', '<div className="min-h-screen bg-slate-950 text-slate-300">');
content = content.replaceAll('<DialogContent className=\"rounded-[1.25rem]\"', '<DialogContent className=\"rounded-[1.25rem] bg-slate-900 border-slate-800 text-white\"');
content = content.replaceAll('className=\"rounded-[1.25rem]\"', 'className=\"rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500\"');
content = content.replaceAll('<div className=\"bg-muted p-3 rounded-lg text-sm text-muted-foreground\">', '<div className=\"bg-slate-800/80 border border-slate-700 p-4 rounded-xl text-sm text-slate-400\">');
content = content.replaceAll('<div className=\"bg-primary text-primary-foreground shadow-md\">', '<div className=\"bg-slate-900/80 border-b border-slate-800 backdrop-blur-xl text-white shadow-xl\">');
content = content.replaceAll('<div className=\"ml-auto flex items-center gap-2 text-sm bg-primary-foreground/10 px-3 py-1 rounded-full\">', '<div className=\"ml-auto flex items-center gap-2 text-sm bg-amber-500/20 text-amber-400 px-3 py-1 rounded-full font-bold\">');
content = content.replaceAll('text-primary-foreground hover:bg-primary-foreground/10', 'text-white hover:bg-white/10');
content = content.replaceAll('<Card key={user.id} className=\"border-0 shadow-md\">', '<Card key={user.id} className=\"bg-slate-900/50 border border-slate-800 shadow-xl shadow-black/20 group hover:border-slate-700 transition-all rounded-[2rem]\">');
content = content.replaceAll('className=\"flex-1 rounded-[1.25rem]\"', 'className=\"flex-1 rounded-[1.25rem] bg-slate-800 hover:bg-slate-700 text-white border-0\"');
content = content.replaceAll('className=\"rounded-[1.25rem] text-destructive hover:text-destructive\"', 'className=\"rounded-[1.25rem] bg-red-500/10 hover:bg-red-500/20 text-red-500 border-0\"');
content = content.replaceAll('<AlertDialogContent className=\"rounded-[1.25rem]\">', '<AlertDialogContent className=\"rounded-[1.25rem] bg-slate-900 border-slate-800 text-white\">');
content = content.replaceAll('className=\"rounded-[1.25rem] bg-destructive text-destructive-foreground hover:bg-destructive/90\"', 'className=\"rounded-[1.25rem] bg-red-600 text-white hover:bg-red-700\"');

// Fix the nested elements in Dialog content properly
content = content.replaceAll('<AlertDialogCancel className=\"rounded-[1.25rem]\"', '<AlertDialogCancel className=\"rounded-[1.25rem] bg-slate-800 border-slate-700 text-white hover:bg-slate-700 hover:text-white\"');


fs.writeFileSync(path, content, 'utf8');
console.log('Admin Users completely styled!');
