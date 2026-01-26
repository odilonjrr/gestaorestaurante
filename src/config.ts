const hostname = window.location.hostname;
export const API_URL = import.meta.env.VITE_API_URL || `http://${hostname}:3001`;
