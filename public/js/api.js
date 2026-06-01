const API_URL = '/api';

export async function api(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Erro');
    return json; // <- antes era json.data
}