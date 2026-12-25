export type UserRole = 'user' | 'admin' | (string & {});

export type EducationType = 'high_school' | 'university' | 'other' | (string & {});

export type ContactVisibility = 'public' | 'followers' | 'private' | (string & {});

export interface AuthUserProfileSummary {
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  profile: AuthUserProfileSummary;
}

export interface UserProfile {
  userId: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  coverSupported: number | boolean;
  bio: string | null;
  statusText: string | null;
  educationType: EducationType | null;
  age: number | null;
  schoolName: string | null;
  gradeLevel: string | null;
  universityName: string | null;
  universityYear: number | null;
  contactVisibility: ContactVisibility | null;
  onboardingCompletedAt: string | null;
}

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiErrorDetail {
  code?: string;
  field?: string;
  fields?: string[];
  [key: string]: unknown;
}

export interface ApiErrorPayload {
  success?: false;
  message?: string;
  code?: string;
  error?: ApiErrorDetail;
  [key: string]: unknown;
}

export interface AuthMeResponse {
  success: true;
  data: {
    user: AuthUser;
  };
}

export interface ProfileMeResponse {
  success: true;
  message: string;
  data: {
    profile: UserProfile;
  };
}

export interface LogoutResponse {
  success: true;
  message: string;
}
