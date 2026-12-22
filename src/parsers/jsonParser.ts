import logger from '../util/logger';
import { readTextFile } from '../util/readTextFile';

/**
 * Reads a JSON file and returns its content as a JavaScript value.
 * The result is `unknown` because the file decides its shape, so the caller has to check it.
 */
export const parseJSON = async (filePath: string): Promise<unknown> => {
  try {
    const content = await readTextFile(filePath);
    return JSON.parse(content);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    logger.error('Failed to parse JSON file %s: %s', filePath, reason);
    throw new Error(`Failed to parse JSON file ${filePath}: ${reason}`, { cause: error });
  }
};