export const isAppleAvailable = (): Promise<boolean> => Promise.resolve(false);

export const doAppleSignIn = async (): Promise<{ error: { message: string } | null }> =>
  ({ error: null });
