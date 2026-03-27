/**
 * Backoffice utility functions
 * Shared helpers for backoffice components
 */

/**
 * Retrieves the authentication token from localStorage
 * @returns {string} The auth token, or empty string if not found
 */
export function getAuthToken() {
    return localStorage.getItem('token') || localStorage.getItem('access_token') || '';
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

