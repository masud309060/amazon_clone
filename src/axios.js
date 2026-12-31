import axios from 'axios';
import env from './config/env';

// axios.create([config])
const instance = axios.create({
  baseURL: env.apiBaseUrl,
});

export default instance;
