import { createContext, useContext, type PropsWithChildren } from 'react';
import type { ApiAuthState } from '@/lib/api-auth';

const ApiTokenContext = createContext<ApiAuthState | null>(null);

export function ApiTokenProvider({
  value,
  children,
}: PropsWithChildren<{ value: ApiAuthState | null }>) {
  return <ApiTokenContext.Provider value={value}>{children}</ApiTokenContext.Provider>;
}

export function useApiAuth() {
  return useContext(ApiTokenContext);
}
