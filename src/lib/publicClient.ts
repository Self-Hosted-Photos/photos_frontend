import axios from 'axios'

// Separate axios instance with no auth interceptors — used for public share pages
// so that logged-out visitors are not redirected to /login.
export const publicClient = axios.create({ baseURL: '/api/v1' })
