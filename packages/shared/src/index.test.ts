import { describe, expect, it } from 'vitest';
import { API_PREFIX, APP_NAME, USER_ROLES } from './index.js';

describe('shared package exports', () => {
  it('exposes foundational app constants', () => {
    expect(APP_NAME).toBe('My Hostel Management');
    expect(API_PREFIX).toBe('/api/v1');
    expect(USER_ROLES).toEqual(['OWNER', 'MANAGER']);
  });
});
