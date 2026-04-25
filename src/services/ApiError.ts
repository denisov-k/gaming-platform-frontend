export interface ApiErrorDetails {
  path?: string;
  message?: string;
}

export class ApiError extends Error {
  status: number | null;
  details: ApiErrorDetails[];

  constructor(message: string, status: number | null = null, details: ApiErrorDetails[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
