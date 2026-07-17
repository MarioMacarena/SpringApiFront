let accessToken: string | null = null;

export const authStorage = {
  getAccessToken() {
    return accessToken;
  },
  setAccessToken(token: string | null) {
    accessToken = token;
  },
  clear() {
    accessToken = null;
  },
};
