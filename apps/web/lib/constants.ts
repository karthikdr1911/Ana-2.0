// UI Constants
export const SITE_NAME = 'Ana 2.0';
export const SITE_DESCRIPTION = 'Your personal AI assistant';
export const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

// Storage Buckets
export const STORAGE_BUCKETS = {
  AVATARS: 'avatars',
  UPLOADS: 'uploads',
  TEMP: 'temp',};

// Feature Flags
export const FEATURE_FLAGS = {
  ENABLE_UPLOADS: true,
  ENABLE_VOICE_INPUT: true,
  ENABLE_MULTIMODAL: false,
};

// API Routes
export const API_ROUTES = {
  AUTH: {
    SIGN_IN: '/api/auth/signin',
    SIGN_OUT: '/api/auth/signout',
    SESSION: '/api/auth/session',
  },
  CHAT: '/api/chat',
  FILES: '/api/files',
  SETTINGS: '/api/settings',
};

// UI Messages
export const MESSAGES = {
  ERRORS: {
    UNAUTHORIZED: 'You must be logged in to access this page',
    FORBIDDEN: 'You do not have permission to access this resource',
    NOT_FOUND: 'The requested resource was not found',
    SERVER_ERROR: 'An unexpected error occurred',
    VALIDATION_ERROR: 'Please check your input and try again',
    NETWORK_ERROR: 'Network error. Please check your connection and try again',
  },
  SUCCESS: {
    PROFILE_UPDATED: 'Profile updated successfully',
    SETTINGS_SAVED: 'Settings saved successfully',
    FILE_UPLOADED: 'File uploaded successfully',
  },
};

// Time Constants
export const TIME = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
  WEEK: 7 * 24 * 60 * 60 * 1000,
};

// Default Values
export const DEFAULTS = {
  AVATAR: '/images/default-avatar.png',
  THEME: 'system',
  TIMEZONE: 'America/New_York',
  LOCALE: 'en-US',
  PAGE_SIZE: 10,
};

// Validation Regex
export const REGEX = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
  USERNAME: /^[a-zA-Z0-9_]+$/,
  URL: /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w- .\/?%&=]*)?$/,
  HEX_COLOR: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
};

// Local Storage Keys
export const STORAGE_KEYS = {
  THEME: 'theme',
  SIDEBAR_STATE: 'sidebar-state',
  RECENT_SEARCHES: 'recent-searches',
  USER_PREFERENCES: 'user-preferences',
};

// Keyboard Shortcuts
export const SHORTCUTS = {
  NEW_CHAT: 'n',
  FOCUS_SEARCH: '/',
  TOGGLE_SIDEBAR: 'b',
  TOGGLE_THEME: 't',
  ESCAPE: 'Escape',
  ENTER: 'Enter',
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
};

// Breakpoints
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
};

// Animation Durations
export const ANIMATION = {
  FAST: '150ms',
  NORMAL: '300ms',
  SLOW: '500ms',
};

// Z-Index Layers
export const Z_INDEX = {
  DROPDOWN: 1000,
  STICKY: 1020,
  FIXED: 1030,
  MODAL: 1040,
  POPOVER: 1050,
  TOOLTIP: 1060,
  NOTIFICATION: 1070,
  LOADING: 1080,
};
