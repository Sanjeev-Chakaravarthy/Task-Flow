/**
 * @module utils/ApiResponse
 * @description Standardised API response envelope.
 * Every successful response goes through this class so clients receive a
 * predictable { success, statusCode, message, data, meta } shape.
 */

class ApiResponse {
  /**
   * @param {number}      statusCode - HTTP status code
   * @param {string}      message    - Human-readable message
   * @param {*}           [data=null] - Response payload
   * @param {Object|null} [meta=null] - Optional metadata (pagination, etc.)
   */
  constructor(statusCode, message, data = null, meta = null) {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    this.meta = meta;
  }

  /**
   * Send a generic success response.
   * @param {import('express').Response} res
   * @param {*}      data
   * @param {string} [message='Success']
   * @param {number} [statusCode=200]
   * @param {Object} [meta=null]
   * @returns {import('express').Response}
   */
  static success(res, data, message = 'Success', statusCode = 200, meta = null) {
    const response = new ApiResponse(statusCode, message, data, meta);
    return res.status(statusCode).json(response);
  }

  /**
   * Send a 201 Created response.
   * @param {import('express').Response} res
   * @param {*}      data
   * @param {string} [message='Resource created successfully']
   * @returns {import('express').Response}
   */
  static created(res, data, message = 'Resource created successfully') {
    const response = new ApiResponse(201, message, data);
    return res.status(201).json(response);
  }

  /**
   * Send a 204 No Content response (empty body).
   * @param {import('express').Response} res
   * @returns {import('express').Response}
   */
  static noContent(res) {
    return res.status(204).send();
  }
}

module.exports = ApiResponse;
