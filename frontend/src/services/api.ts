
// frontend/src/services/api.ts
/**
 * Service Layer for API Communication
 * 
 * This file contains all the functions responsible for making HTTP requests to the backend API.
 * It uses a centralized fetchAPI function to handle common logic like base URL and error handling.
 * 
 * Key features:
 * - Specific functions for each resource (Videos, Playlists, Subjects, Doubts, etc.)
 * - Type-safe responses using TypeScript generics
 * - Standardized error handling
 */
import type { Video, PDF, DoubtWithAnswers, Subject, Playlist, Credit, Article, LiveClass, LeaderboardEntry, MockTest, TestResult, StudentStats, DriveFolder, Certificate, InterviewQuestion, Project } from '@/types/types';
import { isPublicRoute } from '../constants/routes';

// API Base URL from environment variables
// For Static Export, we MUST use absolute URLs at build time
export const isBuildPhase = process.env.NEXT_PHASE === 'phase-production-build';
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api';

/**
 * Generic fetch wrapper to handle API requests.
 */
async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  try {
    const res = await fetch(url, {
      ...options,
      credentials: 'include',
      mode: 'cors',
      headers,
    });

    // Handle 401 — session expired or invalid
    if (res.status === 401) {
      if (typeof window !== 'undefined') {
        const currentPath = window.location.pathname.toLowerCase();
        const isInHexacore = currentPath.includes('/hexacore');
        const authPath = isInHexacore ? '/hexacore/login' : '/login';

        if (!isPublicRoute(currentPath) && !currentPath.includes('/login') && currentPath !== authPath) {
          window.location.href = `${authPath}?from=${encodeURIComponent(currentPath)}`;
        }
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }
      throw new Error('Session expired. Please sign in again.');
    }

    if (!res.ok) {
      let errorMessage = res.statusText;
      try {
        const errorBody = await res.json();
        if (errorBody.message) {
          errorMessage = errorBody.message;
        }
      } catch (e) {
        // Failed to parse error body, stick with statusText
      }
      throw new Error(errorMessage);
    }

    // Handle empty responses (like 204 No Content)
    if (res.status === 204) {
      return {} as T;
    }

    const text = await res.text();
    if (!text || text.trim() === '') {
      return {} as T;
    }

    return JSON.parse(text) as T;
  } catch (error: any) {
    if (!isBuildPhase || (error.code !== 'ECONNREFUSED' && !error.message?.includes('fetch failed'))) {
      console.error(`API Error (${endpoint}):`, error);
    }
    throw error;
  }
}

/**
 * Helper to resolve asset URLs (avatars, thumbnails, etc.)
 */
export function getAssetUrl(path?: string, size: 'thumb' | 'medium' | 'large' = 'large'): string | undefined {
  if (!path) return undefined;

  // 0. Handle relative paths (e.g., /api/library/stream/...)
  if (path.startsWith('/api')) {
    const host = API_BASE_URL.replace(/\/api$/, '');
    return `${host}${path}`;
  }

  // 1. Handle YouTube Thumbnails (img.youtube.com/vi/ID/maxresdefault.jpg)
  if (path.includes('img.youtube.com')) {
    let ytUrl = path;
    if (size === 'thumb') {
      ytUrl = path.replace('maxresdefault.jpg', 'mqdefault.jpg');
    } else if (size === 'medium') {
      ytUrl = path.replace('maxresdefault.jpg', 'hqdefault.jpg');
    }
    return ytUrl;
  }

  if (path.startsWith('http')) {
      // already absolute
  } else if (!path.includes('drive.google.com') && !path.includes('googleusercontent.com')) {
      // Fallback for other relative paths if any
      return `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
  }

  let finalPath = path;

  // Size mapping for Google Drive
  const szMap = {
    thumb: 'w128',
    medium: 'w400',
    large: 'w1000'
  };
  const gSize = szMap[size];

  // 1. Handle Google Drive Links (External)
  if (finalPath.includes('drive.google.com/thumbnail')) {
      // Replace existing sz parameter if present
      if (finalPath.includes('sz=')) {
          return finalPath.replace(/sz=w\d+/, `sz=${gSize}`);
      }
      return `${finalPath}&sz=${gSize}`;
  }

  if (finalPath.includes('drive.google.com') || finalPath.includes('googleusercontent.com') || finalPath.includes('docs.google.com')) {
    // If it's already a direct lh3 link or a googleusercontent link
    if (finalPath.includes('googleusercontent.com/')) {
        const cleanUrl = finalPath.split(/[", ]/)[0];
        // If it's a googleusercontent but not a /d/ link, it's likely a direct profile pic from OAuth
        if (!cleanUrl.includes('/d/')) {
            // Replace existing =s size parameter to avoid doubles like =s96-c=s96-c
            const baseUrl = cleanUrl.split('=s')[0];
            if (size === 'thumb') return `${baseUrl}=s96-c`;
            if (size === 'medium') return `${baseUrl}=s400`;
            return cleanUrl;
        }
        
        // If it is a /d/ link, we can still use it or convert to thumbnail for robustness
        const idPart = cleanUrl.split('/d/')[1]?.split(/[?&=/]/)[0];
        if (idPart) return `https://drive.google.com/thumbnail?id=${idPart}&sz=${gSize}`;
        return cleanUrl;
    }

    // Robust extraction: Look for ID after /d/, /file/d/, id=, or just the long segment
    const idPattern = /(?:id=|\/d\/|file\/d\/|d\/)([a-zA-Z0-9_-]{20,64})/;
    const match = finalPath.match(idPattern);

    let id = match ? match[1] : '';

    // Final fallback: just find the first long alphanumeric string if the pattern above failed
    if (!id) {
      const fallbackMatch = finalPath.match(/[a-zA-Z0-9_-]{28,64}/);
      id = fallbackMatch ? fallbackMatch[0] : '';
    }

    if (id) {
      const cleanId = id.split(/[?&=/]/)[0];
      // drive.google.com/thumbnail is VERY robust for <img> tags and avoids most CORB/ResourceKey issues
      return `https://drive.google.com/thumbnail?id=${cleanId}&sz=${gSize}`;
    }
    return finalPath.split(/[", ]/)[0];
  }

  // 1.5 Handle Raw Google Drive IDs (e.g. "1vU...")
  if (!finalPath.includes('/') && !finalPath.includes('.') && finalPath.length >= 25 && /^[a-zA-Z0-9_-]+$/.test(finalPath)) {
    return `https://drive.google.com/thumbnail?id=${finalPath}&sz=${gSize}`;
  }

  // 2. Handle Other Absolute URLs
  if (finalPath.startsWith('http')) return finalPath;

  // 3. Handle Backend API Routes (like streaming)
  if (finalPath.startsWith('/api/') || finalPath.startsWith('api/')) {
    const apiPath = finalPath.startsWith('/') ? finalPath : `/${finalPath}`;
    const base = API_BASE_URL.replace('/api', '');
    
    if (process.env.NODE_ENV === 'production') {
      const isHexacore = typeof window !== 'undefined' ? window.location.pathname.toLowerCase().includes('/hexacore') : false;
      return isHexacore ? `/hexacore${apiPath}` : `${base}${apiPath}`;
    }
    return `${base}${apiPath}`;
  }

  // 4. Handle Relative Paths (Local Assets vs Uploads)
  const cleanPath = finalPath.startsWith('./') ? finalPath.substring(2) : finalPath.startsWith('/') ? finalPath.substring(1) : finalPath;

  // If the path points to something in the public folder (like images/), return it directly
  const staticFolders = ['images/', 'favicon', 'logo/', 'assets/'];
  if (staticFolders.some(folder => cleanPath.startsWith(folder))) {
    return `/${cleanPath}`;
  }

  // In production (Static Export), assets should be absolute to the backend if they are uploads
  // or relative to the public/ folder if they are local
  if (cleanPath.startsWith('uploads/')) {
    const base = API_BASE_URL.replace('/api', '');
    return `${base}/${cleanPath}`;
  }

  return `/${cleanPath}`;
}

// Videos
export async function getVideos(subjectId?: string): Promise<Video[]> {
  const query = subjectId ? `?subject_id=${subjectId}` : '';
  return fetchAPI<Video[]>(`/videos${query}`);
}

/**
 * Fetches the featured video to display on the Home page.
 * Currently fetches all videos and filters on the client side.
 * Optimization Note: Should ideally be a specific endpoint like /videos?featured=true
 */
export async function getFeaturedVideo(): Promise<Video | null> {
  // Basic implementation: fetch all and find featured. Optimization: backend endpoint
  const videos = await getVideos();
  return videos.find(v => v.is_featured) || null;
}

// Playlists
export async function getPlaylists(subjectId?: string): Promise<Playlist[]> {
  const query = subjectId ? `?subject_id=${subjectId}` : '';
  return fetchAPI<Playlist[]>(`/playlists${query}`);
}

/** Instructor admin: own playlists only. Super Admin: all playlists. */
export async function getManagedPlaylists(): Promise<Playlist[]> {
  try {
    return await fetchAPI<Playlist[]>('/admin/content/playlists');
  } catch (error) {
    console.error('Failed to fetch managed playlists:', error);
    return [];
  }
}

export async function getPlaylistById(id: string): Promise<Playlist | null> {
  return fetchAPI<Playlist>(`/playlists/${id}`);
}

export async function getPlaylistVideos(playlistId: string): Promise<Video[]> {
  return fetchAPI<Video[]>(`/videos?playlist_id=${playlistId}`);
}

// Subjects
export async function getSubjects(): Promise<Subject[]> {
  return fetchAPI<Subject[]>('/subjects');
}

// Doubts
export async function getDoubts(channel?: string, userId?: string): Promise<DoubtWithAnswers[]> {
  let query = '';
  if (channel || userId) {
    const params = new URLSearchParams();
    if (channel) params.append('channel', channel);
    if (userId) params.append('user_id', userId);
    query = `?${params.toString()}`;
  }
  return fetchAPI<DoubtWithAnswers[]>(`/doubts${query}`);
}

export async function upvoteDoubt(doubtId: string, userId: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/doubts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: doubtId, user_id: userId, action: 'upvote' })
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

/**
 * Creates a new doubt for a student.
 * 
 * @param studentId - The ID of the student posting the doubt
 * @param question - The text of the question
 * @param imageUrl - Optional URL of an attached image
 */
export async function getCommunityStats(): Promise<{ channels: Record<string, number>, contributors: any[] }> {
  return fetchAPI('/community_stats');
}

/**
 * Creates a new doubt for a student.
 * 
 * @param studentId - The ID of the student posting the doubt
 * @param question - The text of the question
 * @param channel - The channel name
 * @param type - The type of post (post, poll, code)
 * @param codeSnippet - Optional code snippet
 * @param imageUrl - Optional URL of an attached image
 */
export async function createDoubt(
  studentId: string,
  question: string,
  channel: string = 'general',
  type: 'post' | 'poll' | 'code' = 'post',
  codeSnippet?: string,
  imageUrl?: string,
  pollOptions?: string[]
): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/doubts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_id: studentId,
        question,
        channel,
        type,
        code_snippet: codeSnippet,
        image_url: imageUrl,
        poll_options: pollOptions
      })
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}



/**
 * Registers a vote for a specific poll option.
 */
export async function voteInPoll(doubtId: string, optionId: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/poll_actions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doubt_id: doubtId, option_id: optionId })
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

// -- Missing API stubs added to fix build errors --

export async function deleteDoubt(id: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/doubts?id=${id}`, { method: 'DELETE' });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function updateDoubt(id: string, question: string, imageUrl?: string, codeSnippet?: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/doubts?id=${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, image_url: imageUrl, code_snippet: codeSnippet })
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function createAnswer(doubtId: string, expertId: string, expertName: string, answerText: string, isExpert: boolean): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/doubts/${doubtId}/answers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        doubt_id: doubtId,
        expert_id: expertId,
        expert_name: expertName,
        answer_text: answerText,
        is_expert: isExpert
      })
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function updateAnswer(_id: string, _text: string): Promise<{ error: Error | null }> { return { error: null }; }
export async function deleteAnswer(_id: string): Promise<{ error: Error | null }> { return { error: null }; }

// Video Management
export async function createVideo(data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/videos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function updateVideo(id: string, data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/videos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function deleteVideo(id: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/videos/${id}`, { method: 'DELETE' });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function getVideoById(id: string): Promise<Video | null> {
  return fetchAPI<Video>(`/videos/${id}`);
}

export async function getSubjectById(id: string): Promise<Subject | null> {
  return fetchAPI<Subject>(`/subjects/${id}`);
}

// Playlist Management
export async function importYoutubePlaylist(playlistId: string, youtubeUrl: string): Promise<{ imported_count: number; message: string; errors: string[] }> {
  return fetchAPI<{ imported_count: number; message: string; errors: string[] }>('/yt_playlist_import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playlist_id: playlistId, playlist_url: youtubeUrl })
  });
}

export async function createPlaylist(data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/playlists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function updatePlaylist(id: string, data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/playlists/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function deletePlaylist(id: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/playlists/${id}`, { method: 'DELETE' });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

// Subject Management
export async function createSubject(data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

// PDF Management
export async function getPlaylistPDFs(playlistId: string): Promise<PDF[]> {
  return fetchAPI<PDF[]>(`/pdfs?playlist_id=${playlistId}`);
}

export async function getPDFById(id: string): Promise<PDF | null> {
  return fetchAPI<PDF>(`/pdfs/${id}`);
}

export async function createPDF(data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/pdfs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function updatePDF(id: string, data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/pdfs/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function deletePDF(id: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/pdfs/${id}`, { method: 'DELETE' });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

// Progress & User
export async function getPlaylistProgress(userId: string, playlistId: string): Promise<any[]> {
  const query = `?user_id=${userId}&playlist_id=${playlistId}`;
  return fetchAPI<any[]>(`/progress${query}`);
}

export async function updateVideoProgress(userId: string, videoId: string, playlistId: string, time: number, completed: boolean): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId,
        video_id: videoId,
        playlist_id: playlistId,
        watch_time: time,
        completed: completed
      })
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function getUserProgress(userId: string, fetchAll: boolean = false): Promise<any[]> {
  try {
    const url = fetchAll ? `/progress?user_id=${userId}&all=true` : `/progress?user_id=${userId}`;
    return await fetchAPI<any[]>(url);
  } catch (e) {
    console.error("Failed to fetch user progress:", e);
    return [];
  }
}

export async function unenrollPlaylist(userId: string, playlistId: string, otp: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/progress?user_id=${userId}&playlist_id=${playlistId}&otp=${otp}`, {
      method: 'DELETE'
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function getSubjectEnrollments(userId: string): Promise<any[]> {
  try {
    return await fetchAPI<any[]>(`/subjects/enrolled?user_id=${userId}`);
  } catch (e) {
    console.error("Failed to fetch subject enrollments:", e);
    return [];
  }
}

export async function sendOtp(userId: string): Promise<any> {
  return fetchAPI(`/otp/send?user_id=${userId}`, { method: 'POST' });
}

export async function enrollSubject(userId: string, subjectId: string, otp: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/subjects/${subjectId}/enroll?user_id=${userId}&otp=${otp}`, {
      method: 'POST'
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function enrollInternship(userId: string, internshipId: string, otp: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/public/internships/${internshipId}/enroll?user_id=${userId}&otp=${otp}`, {
      method: 'POST'
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function unenrollSubject(userId: string, subjectId: string, otp: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/subjects/${subjectId}/unenroll?user_id=${userId}&otp=${otp}`, {
      method: 'DELETE'
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function toggleSubjectBundle(subjectId: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/subjects/${subjectId}/toggle-bundle`, {
      method: 'POST'
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function updateProfile(userId: string, data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/auth/update_profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, user_id: userId })
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function getAllUsers(): Promise<any[]> {
  try {
    return await fetchAPI<any[]>('/users');
  } catch (error) {
    console.error('Failed to fetch users:', error);
    return [];
  }
}

export async function updateUserRole(userId: string, role: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/users?id=${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role })
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function deleteUser(userId: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/users?id=${userId}`, { method: 'DELETE' });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

// Search
export async function searchContent(query: string): Promise<{ videos: Video[], playlists: Playlist[], pdfs: PDF[] }> {
  return fetchAPI<{ videos: Video[], playlists: Playlist[], pdfs: PDF[] }>(`/search?q=${encodeURIComponent(query)}`);
}

// Articles
export async function getArticles(): Promise<Article[]> {
  return fetchAPI<Article[]>('/articles');
}

export async function getArticleById(id: string): Promise<Article | null> {
  return fetchAPI<Article>(`/articles?id=${id}`);
}

export async function createArticle(articleData: Partial<Article>): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/articles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(articleData)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function updateArticle(id: string, articleData: Partial<Article>): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/articles?id=${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(articleData)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function deleteArticle(id: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/articles?id=${id}`, {
      method: 'DELETE'
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

// Misc
export async function getPDFs(subjectId?: string): Promise<PDF[]> {
  const query = subjectId ? `?subject_id=${subjectId}` : '';
  return fetchAPI<PDF[]>(`/pdfs${query}`);
}

export async function getRecentPDFs(limit = 5): Promise<PDF[]> {
  return fetchAPI<PDF[]>(`/pdfs?limit=${limit}`);
}
export async function updateUserProgressImpl(_userId: string, _data: any) { return { error: null }; }
export async function getBookmarks(userId: string): Promise<any[]> {
  return fetchAPI<any[]>(`/bookmarks?user_id=${userId}`);
}

export async function createBookmark(data: { user_id: string, playlist_id?: string, video_id?: string, pdf_id?: string }): Promise<any> {
    return fetchAPI('/bookmarks', {
        method: 'POST',
        body: JSON.stringify(data)
    });
}

export async function removeBookmark(id: string): Promise<void> {
    return fetchAPI(`/bookmarks/${id}`, { method: 'DELETE' });
}

export async function checkBookmark(params: { user_id: string, playlist_id?: string, video_id?: string, pdf_id?: string }): Promise<{ exists: boolean, id: string }> {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value) searchParams.append(key, value);
    });
    return fetchAPI<{ exists: boolean, id: string }>(`/bookmarks/check?${searchParams.toString()}`);
}

export async function addDownload(_userId: string, _pdfId: string): Promise<{ error: Error | null }> { return { error: null }; }
export async function isDownloaded(_userId: string, _pdfId: string) { return false; }


// Auth
export async function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/auth/change_password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, current_password: currentPassword, new_password: newPassword })
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

/**
 * Uploads a PDF file with metadata.
 * Uses FormData to handle file upload.
 */
export async function uploadPDF(formData: FormData): Promise<{ success: boolean; message?: string; stream_url?: string }> {
  const res = await fetch(`${API_BASE_URL}/library/upload`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
    mode: 'cors',
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.message || 'Upload failed');
  }

  return res.json();
}

export async function getAdminStatistics(): Promise<any> {
  try {
    return await fetchAPI('/admin/stats');
  } catch (error) {
    console.warn('Failed to fetch admin stats:', error);
  }
}

// Credits Management
export async function getCredits(): Promise<Credit[]> {
  return fetchAPI<Credit[]>('/credits');
}

// Drive Management
export async function getDriveFolders(): Promise<DriveFolder[]> {
  const res = await fetchAPI<{ folders: DriveFolder[] }>('/library/folders');
  return res.folders;
}

export async function addDriveFolder(folderId: string, emailOwner: string = 'Unknown'): Promise<any> {
  return fetchAPI('/library/add_folder', {
    method: 'POST',
    body: JSON.stringify({ folder_id: folderId, email_owner: emailOwner })
  });
}

export async function getDriveAuthorizeUrl(folderId: string): Promise<string> {
  const res = await fetchAPI<{ authorize_url: string }>(`/library/oauth/authorize?folder_id=${folderId}`);
  return res.authorize_url;
}

export async function resetDriveQuotas(): Promise<any> {
  return fetchAPI('/library/reset_quotas');
}

export async function deleteDriveFolder(id: any): Promise<any> {
  return fetchAPI(`/library/folders/${id}`, { method: 'DELETE' });
}

export async function createCredit(data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/credits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function updateCredit(id: string, data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/credits?id=${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function deleteCredit(id: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/credits?id=${id}`, { method: 'DELETE' });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

// --- New Features API ---

// Live Section
export async function getLiveClasses(): Promise<LiveClass[]> {
  return fetchAPI<LiveClass[]>('/live-classes');
}

export async function getPastSessions(): Promise<LiveClass[]> {
  return fetchAPI<LiveClass[]>('/live-classes?status=completed');
}

// Leaderboard
export async function getLeaderboard(period: 'daily' | 'weekly' | 'all' = 'all'): Promise<LeaderboardEntry[]> {
  return fetchAPI<LeaderboardEntry[]>(`/leaderboard?period=${period}`);
}

// Practice / Mock Tests
export async function getMockTests(category?: string): Promise<MockTest[]> {
  const query = category ? `?category=${encodeURIComponent(category)}` : '';
  return fetchAPI<MockTest[]>(`/mock-tests${query}`);
}

export async function getMockTestById(id: string): Promise<{ test: MockTest, questions: any[] }> {
  const data = await fetchAPI<{ test: MockTest, questions: any[] }>(`/mock-tests?id=${id}`);
  // Parse options from JSON string to array for each question
  if (data.questions) {
    data.questions = data.questions.map(q => ({
      ...q,
      options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options
    }));
  }
  return data;
}

// Admin Mock Test Endpoints
export async function createMockTest(data: any): Promise<{ error: Error | null; test?: MockTest }> {
  try {
    const test = await fetchAPI<MockTest>('/mock-tests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null, test };
  } catch (e: any) {
    return { error: e };
  }
}

export async function updateMockTest(id: string, data: any): Promise<{ error: Error | null; test?: MockTest }> {
  try {
    const test = await fetchAPI<MockTest>(`/mock-tests/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null, test };
  } catch (e: any) {
    return { error: e };
  }
}

export async function deleteMockTest(id: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/mock-tests/${id}`, { method: 'DELETE' });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function submitMockTest(data: { user_id: string, test_id: string, score: number, total_questions: number, correct_answers: number }): Promise<TestResult> {
  return fetchAPI<TestResult>('/mock-tests/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

export async function getMyAttemptedTestIds(): Promise<string[]> {
  return fetchAPI<string[]>('/mock-tests/my-attempts');
}

// Dashboard & Stats
export async function getStudentStats(userId: string): Promise<StudentStats> {
  try {
    const data = await fetchAPI<any>(`/student_stats?user_id=${userId}`);
    if (!data) throw new Error('No data received');
    return {
      enrolled_courses: data.enrolled_courses ?? data.enrolledCourses ?? 0,
      completed_lessons: data.completed_lessons ?? data.completedLessons ?? 0,
      avg_test_score: data.avg_test_score ?? data.avgTestScore ?? 0,
      active_streak: data.active_streak ?? data.activeStreak ?? 0,
      total_watch_time: data.total_watch_time ?? data.totalWatchTime ?? 0
    };
  } catch (e) {
    console.error("Error fetching student stats:", e);
    return {
      enrolled_courses: 0,
      completed_lessons: 0,
      avg_test_score: 0,
      active_streak: 0,
      total_watch_time: 0
    };
  }
}

export async function getRecentActivity(userId: string): Promise<any[]> {
  try {
    const data = await fetchAPI<any[]>(`/recent_activity?user_id=${userId}`);
    if (!Array.isArray(data)) return [];
    return data.map(item => ({
      ...item,
      type: item.type ?? item.activity_type ?? item.activityType ?? 'activity',
      title: item.title ?? item.activity_title ?? item.activityTitle ?? 'Activity'
    }));
  } catch (e) {
    console.error("Error fetching recent activity:", e);
    return [];
  }
}

export async function getPlatformStats(): Promise<{ total_users: number, total_courses: number, avatars: { url: string, name: string }[] }> {
  return fetchAPI<{ total_users: number, total_courses: number, avatars: { url: string, name: string }[] }>('/public/platform_stats');
}

// AI Management
export async function getAiConfigs(): Promise<any[]> {
  return fetchAPI<any[]>('/admin/ai-configs');
}

export async function createAiConfig(data: any): Promise<any> {
  return fetchAPI<any>('/admin/ai-configs', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export async function updateAiConfig(id: string, data: any): Promise<any> {
  return fetchAPI<any>(`/admin/ai-configs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  });
}

export async function deleteAiConfig(id: string): Promise<any> {
  return fetchAPI<any>(`/admin/ai-configs/${id}`, {
    method: 'DELETE'
  });
}

export async function triggerAiTask(
  type: 'articles' | 'tests',
  count: number = 1,
  platformName?: string,
  instructions?: string,
  topic?: string
): Promise<{ taskId: string; message: string }> {
  let endpoint = type === 'articles' ? '/admin/automation/trigger_articles' : '/admin/automation/trigger_tests';
  endpoint += `?count=${count}`;
  if (platformName) endpoint += `&platformName=${encodeURIComponent(platformName)}`;
  if (instructions) endpoint += `&instructions=${encodeURIComponent(instructions)}`;
  if (topic) endpoint += `&topic=${encodeURIComponent(topic)}`;

  return fetchAPI<{ taskId: string; message: string }>(endpoint, { method: 'POST' });
}

export async function getAutomationStatus(taskId: string): Promise<{
  taskId: string;
  total: number;
  current: number;
  status: string;
  completed: boolean;
  error?: string;
}> {
  return fetchAPI<any>(`/admin/automation/progress/${taskId}`, { method: 'GET' });
}

export async function testAiConnection(): Promise<any> {
  return fetchAPI<any>('/admin/automation/test_ai', { method: 'POST' });
}

// Certification Module
export async function claimCertificate(playlistId: string): Promise<Certificate> {
  return fetchAPI<Certificate>(`/certificates/claim/${playlistId}`, { method: 'POST' });
}

export async function verifyCertificate(certificateNo: string): Promise<any> {
  return fetchAPI<any>(`/certificates/verify/${certificateNo}`);
}

export async function getMyCertificates(): Promise<Certificate[]> {
  return fetchAPI<Certificate[]>('/certificates');
}

export async function togglePlaylistCertificate(playlistId: string): Promise<any> {
  return fetchAPI<any>(`/super-admin/playlists/${playlistId}/toggle-certificate`, { method: 'POST' });
}

// ─── Super Admin API ────────────────────

export async function getSuperAdminAnalytics(): Promise<any> {
  return fetchAPI<any>('/super-admin/analytics');
}

export async function assignUserRole(userId: string, role: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/super-admin/users/${userId}/role`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role })
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function getInstructors(): Promise<any[]> {
  try {
    return await fetchAPI<any[]>('/super-admin/instructors');
  } catch (error) {
    console.error('Failed to fetch instructors:', error);
    return [];
  }
}

export async function generateCertificate(data: {
  user_id: string;
  type: 'INTERNSHIP' | 'PROJECT';
  title: string;
  score?: number;
}): Promise<any> {
  return fetchAPI<any>('/super-admin/certificates/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

// ─── Admin Content API (Isolated) ────────────────────

export async function getMyUploadedVideos(): Promise<any[]> {
  try {
    return await fetchAPI<any[]>('/admin/content/videos');
  } catch (error) {
    console.error('Failed to fetch my videos:', error);
    return [];
  }
}

export async function uploadAdminVideo(data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/admin/content/videos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function updateAdminVideo(id: string, data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/admin/content/videos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function deleteAdminVideo(id: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/admin/content/videos/${id}`, { method: 'DELETE' });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function getAdminContentStats(): Promise<any> {
  try {
    return await fetchAPI<any>('/admin/content/stats');
  } catch (error) {
    console.error('Failed to fetch admin content stats:', error);
    return null;
  }
}


// ─── Ops Admin API ────────────────────

export async function getOpsSubjectEnrollments(): Promise<any[]> {
  return fetchAPI<any[]>('/ops-admin/enrollments/subjects');
}

export async function getOpsInternshipEnrollments(): Promise<any[]> {
  return fetchAPI<any[]>('/ops-admin/enrollments/internships');
}

export async function getOpsPaymentConfigs(): Promise<any[]> {
  return fetchAPI<any[]>('/ops-admin/payment-configs');
}

export async function saveOpsPaymentConfig(data: any): Promise<any> {
  return fetchAPI<any>('/ops-admin/payment-configs', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export async function getOpsPayments(pendingOnly: boolean = false): Promise<any[]> {
  return fetchAPI<any[]>(pendingOnly ? '/ops-admin/payments/pending' : '/ops-admin/payments');
}

export async function verifyOpsPayment(paymentId: string, approved: boolean, rejectionReason?: string): Promise<any> {
  return fetchAPI<any>(`/ops-admin/payments/${paymentId}/verify`, {
    method: 'PATCH',
    body: JSON.stringify({ approved, rejection_reason: rejectionReason })
  });
}

export async function issueOpsCertificate(data: any): Promise<any> {
  return fetchAPI<any>('/ops-admin/certificates/issue', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export async function sendOpsOfferLetter(data: any): Promise<any> {
  return fetchAPI<any>('/ops-admin/emails/offer-letter', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export async function getUserDashboardSummary(): Promise<any> {
  return fetchAPI<any>('/users/dashboard/summary');
}

// ─── Live Class Management ────────────────────

export async function createLiveClass(data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI('/live-classes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function updateLiveClass(id: string, data: any): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/live-classes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

export async function deleteLiveClass(id: string): Promise<{ error: Error | null }> {
  try {
    await fetchAPI(`/live-classes/${id}`, { method: 'DELETE' });
    return { error: null };
  } catch (e: any) {
    return { error: e };
  }
}

// ─── Referrals ──────────────────────────────────────────────────

export interface ReferralStats {
  total_referrals: number;
  successful_referrals: number;
  pending_referrals: number;
  expired_referrals: number;
  total_earnings: number;
  pending_rewards: number;
}

export async function getMyReferralCode(userId: string): Promise<{ referral_code: string }> {
  return fetchAPI<{ referral_code: string }>(`/referrals/my-code?user_id=${userId}`);
}

export async function getReferralStats(userId: string): Promise<ReferralStats> {
  return fetchAPI<ReferralStats>(`/referrals/stats?user_id=${userId}`);
}

export async function getReferralHistory(userId: string): Promise<any[]> {
  return fetchAPI<any[]>(`/referrals/history?user_id=${userId}`);
}

export async function applyReferralCode(code: string, referredUserId: string): Promise<{ message: string; discount_percent: number }> {
  return fetchAPI<{ message: string; discount_percent: number }>('/referrals/apply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ referral_code: code, referred_user_id: referredUserId }),
  });
}

export async function validateReferralCode(code: string): Promise<{ valid: boolean; discount_percent?: number; error?: string }> {
  return fetchAPI<{ valid: boolean; discount_percent?: number; error?: string }>('/referrals/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ referral_code: code }),
  });
}

// ─── Discount Codes ─────────────────────────────────────────────

export interface DiscountCode {
  id: string;
  code: string;
  discount_type: 'PERCENTAGE' | 'FIXED';
  discount_value: number;
  max_uses: number;
  current_uses: number;
  min_purchase_amount: number;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
  applicable_course_id: string | null;
  created_by: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export async function getDiscountCodes(): Promise<DiscountCode[]> {
  return fetchAPI<DiscountCode[]>('/admin/discount-codes');
}

export async function createDiscountCode(data: Partial<DiscountCode>): Promise<DiscountCode> {
  return fetchAPI<DiscountCode>('/admin/discount-codes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function updateDiscountCode(id: string, data: Partial<DiscountCode>): Promise<DiscountCode> {
  return fetchAPI<DiscountCode>(`/admin/discount-codes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function deleteDiscountCode(id: string): Promise<void> {
  await fetchAPI(`/admin/discount-codes/${id}`, { method: 'DELETE' });
}

export async function toggleDiscountCode(id: string): Promise<DiscountCode> {
  return fetchAPI<DiscountCode>(`/admin/discount-codes/${id}/toggle`, { method: 'POST' });
}

export async function validateDiscountCode(code: string, courseId?: string, amount?: number): Promise<{
  valid: boolean; discount_type?: string; discount_value?: number;
  discount_amount?: number; final_amount?: number; error?: string;
}> {
  return fetchAPI('/public/discount-codes/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, course_id: courseId, amount: amount?.toString() }),
  });
}

// ─── Razorpay Payments ──────────────────────────────────────────

export async function getRazorpayStatus(): Promise<{ configured: boolean; key_id: string | null }> {
  return fetchAPI('/payments/razorpay/status');
}

export interface PublicPaymentConfig {
  found: boolean;
  upi_id?: string;
  qr_image_url?: string;
  bank_details?: string;
  payment_instructions?: string;
  payment_method: 'RAZORPAY' | 'MANUAL' | 'BOTH';
  amount?: number;
}

export async function getPublicPaymentConfig(entityType: string, entityId: string): Promise<PublicPaymentConfig> {
  return fetchAPI<PublicPaymentConfig>(`/payments/razorpay/payment-config?entity_type=${entityType}&entity_id=${entityId}`);
}

export async function uploadPaymentQrCode(file: File): Promise<{ url: string; file_id: string }> {
  const formData = new FormData();
  formData.append('file', file);
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE_URL}/ops-admin/payment-configs/upload-qr`, {
    method: 'POST',
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: formData,
  });
  if (!res.ok) throw new Error('Failed to upload QR code');
  return res.json();
}

export async function createRazorpayOrder(data: {
  user_id: string;
  user_name: string;
  user_email: string;
  entity_id: string;
  entity_name: string;
  amount: string;
  discount_code?: string;
  entity_type?: string;
}): Promise<{
  order_id: string; amount: number; currency: string; key_id: string;
  original_amount: number; final_amount: number; discount_applied: boolean; discount_code: string | null;
}> {
  return fetchAPI('/payments/razorpay/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function verifyRazorpayPayment(data: {
  razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string;
}): Promise<{ success: boolean; message: string; payment_id: string; entity_id: string; amount: number }> {
  return fetchAPI('/payments/razorpay/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

// ─── Admin Payments (Ops Admin) ─────────────────────────────────

export interface PaymentRecord {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  entity_type: string;
  entity_id: string;
  amount: number;
  original_amount?: number;
  payment_method: string;
  transaction_id: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  screenshot_url?: string;
  discount_code?: string;
  created_at: string;
  verified_at?: string;
  verified_by?: string;
  rejection_reason?: string;
}

export async function getAllPayments(): Promise<PaymentRecord[]> {
  return fetchAPI<PaymentRecord[]>('/ops-admin/payments');
}

export async function verifyManualPayment(paymentId: string, approved: boolean, rejectionReason?: string): Promise<PaymentRecord> {
  return fetchAPI<PaymentRecord>(`/ops-admin/payments/${paymentId}/verify`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ approved, rejection_reason: rejectionReason }),
  });
}


// ─── Internships ────────────────────────────────────────────────

export interface Internship {
  id: string;
  title: string;
  description: string;
  duration_weeks: number;
  start_date?: string;
  end_date?: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CLOSED';
  max_participants: number;
  current_participants: number;
  thumbnail_url?: string;
  requirements?: string;
  skills: string | null;
  price?: number;
  certificate_enabled: boolean;
  offer_letter_enabled: boolean;
  is_active: boolean;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export async function getPublicInternships(): Promise<Internship[]> {
  return fetchAPI<Internship[]>('/public/internships');
}

export async function getAllInternships(): Promise<Internship[]> {
  return fetchAPI<Internship[]>('/ops-admin/internships');
}

export async function createInternship(data: Partial<Internship>): Promise<Internship> {
  return fetchAPI<Internship>('/ops-admin/internships', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function updateInternship(id: string, data: Partial<Internship>): Promise<Internship> {
  return fetchAPI<Internship>(`/ops-admin/internships/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function deleteInternship(id: string): Promise<void> {
  await fetchAPI(`/ops-admin/internships/${id}`, { method: 'DELETE' });
}

// ---------------------------------------------------------------------------
// INTERVIEW QUESTIONS
// ---------------------------------------------------------------------------

export async function getInterviewQuestions(): Promise<InterviewQuestion[]> {
    return await fetchAPI<InterviewQuestion[]>('/interview-questions');
}

export async function getInterviewQuestionById(id: string): Promise<InterviewQuestion> {
    return await fetchAPI<InterviewQuestion>(`/interview-questions/${id}`);
}

export async function createInterviewQuestion(data: Partial<InterviewQuestion>, token: string): Promise<InterviewQuestion> {
    return await fetchAPI<InterviewQuestion>('/interview-questions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
}

export async function updateInterviewQuestion(id: string, data: Partial<InterviewQuestion>, token: string): Promise<InterviewQuestion> {
    return await fetchAPI<InterviewQuestion>(`/interview-questions/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
}

export async function deleteInterviewQuestion(id: string, token: string): Promise<void> {
    return await fetchAPI<void>(`/interview-questions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
}

// ---------------------------------------------------------------------------
// PROJECTS
// ---------------------------------------------------------------------------

export async function getProjects(): Promise<Project[]> {
    return await fetchAPI<Project[]>('/projects');
}

export async function getProjectById(id: string): Promise<Project> {
    return await fetchAPI<Project>(`/projects/${id}`);
}

export async function createProject(data: Partial<Project>, token: string): Promise<Project> {
    return await fetchAPI<Project>('/projects', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
}

export async function updateProject(id: string, data: Partial<Project>, token: string): Promise<Project> {
    return await fetchAPI<Project>(`/projects/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
}

export async function deleteProject(id: string, token: string): Promise<void> {
    return await fetchAPI<void>(`/projects/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
}

// ═══════════════════════════════════════════════════════════════
//  SUPER ADMIN — Course Lock Management
// ═══════════════════════════════════════════════════════════════

export async function getSuperAdminCourses(): Promise<any[]> {
    return fetchAPI<any[]>('/super-admin/courses');
}

export async function lockCourse(courseId: string, lockedBy: string): Promise<any> {
    return fetchAPI<any>(`/super-admin/courses/${courseId}/lock`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locked_by: lockedBy })
    });
}

export async function unlockCourse(courseId: string): Promise<any> {
    return fetchAPI<any>(`/super-admin/courses/${courseId}/unlock`, {
        method: 'PUT'
    });
}

// ═══════════════════════════════════════════════════════════════
//  SUPER ADMIN — Payment Management
// ═══════════════════════════════════════════════════════════════

export async function getSuperAdminPayments(status?: string): Promise<any[]> {
    const url = status ? `/super-admin/payments?status=${status}` : '/super-admin/payments';
    return fetchAPI<any[]>(url);
}

export async function approvePayment(paymentId: string, verifiedBy: string): Promise<any> {
    return fetchAPI<any>(`/super-admin/payments/${paymentId}/approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified_by: verifiedBy })
    });
}

export async function rejectPayment(paymentId: string, verifiedBy: string, reason: string): Promise<any> {
    return fetchAPI<any>(`/super-admin/payments/${paymentId}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified_by: verifiedBy, reason })
    });
}

export async function getPaymentAnalytics(): Promise<any> {
    return fetchAPI<any>('/super-admin/payments/analytics');
}

// ═══════════════════════════════════════════════════════════════
//  SUPER ADMIN — Coupon Management
// ═══════════════════════════════════════════════════════════════

export async function getSuperAdminCoupons(): Promise<any[]> {
    return fetchAPI<any[]>('/super-admin/coupons');
}

export async function createCoupon(data: {
    code: string;
    discount_type: 'PERCENTAGE' | 'FIXED';
    discount_value: number;
    max_uses?: number;
    min_purchase_amount?: number;
    valid_from?: string;
    valid_until?: string;
    is_active?: boolean;
    applicable_course_id?: string | null;
    description?: string;
}): Promise<any> {
    return fetchAPI<any>('/super-admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
}

export async function updateCoupon(couponId: string, data: any): Promise<any> {
    return fetchAPI<any>(`/super-admin/coupons/${couponId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
}

export async function deleteCoupon(couponId: string): Promise<any> {
    return fetchAPI<any>(`/super-admin/coupons/${couponId}`, {
        method: 'DELETE'
    });
}

export async function toggleCoupon(couponId: string): Promise<any> {
    return fetchAPI<any>(`/super-admin/coupons/${couponId}/toggle`, {
        method: 'PUT'
    });
}

// ═══════════════════════════════════════════════════════════════
//  FREE ENROLLMENT (100% Coupon) — Public-facing
// ═══════════════════════════════════════════════════════════════

export async function freeEnrollWithCoupon(data: {
    user_id: string;
    entity_id: string;
    entity_type: string;
    discount_code: string;
    user_name?: string;
    user_email?: string;
    user_phone?: string;
}): Promise<any> {
    return fetchAPI<any>('/payments/razorpay/free-enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
}

// ═══════════════════════════════════════════════════════════════
//  MANUAL PAYMENT SUBMISSION (with screenshot upload)
// ═══════════════════════════════════════════════════════════════

export async function submitManualPayment(formData: FormData): Promise<any> {
    const url = `${API_BASE_URL}/payments/razorpay/submit-manual`;
    const response = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        mode: 'cors',
        body: formData,
        // No Content-Type header — browser sets multipart/form-data boundary automatically
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to submit payment');
    }
    return response.json();
}
