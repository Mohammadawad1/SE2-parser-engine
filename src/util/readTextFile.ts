import { promises as fs } from 'fs';

/**
 * Reads a text file and makes sure there is something in it to parse.
 * Shared by the JSON and XML parsers, because an empty file is not valid in either format.
 */
export const readTextFile = async (filePath: string): Promise<string> => {
  const content = await fs.readFile(filePath, 'utf-8');
  // Some editors save a hidden BOM character at the start, and JSON.parse rejects it
  const text = content.replace(/^\uFEFF/, '');

  if (text.trim() === '') {
    throw new Error('File is empty');
  }
  return text;
};