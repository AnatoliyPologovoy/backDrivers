declare global {
  namespace Express {
    export interface Request {
      user?: { id: string };
    }
  }
}

// Файл должен быть модулем, иначе declare global игнорируется
export {};
