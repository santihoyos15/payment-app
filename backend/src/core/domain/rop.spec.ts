import { Ok, Err, map, flatMap, mapErr, fromPromise, toAsync } from './rop';

describe('Railway Oriented Programming (ROP)', () => {
  describe('Ok', () => {
    it('should create success result', () => {
      const result = Ok(42);
      expect(result.success).toBe(true);
      expect((result as any).value).toBe(42);
    });
  });

  describe('Err', () => {
    it('should create error result', () => {
      const result = Err(new Error('test error'));
      expect(result.success).toBe(false);
      expect((result as any).error.message).toBe('test error');
    });
  });

  describe('map', () => {
    it('should transform value on success', () => {
      const result = Ok(10);
      const mapped = map(result, (v: number) => v * 2);
      expect(mapped.success).toBe(true);
      expect((mapped as any).value).toBe(20);
    });

    it('should pass through error', () => {
      const result = Err(new Error('fail'));
      const mapped = map(result, (v: number) => v * 2);
      expect(mapped.success).toBe(false);
    });
  });

  describe('flatMap', () => {
    it('should chain success results', () => {
      const result = Ok(10);
      const chained = flatMap(result, (v: number) => Ok(v * 2));
      expect(chained.success).toBe(true);
      expect((chained as any).value).toBe(20);
    });

    it('should pass through error', () => {
      const result = Err(new Error('fail'));
      const chained = flatMap(result, (v: number) => Ok(v * 2));
      expect(chained.success).toBe(false);
    });
  });

  describe('mapErr', () => {
    it('should pass through success', () => {
      const result = Ok(42);
      const mapped = mapErr(result, (e: Error) => e.message);
      expect(mapped.success).toBe(true);
      expect((mapped as any).value).toBe(42);
    });

    it('should transform error', () => {
      const result = Err(new Error('original error'));
      const mapped = mapErr(result, (e: Error) => e.message);
      expect(mapped.success).toBe(false);
      expect((mapped as any).error).toBe('original error');
    });
  });

  describe('toAsync', () => {
    it('should convert success to resolved promise', async () => {
      const result = Ok(42);
      const value = await toAsync(result);
      expect(value).toBe(42);
    });

    it('should convert error to rejected promise', async () => {
      const result = Err(new Error('fail'));
      await expect(toAsync(result)).rejects.toThrow('fail');
    });
  });

  describe('fromPromise', () => {
    it('should convert resolved promise to Ok', async () => {
      const promise = Promise.resolve(42);
      const result = await fromPromise(promise);
      expect(result.success).toBe(true);
      expect((result as any).value).toBe(42);
    });

    it('should convert rejected promise to Err', async () => {
      const promise = Promise.reject(new Error('fail'));
      const result = await fromPromise(promise);
      expect(result.success).toBe(false);
      expect((result as any).error.message).toBe('fail');
    });
  });
});
