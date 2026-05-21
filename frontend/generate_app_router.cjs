const fs = require('fs');
const path = require('path');

const routes = [
  { path: '/', component: 'Home' },
  { path: '/library', component: 'Library' },
  { path: '/articles', component: 'Articles' },
  { path: '/articles/:id', component: 'ArticleDetail' },
  { path: '/playlist/:id', component: 'PlaylistDetail' },
  { path: '/video/:id', component: 'VideoPlayer' },
  { path: '/pdf/:id', component: 'PDFReader' },
  { path: '/community', component: 'Community' },
  { path: '/profile', component: 'Profile' },
  { path: '/login', component: 'Login' },
  { path: '/reset-password', component: 'ResetPassword' },
  { path: '/credits', component: 'Credits' },
  { path: '/admin', component: 'admin/AdminDashboard' },
  { path: '/admin/playlists', component: 'admin/AdminPlaylists' },
  { path: '/admin/playlists/:id/videos', component: 'admin/AdminPlaylistVideos' },
  { path: '/admin/videos', component: 'admin/AdminVideos' },
  { path: '/admin/users', component: 'admin/AdminUsers' },
  { path: '/admin/doubts', component: 'admin/AdminDoubts' },
  { path: '/search', component: 'SearchResults' },
  { path: '/admin/credits', component: 'admin/AdminCredits' },
  { path: '/admin/articles', component: 'admin/AdminArticles' },
  { path: '/admin/settings', component: 'admin/AdminSettings' },
  { path: '/about', component: 'ProjectOverview' },
  { path: '/legal', component: 'Legal' }
];

const appDir = path.join(__dirname, 'src', 'app');

routes.forEach(route => {
  let nextPath = route.path.replace(/:(\w+)/g, '[$1]');
  if (nextPath === '/') nextPath = '';
  
  const fullDirPath = path.join(appDir, nextPath);
  fs.mkdirSync(fullDirPath, { recursive: true });
  
  const pagePath = path.join(fullDirPath, 'page.tsx');
  
  const content = `"use client";\nimport Component from '@/_pages/${route.component}';\n\nexport default function Page() {\n  return <Component />;\n}\n`;
  
  fs.writeFileSync(pagePath, content);
  console.log('Created better import:', pagePath);
});
