export type Result<T, E = Error> = 
  | { success: true; value: T }
  | { success: false; error: E };

export const Ok = <T>(value: T): Result<T, never> => ({ success: true, value });
export const Err = <E = Error>(error: E): Result<never, E> => ({ success: false, error });

export function map<T, U, E>(result: Result<T, E>, fn: (value: T) => U): Result<U, E> {
  if (result.success) {
    return Ok(fn(result.value));
  }
  return result;
}

export function flatMap<T, U, E>(result: Result<T, E>, fn: (value: T) => Result<U, E>): Result<U, E> {
  if (result.success) {
    return fn(result.value);
  }
  return result;
}

export function mapErr<T, E, F>(result: Result<T, E>, fn: (error: E) => F): Result<T, F> {
  if (result.success) {
    return result;
  }
  return Err(fn(result.error));
}

export function fromPromise<T>(promise: Promise<T>): Promise<Result<T, Error>> {
  return promise
    .then(value => Ok(value) as Result<T, Error>)
    .catch(error => Err(error) as Result<T, Error>);
}

export function toAsync<T, E>(result: Result<T, E>): Promise<T> {
  if (result.success) {
    return Promise.resolve(result.value);
  }
  return Promise.reject(result.error);
}
