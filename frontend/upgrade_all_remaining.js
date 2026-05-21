import fs from 'fs';

function updatePlaylists() {
    const path = 'd:/Mix New Create/HexaCore Classes/frontend/src/app/admin/playlists/page.tsx';
    let content = fs.readFileSync(path, 'utf8');

    content = content.replaceAll('<div className="min-h-screen bg-background">', '<div className="min-h-screen bg-slate-950 text-slate-300">');
    content = content.replaceAll('<div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-md">', '<div className="bg-slate-900/80 border-b border-slate-800 backdrop-blur-xl text-white shadow-xl">');
    content = content.replaceAll('<div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white shadow-md">', '<div className="bg-slate-900/80 border-b border-slate-800 backdrop-blur-xl text-white shadow-xl">');
    content = content.replaceAll('text-primary-foreground hover:bg-primary-foreground/10', 'text-white hover:bg-white/10');
    content = content.replaceAll('text-primary-foreground/80', 'text-slate-400');
    content = content.replaceAll('bg-card rounded-2xl border border-border/50', 'bg-slate-900/50 rounded-2xl border border-slate-800 hover:border-slate-700 hover:bg-slate-900');
    content = content.replaceAll('text-muted-foreground', 'text-slate-400');
    content = content.replaceAll('bg-muted', 'bg-slate-800');
    content = content.replaceAll('<DialogContent className="rounded-[1.25rem]">', '<DialogContent className="rounded-[1.25rem] bg-slate-900 border-slate-800 text-white">');
    content = content.replaceAll('<DialogContent className="rounded-[1.25rem] max-h-[90vh] overflow-y-auto">', '<DialogContent className="rounded-[1.25rem] bg-slate-900 border-slate-800 text-white max-h-[90vh] overflow-y-auto">');
    content = content.replaceAll('className="rounded-[1.25rem]"', 'className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"');
    content = content.replaceAll('className="w-20 h-10 rounded-[1.25rem]"', 'className="w-20 h-10 rounded-[1.25rem] bg-slate-800 border-slate-700"');
    content = content.replaceAll('className="flex-1 rounded-[1.25rem]"', 'className="flex-1 rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"');
    content = content.replaceAll('className="w-full rounded-[1.25rem]"', 'className="w-full rounded-[1.25rem] bg-primary text-white hover:bg-primary/90"');
    content = content.replaceAll('className="w-full sm:w-auto rounded-[1.25rem] shadow-sm"', 'className="w-full sm:w-auto rounded-[1.25rem] shadow-xl bg-primary hover:bg-primary/90 text-white"');
    content = content.replaceAll('<Card key={playlist.id} className="border-0 shadow-md">', '<Card key={playlist.id} className="bg-slate-900 border border-slate-800 shadow-xl shadow-black/20 hover:border-slate-700 transition-all rounded-[1.5rem] overflow-hidden">');

    fs.writeFileSync(path, content, 'utf8');
}

function updateDoubts() {
    const path = 'd:/Mix New Create/HexaCore Classes/frontend/src/app/admin/doubts/page.tsx';
    let content = fs.readFileSync(path, 'utf8');

    content = content.replaceAll('<div className="min-h-screen bg-background">', '<div className="min-h-screen bg-slate-950 text-slate-300">');
    content = content.replaceAll('<div className="bg-primary text-primary-foreground shadow-md">', '<div className="bg-slate-900/80 border-b border-slate-800 backdrop-blur-xl text-white shadow-xl">');
    content = content.replaceAll('text-primary-foreground hover:bg-primary-foreground/10', 'text-white hover:bg-white/10');
    content = content.replaceAll('text-primary-foreground/80', 'text-slate-400');
    content = content.replaceAll('<Card>', '<Card className="bg-slate-900 border-slate-800 text-white shadow-xl shadow-black/20 rounded-3xl">');
    content = content.replaceAll('text-muted-foreground', 'text-slate-400');
    content = content.replaceAll('TabsList className="grid w-full grid-cols-3"', 'TabsList className="grid w-full grid-cols-3 bg-slate-900 border border-slate-800 p-1 rounded-2xl"');
    content = content.replaceAll('DialogContent className="rounded-[1.25rem] max-w-2xl"', 'DialogContent className="rounded-[1.25rem] max-w-2xl bg-slate-900 border-slate-800 text-white"');
    content = content.replaceAll('className="rounded-[1.25rem]"', 'className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"');
    content = content.replaceAll('className="flex-1 rounded-[1.25rem]"', 'className="flex-1 rounded-[1.25rem] bg-primary text-white hover:bg-primary/90"');
    content = content.replaceAll('<Card className="bg-muted/50">', '<Card className="bg-slate-800/50 border-slate-700 text-white">');
    content = content.replaceAll('AvatarFallback className="bg-primary text-primary-foreground"', 'AvatarFallback className="bg-slate-700 text-slate-300"');

    fs.writeFileSync(path, content, 'utf8');
}

updatePlaylists();
updateDoubts();
console.log('Admin Playlists and Doubts completely styled!');
