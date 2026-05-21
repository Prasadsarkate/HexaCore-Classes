import fs from 'fs';

function updateSettings() {
    const path = 'd:/Mix New Create/HexaCore Classes/frontend/src/app/admin/settings/page.tsx';
    let content = fs.readFileSync(path, 'utf8');

    content = content.replaceAll('<div className="min-h-screen bg-background">', '<div className="min-h-screen bg-slate-950 text-slate-300">');
    content = content.replaceAll('<div className="bg-primary text-primary-foreground shadow-md">', '<div className="bg-slate-900/80 border-b border-slate-800 backdrop-blur-xl text-white shadow-xl">');
    content = content.replaceAll('text-primary-foreground hover:bg-primary-foreground/10', 'text-white hover:bg-white/10');
    content = content.replaceAll('<Card className="border-0 shadow-md">', '<Card className="bg-slate-900/80 border-slate-800 shadow-xl shadow-black/20 text-white rounded-[2rem]">');
    content = content.replaceAll('text-muted-foreground', 'text-slate-400');
    content = content.replaceAll('className="rounded-[1.25rem] pl-10"', 'className="rounded-[1.25rem] pl-10 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"');
    content = content.replaceAll('className="w-full rounded-[1.25rem]"', 'className="w-full rounded-[1.25rem] bg-primary hover:bg-primary/90 text-white"');

    fs.writeFileSync(path, content, 'utf8');
}

function updateVideos() {
    const path = 'd:/Mix New Create/HexaCore Classes/frontend/src/app/admin/videos/page.tsx';
    let content = fs.readFileSync(path, 'utf8');

    content = content.replaceAll('<div className="min-h-screen bg-background">', '<div className="min-h-screen bg-slate-950 text-slate-300">');
    content = content.replaceAll('<div className="bg-primary text-primary-foreground shadow-md">', '<div className="bg-slate-900/80 border-b border-slate-800 backdrop-blur-xl text-white shadow-xl">');
    content = content.replaceAll('text-primary-foreground hover:bg-primary-foreground/10', 'text-white hover:bg-white/10');
    content = content.replaceAll('text-primary-foreground/80', 'text-slate-400');
    content = content.replaceAll('className="w-full rounded-[1.25rem]"', 'className="w-full rounded-[1.25rem] bg-primary hover:bg-primary/90 text-white"');
    content = content.replaceAll('DialogContent className="rounded-[1.25rem] max-h-[90vh] overflow-y-auto"', 'DialogContent className="rounded-[1.25rem] bg-slate-900 border-slate-800 text-white max-h-[90vh] overflow-y-auto"');
    content = content.replaceAll('className="rounded-[1.25rem]"', 'className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"');
    content = content.replaceAll('<Card key={video.id} className="border-0 shadow-md overflow-hidden">', '<Card key={video.id} className="bg-slate-900 border border-slate-800 shadow-xl shadow-black/20 rounded-[2rem] overflow-hidden">');
    content = content.replaceAll('className="flex-1 rounded-[1.25rem]"', 'className="flex-1 rounded-[1.25rem] bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"');
    // Note: the delete button will inherently get the destructive bg-slate-800 styling now, but that's actually fine or I can just leave it as destructive override. Wait, the delete button has `variant="destructive"`, so its base classes will be overriden. Let's fix it by specifically replacing that one.
    content = content.replaceAll('variant="destructive"\n                    size="sm"\n                    onClick={() => handleDelete(video.id)}\n                    className="flex-1 rounded-[1.25rem] bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"', 'variant="destructive"\n                    size="sm"\n                    onClick={() => handleDelete(video.id)}\n                    className="flex-1 rounded-[1.25rem] bg-red-600 text-white hover:bg-red-700 border-0"');


    fs.writeFileSync(path, content, 'utf8');
}

updateSettings();
updateVideos();
console.log('Settings and Videos styled');
