import { parseFile } from '../src/parsers';
import logger from '../src/util/logger';

jest.mock('../src/util/logger');
jest.mock('../src/parsers');

const mockedParseFile = jest.mocked(parseFile);

// index.ts calls main() as soon as it is imported, so every test imports a fresh copy of it
const runIndex = async (): Promise<void> => {
  await jest.isolateModulesAsync(async () => {
    jest.doMock('../src/parsers', () => ({ parseFile }));
    jest.doMock('../src/util/logger', () => ({ __esModule: true, default: logger }));
    await import('../src/index');
  });
  await new Promise((resolve) => setImmediate(resolve)); // let main() finish
};

describe('index', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  afterEach(() => {
    process.exitCode = undefined;
  });

  it('should log why a file was skipped and continue with the rest', async () => {
    mockedParseFile.mockRejectedValueOnce(new Error('File is empty')).mockResolvedValue([]);

    await runIndex();

    expect(logger.warn).toHaveBeenCalledTimes(1);
    expect(logger.warn).toHaveBeenCalledWith('Skipped %s: %s', 'cake-orders.csv', 'File is empty');
    expect(logger.info).toHaveBeenCalledTimes(2);
  });

  it('should log a crash and set a failing exit code', async () => {
    mockedParseFile.mockRejectedValue(new Error('File is empty'));
    jest.mocked(logger.warn).mockImplementation(() => {
      throw new Error('Crash');
    });

    await runIndex();

    expect(logger.error).toHaveBeenCalledWith('Unexpected error: %s', 'Crash');
    expect(process.exitCode).toBe(1);
  });
});
