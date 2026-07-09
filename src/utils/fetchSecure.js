/**
 * Secure fetch wrapper that automatically injects the user's JWT token
 * from localStorage into the Authorization header.
 * Upgraded with Ultra-Max Enterprise reliability: Auto-retries and strict HTTP error checking.
 *
 * @param {string} url - The API endpoint to fetch
 * @param {RequestInit} options - Standard fetch options
 * @param {number} retries - Number of automatic retries on failure (default: 0)
 * @returns {Promise<Response>} - The fetch response
 */
export async function fetchSecure(url, options = {}, retries = 0) {
  const headers = new Headers(options.headers || {});
  
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Inject token from localStorage as a fallback if the cookie gets dropped
  try {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('assignai_token');
      if (storedToken && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${storedToken}`);
      }
    }
  } catch (e) {
    console.error("Error reading token from localStorage:", e);
  }

  // Ensure cookies are sent with the request
  const fetchOptions = {
    ...options,
    headers,
    credentials: options.credentials || 'include'
  };

  const attemptFetch = async (attempt) => {
    try {
      const response = await fetch(url, fetchOptions);
      
      // Strict HTTP check
      if (!response.ok) {
        // Try to parse the error message from the backend safely
        let errorMsg = `HTTP Error ${response.status}`;
        try {
          const errData = await response.clone().json();
          if (errData.error) errorMsg = errData.error;
          else if (errData.message) errorMsg = errData.message;
        } catch(e) {
          try {
            const errText = await response.clone().text();
            if (errText) {
              if (errText.includes('<!DOCTYPE html>') || errText.includes('__next_error__') || errText.toLowerCase().includes('<html')) {
                errorMsg = `Server error or timeout (${response.status})`;
              } else {
                errorMsg = errText.substring(0, 100);
              }
            }
          } catch(err2) {
             console.error("fetchSecure string parse fallback failed", err2);
          }
        }
        const httpError = new Error(errorMsg);
        httpError.status = response.status;
        throw httpError;
      }
      return response;
    } catch (error) {
      // Do not retry on 4xx client errors (e.g. 401 Unauthorized, 403 Forbidden, 400 Bad Request)
      if (error.status && error.status >= 400 && error.status < 500) {
        throw error;
      }
      
      if (attempt < retries) {
        // Sanitize URL for logging to prevent leaking query params (like tokens or emails)
        const safeUrl = url.split('?')[0];
        console.warn(`[Network] fetchSecure failed on ${safeUrl}. Retrying (${attempt + 1}/${retries})...`, error.message);
        // Exponential backoff
        await new Promise(res => setTimeout(res, 1000 * Math.pow(2, attempt)));
        return attemptFetch(attempt + 1);
      }
      throw error;
    }
  };

  return attemptFetch(0);
}
