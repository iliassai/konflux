export type TokenGetter = () => Promise<string | null>;
export type ApiAuthState = {
  getToken: TokenGetter;
  isLoaded: boolean;
  userId: string | null;
  displayName?: string | null;
  email?: string | null;
};
