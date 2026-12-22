import logger from '../../src/util/logger';

describe('logger', () => {
  it('should use the info level outside development', () => {
    expect(logger.level).toBe('info');
  });

  it('should log a message without throwing', () => {
    expect(() => logger.info('Logger is ready')).not.toThrow();
  });
});