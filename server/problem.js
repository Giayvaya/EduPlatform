/**
 * An error the user may see. `code` is translated by src/lib/errors.js.
 * Any other error is logged on the server and shown only as "server_error".
 */
export class Problem extends Error {
  constructor(status, code, detail) {
    super(code)
    this.status = status
    this.code = code
    this.detail = detail
  }
}
