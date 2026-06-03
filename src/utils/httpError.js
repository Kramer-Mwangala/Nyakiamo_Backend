export function createHttpError(status, message, extra = {}) {
  const error = new Error(message);
  error.status = status;
  return Object.assign(error, extra);
}