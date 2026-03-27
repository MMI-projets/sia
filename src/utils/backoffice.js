/**
 * Backoffice utility functions
 * Shared helpers for backoffice components
 */

/**
 * Retrieves the authentication token from localStorage
 * @returns {string} The auth token, or empty string if not found
 */
export function getAuthToken() {
    const storedToken = localStorage.getItem('token') || localStorage.getItem('access_token') || '';
    let token = String(storedToken).trim();

    // Handle tokens accidentally persisted as JSON strings.
    if ((token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))) {
        token = token.slice(1, -1).trim();
    }

    // Keep only the raw token value for Authorization: Bearer <token>.
    if (token.toLowerCase().startsWith('bearer ')) {
        token = token.slice(7).trim();
    }

    if (!token) {
        return '';
    }

    // Avoid API calls with an expired JWT (best-effort client-side check).
    try {
        const parts = token.split('.');
        if (parts.length === 3) {
            const payload = JSON.parse(atob(parts[1] || ''));
            if (payload?.exp && Date.now() / 1000 > payload.exp) {
                localStorage.removeItem('token');
                localStorage.removeItem('access_token');
                localStorage.removeItem('account');
                localStorage.removeItem('role');
                return '';
            }
        }
    } catch {
        // If token cannot be decoded, keep it and let server validation decide.
    }

    return token;
}

/**
 * Reads and parses error message from a fetch response
 * @param {Response} response - The fetch response object
 * @param {string} fallbackMessage - Message to return if parsing fails
 * @returns {Promise<string>} The error message or fallback
 */
export async function readErrorMessage(response, fallbackMessage) {
    return response.text()
        .then((text) => text || fallbackMessage)
        .catch(() => fallbackMessage);
}

export function buildAuthHeaders(token = getAuthToken()) {
    if (!token) {
        return {};
    }

    return {
        Authorization: `Bearer ${token}`,
    };
}

/**
 * Formats a booking date to locale string
 * @param {string|Date} value - The date to format
 * @returns {string} Formatted date or '-' if invalid
 */
export function formatBookingDate(value) {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString();
}

/**
 * Formats booking time (currently returns as-is)
 * @param {string} value - The time string
 * @returns {string} The time value or '-' if empty
 */
export function formatBookingTime(value) {
    if (!value) return '-';
    return value;
}

