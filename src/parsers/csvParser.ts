import { parse } from 'csv-parse/sync';
import logger from '../util/logger';
import { readTextFile } from '../util/readTextFile';

/**
 * Reads a CSV file and returns its rows, header included, as arrays of strings.
 */
export const parseCSV = async (filePath: string): Promise<string[][]> => {
  const content = await readTextFile(filePath);

  try {
    return parse(content, { trim: true, skip_empty_lines: true });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    logger.error('Failed to parse CSV file %s: %s', filePath, reason);
    throw new Error(`Failed to parse CSV file ${filePath}: ${reason}`, { cause: error });
  }
};