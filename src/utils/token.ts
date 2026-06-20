/**
 * Utility functions to manage authentication tokens stored in the browser's Local Storage.
 * This allows the user to stay logged in even after refreshing the page.
 */

/**
 * Retrieves the stored access token from localStorage.
 * @returns {string | null} The saved access token string, or null if it does not exist.
 */
export const getToken = (): string | null => {
  const savedToken = localStorage.getItem('token');
  return savedToken;
};

/**
 * Saves the access token to localStorage.
 * @param {string} accessToken - The access token string to save.
 */
export const setToken = (accessToken: string): void => {
  localStorage.setItem('token', accessToken);
};

/**
 * Removes the access token from localStorage.
 */
export const removeToken = (): void => {
  localStorage.removeItem('token');
};

/**
 * Retrieves the stored refresh token from localStorage.
 * @returns {string | null} The saved refresh token string, or null if it does not exist.
 */
export const getRefreshToken = (): string | null => {
  const savedRefreshToken = localStorage.getItem('refreshToken');
  return savedRefreshToken;
};

/**
 * Saves the refresh token to localStorage.
 * @param {string} refreshTokenValue - The refresh token string to save.
 */
export const setRefreshToken = (refreshTokenValue: string): void => {
  localStorage.setItem('refreshToken', refreshTokenValue);
};

/**
 * Removes the refresh token from localStorage.
 */
export const removeRefreshToken = (): void => {
  localStorage.removeItem('refreshToken');
};

