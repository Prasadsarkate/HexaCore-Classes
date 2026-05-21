import fs from 'fs';
const path = 'd:/Mix New Create/HexaCore Classes/frontend/src/app/admin/articles/page.tsx';
let content = fs.readFileSync(path, 'utf8');

const replacements = [
    ['TabsList className="bg-white border p-1 rounded-2xl h-12 shadow-sm"', 'TabsList className="bg-slate-900 border border-slate-800 p-1 rounded-2xl h-12 shadow-sm text-white"'],
    ['className="pl-10 h-11 rounded-xl bg-white border-slate-200 shadow-sm"', 'className="pl-10 h-11 rounded-xl bg-slate-900 border border-slate-800 shadow-sm text-white placeholder:text-slate-500"'],
    ['Button variant="outline" className="h-11 rounded-xl border-slate-200 font-bold gap-2 bg-white shadow-sm"', 'Button variant="outline" className="h-11 rounded-xl border-slate-800 font-bold gap-2 bg-slate-900 shadow-sm hover:bg-slate-800 text-white"'],
    ['<Card className="border-0 shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white">', '<Card className="bg-slate-900/50 border border-slate-800 shadow-xl shadow-black/20 rounded-[2.5rem] overflow-hidden">'],
    ['className="hover:bg-slate-900 border-0 h-14"', 'className="hover:bg-slate-800 border-0 h-14 border-b border-slate-800"'],
    ['TableRow key={article.id} className="h-20 hover:bg-slate-50 transition-colors"', 'TableRow key={article.id} className="h-20 hover:bg-slate-800/50 transition-colors border-b border-slate-800"'],
    ['TableCell className="font-black text-slate-800 text-base"', 'TableCell className="font-black text-white text-base"'],
    ['<div className="w-20 h-14 rounded-2xl overflow-hidden border border-slate-100 shadow-sm bg-slate-50">', '<div className="w-20 h-14 rounded-2xl overflow-hidden border border-slate-800 shadow-sm bg-slate-900">'],
    ['DropdownMenuContent align="end" className="rounded-2xl p-2 border-0 shadow-2xl min-w-[180px]"', 'DropdownMenuContent align="end" className="rounded-2xl p-2 border border-slate-800 bg-slate-900 shadow-2xl min-w-[180px] text-white"'],
    ['<DropdownMenuItem onClick={() => handleEdit(article)} className="rounded-xl font-bold cursor-pointer gap-3 h-12">', '<DropdownMenuItem onClick={() => handleEdit(article)} className="rounded-xl font-bold cursor-pointer gap-3 h-12 focus:bg-slate-800 focus:text-white">'],
    ['<Card className="border-0 shadow-xl shadow-slate-200/50 rounded-[2.5rem] sm:rounded-[3rem] p-5 sm:p-10 space-y-6 sm:space-y-10 bg-white">', '<Card className="bg-slate-900/50 border border-slate-800 shadow-xl shadow-black/20 rounded-[2.5rem] sm:rounded-[3rem] p-5 sm:p-10 space-y-6 sm:space-y-10 text-white">'],
    ['className="h-14 sm:h-16 rounded-2xl sm:rounded-[1.5rem] border-slate-50 bg-slate-50/50 focus:bg-white text-lg sm:text-xl font-black transition-all"', 'className="h-14 sm:h-16 rounded-2xl sm:rounded-[1.5rem] border-slate-800 bg-slate-900/50 focus:bg-slate-800 text-lg sm:text-xl font-black transition-all text-white placeholder:text-slate-500"'],
    ['bg-slate-50 border-r border-slate-100', 'bg-slate-800 border-r border-slate-700'],
    ['className="h-12 border-0 rounded-none bg-white text-xs font-black text-primary focus-visible:ring-0"', 'className="h-12 border-0 rounded-none bg-slate-900 text-xs font-black text-primary focus-visible:ring-0"'],
    ['<div className="border border-slate-100 rounded-[2.5rem] overflow-hidden shadow-sm">', '<div className="border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-md">'],
    ['<div className="bg-white border-b border-slate-100 p-3 flex flex-wrap gap-2 sticky top-0 z-10">', '<div className="bg-slate-900 border-b border-slate-800 p-3 flex flex-wrap gap-2 sticky top-0 z-10 text-white">'],
    ['hover:bg-slate-50 hover:text-primary transition-all group"', 'hover:bg-slate-800 hover:text-primary transition-all group"'],
    ['className="min-h-[400px] sm:min-h-[550px] border-0 focus-visible:ring-0 rounded-none bg-white p-5 sm:p-10 text-base sm:text-lg leading-[1.8] font-medium text-slate-600"', 'className="min-h-[400px] sm:min-h-[550px] border-0 focus-visible:ring-0 rounded-none bg-slate-900/50 p-5 sm:p-10 text-base sm:text-lg leading-[1.8] font-medium text-slate-300 placeholder:text-slate-500"'],
    ['<Card className="border-0 shadow-xl shadow-slate-200/50 rounded-[2.5rem] p-8 space-y-4">', '<Card className="bg-slate-900/50 border border-slate-800 shadow-xl shadow-black/20 rounded-[2.5rem] p-8 space-y-4 text-white">'],
    ['className="border-2 border-dashed border-slate-100 rounded-3xl p-8 flex flex-col items-center justify-center text-center space-y-4 hover:border-primary/30 transition-all cursor-pointer bg-slate-50/50 w-full"', 'className="border-2 border-dashed border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center text-center space-y-4 hover:border-primary/50 transition-all cursor-pointer bg-slate-900/50 w-full"'],
    ['<div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-slate-400">', '<div className="w-16 h-16 bg-slate-800 rounded-2xl shadow-sm flex items-center justify-center text-slate-400">'],
    ['<p className="font-extrabold text-sm text-slate-900">', '<p className="font-extrabold text-sm text-white">'],
    ['className="rounded-xl h-10 px-6 font-bold text-xs border border-input bg-background hover:bg-accent hover:text-accent-foreground flex items-center justify-center"', 'className="rounded-xl h-10 px-6 font-bold text-xs border border-slate-700 bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center"']
];

for (const [target, replacement] of replacements) {
    content = content.replaceAll(target, replacement);
}

fs.writeFileSync(path, content, 'utf8');
console.log('Admin Articles perfectly styled!');
