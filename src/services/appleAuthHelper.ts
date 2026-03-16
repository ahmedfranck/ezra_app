// Default fallback — Metro uses platform-specific files (.ios.ts / .android.ts / .web.ts)
// This file exists so TypeScript can resolve the module.
export const isAppleAvailable = (): Promise<boolean> => Promise.resolve(false);

export const doAppleSignIn = async (): Promise<{ error: { message: string } | null }> =>
  ({ error: null });
