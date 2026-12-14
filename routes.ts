/** Routes accessible without authentication. */
export const publicRoutes: string[] = [];

/** Routes that require an authenticated user. */
export const protectedRoutes: string[] = [];

/** Routes used for signing in or creating an account. */
export const authRoutes: string[] = ["/auth/sign-in"];

/** Authentication API prefix; requests under this path bypass route protection. */
export const apiAuthPrefix: string = "/api/auth";

/** Default destination after successful authentication. */
export const DEFAULT_LOGIN_REDIRECT = "/";
