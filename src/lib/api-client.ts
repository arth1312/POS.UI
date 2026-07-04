export const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5281/api';
export const API_IMAGE_BASE = BASE_URL.replace('/api', '');

export async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    cache: 'no-store',
    ...options,
    headers: {
      ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    let errorMessage = `API Error: ${response.statusText}`;
    try {
      const errorData = await response.json();
      console.warn("Server Error Details:", errorData);
      if (errorData.Message) {
        errorMessage = errorData.Message;
        if (Array.isArray(errorData.Errors) && errorData.Errors.length > 0) {
          errorMessage += `: ${errorData.Errors.join(", ")}`;
        }
      }
      else if (errorData.title) errorMessage = `${errorData.title}: ${JSON.stringify(errorData.errors || {})}`;
      else if (errorData.errors) errorMessage = JSON.stringify(errorData.errors);
    } catch (e) {
      // Not a JSON error
    }
    throw new Error(errorMessage);
  }

  return response.json();
}
