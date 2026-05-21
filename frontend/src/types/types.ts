// Database types matching Supabase schema

export type UserRole = 'user' | 'admin' | 'ops_admin' | 'super_admin';
export type SubjectType = 'NEET' | 'JEE' | 'Python' | 'Java' | 'JavaScript' | 'Data Science';

export interface Subject {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  image_url?: string | null; // Optional: Added for course thumbnails
  color: string;
  is_active: boolean;
  show_as_course?: boolean;
  has_certificate?: boolean;
  created_at: string;
  updated_at: string;
}

export type CourseType = 'free' | 'paid';

export interface Playlist {
  id: string;
  subject_id: string;
  title: string;
  description: string | null;
  thumbnail_url: string;
  video_count: number;
  pdf_count: number;
  total_duration: number;
  rating: number;
  ratings_count: number;
  enrolled_count: number;
  language: string;
  author: string;
  price: number;
  order_index: number;
  is_active: boolean;
  /** Free = YouTube-style; Paid = premium (Drive video URLs). */
  course_type?: CourseType;
  /** Owning instructor (Super Admin can reassign). */
  owner_user_id?: string | null;
  has_certificate?: boolean;
  linked_internship_id?: string | null;
  combo_price?: number;
  subject?: Subject;
  created_at: string;
  updated_at: string;
}

export interface VideoProgress {
  id: string;
  user_id: string;
  video_id: string;
  playlist_id: string;
  completed: boolean;
  watch_time: number;
  last_watched_at: string;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string | null;
  username: string;
  role: UserRole;
  avatar_url: string | null;
  phone: string | null;
  full_name: string | null;
  date_of_birth: string | null;
  bio: string | null;
  facebook_url: string | null;
  twitter_url: string | null;
  linkedin_url: string | null;
  instagram_url: string | null;
  two_factor_enabled: boolean;
  two_factor_secret: string | null;
  created_at: string;
  updated_at: string;
}

export type VideoHostingType = 'youtube' | 'drive' | 's3';

export interface Video {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string;
  video_url: string;
  duration: number; // in seconds
  subject: SubjectType;
  subject_id: string | null;
  playlist_id: string | null;
  uploaded_by_id: string | null;
  s3_object_key: string | null;
  hosting_type: VideoHostingType;
  order_index: number;
  is_featured: boolean;
  created_at: string;
}

export interface PollOption {
  id: string;
  doubt_id: string;
  option_text: string;
  votes_count: number;
  created_at: string;
}

export interface LibraryResource {
  id: number;
  title: string;
  category: string;
  pdf_url: string;
  thumbnail_url?: string;
  download_url?: string;
  subject?: string;
  file_path?: string;
  file_size?: string;
}

export interface User {
  id: number;
  role: "admin" | "student";
}

export interface PDF {
  id: string; // Existing ID is string (UUID)
  title: string;
  description: string | null;
  thumbnail_url: string;
  pdf_url: string;
  download_url: string;
  category?: string;
  file_path?: string;
  file_size?: string;
  subject: SubjectType;
  subject_id: string | null;
  playlist_id: string | null;
  order_index: number;
  page_count: number | null;
  created_at: string;
}

export interface Doubt {
  id: string;
  student_id: string;
  question: string;
  image_url: string | null;
  channel: string;
  type: 'post' | 'poll' | 'code';
  code_snippet: string | null;
  status: 'pending' | 'answered';
  answered_at: string | null;
  answered_by: string | null;
  upvotes_count: number;
  upvoted?: boolean;
  poll_options?: PollOption[];
  user_vote?: string | null;
  created_at: string;
}

export interface Answer {
  id: string;
  doubt_id: string;
  expert_name: string;
  answer_text: string;
  is_expert: boolean;
  admin_id: string | null;
  created_at: string;
}

export interface UserProgress {
  id: string;
  user_id: string;
  completed_videos: number;
  total_watch_time: number; // in seconds
  progress_percentage: number;
  updated_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  video_id: string | null;
  pdf_id: string | null;
  created_at: string;
}

export interface Download {
  id: string;
  user_id: string;
  pdf_id: string;
  downloaded_at: string;
}

// Extended types with relations
export interface DoubtWithAnswers extends Doubt {
  answers: Answer[];
  student: {
    username: string;
    avatar_url: string | null;
  };
}

export interface DownloadWithPDF extends Download {
  pdf: PDF;
}

export interface AdminStatistics {
  total_users: number;
  total_videos: number;
  total_pdfs: number;
  total_doubts: number;
  unanswered_doubts: number;
}

export interface DriveFolder {
  id: number;
  folder_id: string;
  email_owner: string;
  active: boolean;
  storage_full: boolean;
  refresh_token?: string;
  storage_used_bytes: number;
  storage_limit_bytes: number;
  last_used_at?: string;
  created_at?: string;
}

export interface Credit {
  id: string;
  name: string;
  type: 'youtube' | 'college' | 'website';
  logo_url: string;
  description: string;
  course_count: number;
  link_url: string;
  badge_text?: string;
  color_theme?: string;
  created_at?: string;
}
export interface Article {
  id: string;
  title: string;
  slug: string;
  category: string;
  read_time: string;
  thumbnail_url: string;
  tags?: string;
  content?: string;
  status: 'draft' | 'published';
  author?: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
  } | null;
  created_at: string;
}

// --- New Core Features Types ---

export interface LiveClass {
  id: string;
  title: string;
  instructor_name: string;
  instructor_avatar_url?: string;
  scheduled_at: string;
  duration: number; // in minutes
  description: string | null;
  join_url: string;
  status: 'upcoming' | 'live' | 'completed';
  thumbnail_url?: string;
  created_at: string;
}

export interface LeaderboardEntry {
  user_id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  score: number;
  rank: number;
  doubts_solved: number;
  courses_completed: number;
  mcq_attempts: number;
}

export interface Question {
  id: string;
  test_id: string;
  question_text: string;
  options: string[]; // JSON array in DB
  correct_option_index: number;
  explanation?: string;
}

export interface MockTest {
  id: string;
  title: string;
  description: string | null;
  category: string;
  total_questions: number;
  duration: number; // in minutes
  passing_score: number;
  thumbnail_url?: string;
  created_at: string;
}

export interface TestResult {
  id: string;
  user_id: string;
  test_id: string;
  score: number;
  total_questions: number;
  correct_answers: number;
  percentage: number;
  completed_at: string;
}

export interface StudentStats {
  enrolled_courses: number;
  completed_lessons: number;
  avg_test_score: number;
  active_streak: number;
  total_watch_time: number;
}

export type CertificateType = 'COURSE' | 'INTERNSHIP' | 'PROJECT';

export interface Certificate {
  id: string;
  userId: string;
  playlistId: string;
  certificateNo: string;
  score: number;
  certificateType: CertificateType;
  pdfUrl?: string;
  title?: string;
  issuedAt: string;
  playlist?: Playlist; 
}

export interface AdminContentStats {
  total_videos: number;
  total_playlists?: number;
  role: UserRole;
  user_id: string;
  name: string;
}

export interface PlatformAnalytics {
  total_users: number;
  total_students: number;
  total_admins: number;
  total_videos: number;
  total_playlists: number;
  total_certificates: number;
}

// --- Internship Types (matching backend entity) ---

export type InternshipStatus = 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CLOSED';

export interface Internship {
  id: string;
  title: string;
  description: string | null;
  duration_weeks: number;
  start_date: string;
  end_date: string;
  status: InternshipStatus;
  max_participants: number;
  current_participants: number;
  thumbnail_url: string | null;
  requirements: string | null;
  skills: string | null; // Comma separated list of skills
  price?: number;
  certificate_enabled: boolean;
  offer_letter_enabled: boolean;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

