import { USER_HAR_PATH } from './api';
import { readHarResponseBody } from './har';

/* Моковые токены. accessToken приложение хранит в cookie вместе с префиксом Bearer. */
export const mockAccessToken = 'Bearer mock-access-token';
export const mockRefreshToken = 'mock-refresh-token';

export const { user: mockUser } = readHarResponseBody<{
  user: { email: string; name: string };
}>(USER_HAR_PATH);
