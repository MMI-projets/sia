import { useState, useEffect, useCallback } from 'react';
import { buildApiEndpoints } from '../utils/apiEndpoint';

const BOOKINGS_ENDPOINT = (limit) => 
    buildApiEndpoints([
        import.meta.env.VITE_BOOKINGS_ADMIN_PATH ?? `/api/bookings/admin${limit ? `/${limit}` : ''}`,
    ])[0];

function getAuthToken() {
    return localStorage.getItem('token') || localStorage.getItem('access_token') || '';
}

async function readErrorPayload(response) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
        const json = await response.json().catch(() => null);
        if (json && typeof json === 'object') {
            return json.error || json.message || JSON.stringify(json);
        }
    }
    const text = await response.text().catch(() => '');
    return text || response.statusText || 'Unknown server error';
}

export function useBookings(limit = null) {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchBookings = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const role = localStorage.getItem('role');
            if (role && role !== 'admin') {
                setError('Access denied: admin role required.');
                setLoading(false);
                return;
            }

            const token = getAuthToken();
            if (!token) {
                setError('Missing auth token. Please log in again.');
                setLoading(false);
                return;
            }

            const endpoint = BOOKINGS_ENDPOINT(limit);
            const response = await fetch(endpoint, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const details = await readErrorPayload(response);
                const errorMsg = `GET ${endpoint} failed (${response.status}): ${details}`;
                setError(errorMsg);
                console.error(errorMsg);
                setLoading(false);
                return;
            }

            const data = await response.json();
            setBookings(Array.isArray(data) ? data : []);
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Unable to fetch bookings.';
            setError(errorMsg);
            console.error('Error fetching bookings:', err);
        } finally {
            setLoading(false);
        }
    }, [limit]);

    useEffect(() => {
        fetchBookings();
    }, [fetchBookings]);

    return { bookings, loading, error, refetch: fetchBookings };
}


