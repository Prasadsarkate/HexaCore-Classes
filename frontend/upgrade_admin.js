import fs from 'fs';
const path = 'd:/Mix New Create/HexaCore Classes/frontend/src/app/admin/page.tsx';
let content = fs.readFileSync(path, 'utf8');

// Replace statCards colors
content = content.replace(/'text-blue-500'/g, "'text-blue-400'");
content = content.replace(/'bg-blue-50'/g, "'bg-blue-500/10 border border-blue-500/20'");

content = content.replace(/'text-purple-500'/g, "'text-purple-400'");
content = content.replace(/'bg-purple-50'/g, "'bg-purple-500/10 border border-purple-500/20'");

content = content.replace(/'text-green-500'/g, "'text-green-400'");
content = content.replace(/'bg-green-50'/g, "'bg-green-500/10 border border-green-500/20'");

content = content.replace(/'text-orange-500'/g, "'text-orange-400'");
content = content.replace(/'bg-orange-50'/g, "'bg-orange-500/10 border border-orange-500/20'");

content = content.replace(/'text-red-500'/g, "'text-red-400'");
content = content.replace(/'bg-red-50'/g, "'bg-red-500/10 border border-red-500/20'");

// Replace Skeletons background
content = content.replace(/bg-slate-100/g, 'bg-slate-800');

// Replace stat card styles
content = content.replace('className=\"border-0 shadow-xl shadow-slate-200/50 rounded-[2rem] overflow-hidden group hover:shadow-2xl transition-all duration-500\"', 'className=\"bg-slate-900 border border-slate-800 shadow-xl shadow-black/20 rounded-[2rem] overflow-hidden group hover:shadow-2xl hover:border-slate-700 transition-all duration-500\"');

// Replace stat value text color
content = content.replace('text-3xl font-black text-slate-900 leading-none', 'text-3xl font-black text-white leading-none');

// Replace Quick Actions card background
content = content.replace('<Card className=\"border-0 shadow-xl shadow-slate-200/50 rounded-[2.5rem] p-8 space-y-6\">', '<Card className=\"bg-slate-900/50 border border-slate-800 shadow-xl shadow-black/20 rounded-[2.5rem] p-8 space-y-6 backdrop-blur-xl\">');

// Replace Quick Actions title text color
content = content.replace('<h3 className=\"text-xl font-black text-slate-900 flex items-center gap-2\">', '<h3 className=\"text-xl font-black text-white flex items-center gap-2\">');

// Replace Quick Action buttons styling
content = content.replace(/bg-slate-50/g, 'bg-slate-900 border border-slate-800 text-slate-300');

fs.writeFileSync(path, content, 'utf8');
console.log('Admin Dashboard completely styled!');
