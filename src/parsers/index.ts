import path from 'path';
import { parseCSV } from '../util/parser';
import { parseJSON } from './jsonParser';
import { parseXML } from './xmlParser';

// Picks the parser that matches the file extension
export const parseFile = async (filePath: string): Promise<unknown> => {
  const extension = path.extname(filePath).toLowerCase();

  switch (extension) {
    case '.csv':
      return parseCSV(filePath);
    case '.json':
      return parseJSON(filePath);
    case '.xml':
      return parseXML(filePath);
    default:
      throw new Error(`Unsupported file type: ${extension}`);
  }
};
