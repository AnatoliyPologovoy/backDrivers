declare global {
  namespace Express {
    export interface Request {
      user?: { id: string };
      token?: {
        iat: Date;
        deviceId: string;
      };
      /**
       * This request's secret.
       * Optionally set by cookie-parser if secret(s) are provided.  Can be used by other middleware.
       * [Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) can be used to add your own properties.
       */
      secret?: string | undefined;
      /** Parsed cookies that have not been signed */
      cookies: Record<string, any>;
      /** Parsed cookies that have been signed */
      signedCookies: Record<string, any>;
    }
  }
}

// Файл должен быть модулем, иначе declare global игнорируется
export {};
