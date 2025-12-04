const USERNAME_KEY = "logix_username";

export const storage = {
  getUsername: (): string | null => {
    return localStorage.getItem(USERNAME_KEY);
  },

  setUsername: (username: string): void => {
    localStorage.setItem(USERNAME_KEY, username);
  },

  clear: (): void => {
    localStorage.removeItem(USERNAME_KEY);
  },
};
