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
  let token = "";
  if (typeof window !== "undefined") {
    try {
      const userObjStr = localStorage.getItem('assignai_user');
      if (userObjStr) {
        const userObj = JSON.parse(userObjStr);
        if (userObj && userObj.token) {
          token = userObj.token;
        }
      }
    } catch (e) {
      console.warn("Could not parse assignai_user from localStorage", e);
    }
  }

  const headers = new Headers(options.headers || {});
  
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const attemptFetch = async (attempt) => {
    try {
      const response = await fetch(url, { ...options, headers });
      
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
            if (errText) errorMsg = errText.substring(0, 100);
          } catch(err2) {}
        }
        throw new Error(errorMsg);
      }
      return response;
    } catch (error) {
      if (attempt < retries) {
        console.warn(`[Network] fetchSecure failed on ${url}. Retrying (${attempt + 1}/${retries})...`, error.message);
        // Exponential backoff
        await new Promise(res => setTimeout(res, 1000 * Math.pow(2, attempt)));
        return attemptFetch(attempt + 1);
      }
      throw error;
    }
  };

  return attemptFetch(0);
}
