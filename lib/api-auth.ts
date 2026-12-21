export type TokenGetter = () => Promise<string | null>;
export type ApiAuthState = {
  getToken: TokenGetter;
  isLoaded: boolean;
  userId: string | null;
};
