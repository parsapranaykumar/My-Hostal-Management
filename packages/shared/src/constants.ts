export const APP_NAME = 'My Hostel Management';
export const API_PREFIX = '/api/v1';
export const DEFAULT_CURRENCY = 'INR';
export const DEFAULT_TIME_ZONE = 'Asia/Kolkata';

export const USER_ROLES = ['OWNER', 'MANAGER'] as const;
export type UserRole = (typeof USER_ROLES)[number];
