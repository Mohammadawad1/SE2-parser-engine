import { promises as fs } from 'fs';
import logger from './logger';

/**
 * Reads a text file and makes sure there is something in it to parse.
 * Shared by all the parsers. It logs its own errors, so a file that could not be read
 * is not reported as a file that could not be parsed.
 */
export const readTextFile = async (filePath: string): Promise<string> => {
  let content: string;
  try {
    content = await fs.readFile(filePath, 'utf-8');
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    logger.error('Cannot read file %s: %s', filePath, reason);
    throw new Error(`Cannot read file ${filePath}: ${reason}`, { cause: error });
  }

  // Some editors save a hidden BOM character at the start, and JSON.parse rejects it
  const text = content.replace(/^\uFEFF/, '');

  if (text.trim() === '') {
    logger.error('File is empty: %s', filePath);
    throw new Error(`File is empty: ${filePath}`);
  }
  return text;
};