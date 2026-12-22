import { XMLParser, XMLValidator } from 'fast-xml-parser';
import logger from '../util/logger';
import { readTextFile } from '../util/readTextFile';

const xmlParser = new XMLParser({
  ignoreAttributes: false, // keep attributes, as keys that start with @_
  ignoreDeclaration: true, // leave the <?xml ...?> line out of the result
  parseTagValue: false, // keep values as strings, so an id like 007 stays 007
});

/**
 * Reads an XML file and returns its content as a JavaScript object.
 * A tag that repeats becomes an array. A tag that appears once stays a single value.
 */
export const parseXML = async (filePath: string): Promise<Record<string, unknown>> => {
  try {
    const content = await readTextFile(filePath);

    // XMLParser accepts broken XML without complaining, so validate it first
    const validation = XMLValidator.validate(content);
    if (validation !== true) {
      const { msg, line } = validation.err;
      throw new Error(`${msg} (line ${line})`);
    }
    return xmlParser.parse(content);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    logger.error('Failed to parse XML file %s: %s', filePath, reason);
    throw new Error(`Failed to parse XML file ${filePath}: ${reason}`, { cause: error });
  }
};