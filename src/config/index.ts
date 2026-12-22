import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env'), quiet: true });

export default {
  NODE_ENV: process.env.NODE_ENV || 'development',
  logDir: 'logs',
};