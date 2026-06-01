const API_URL = 'http://localhost:3000/api';

export async function api(endpoint, options = {}) {
    const token = localStorage.getItem('token');

    const config = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        },
        ...options
    };

    const res = await fetch(API_URL + endpoint, config);
    const data = await res.json();

    if (!data.success) {
        throw new Error(data.error || 'Erro na requisição');
    }

    return data.data;
}