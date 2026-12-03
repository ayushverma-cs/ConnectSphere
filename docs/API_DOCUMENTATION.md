# API documentation

The API prefix is `/api/v1`. Authenticated routes use the HttpOnly access cookie and rotate it with the HttpOnly refresh cookie. Requests and responses are JSON except avatar upload (`multipart/form-data`, field `avatar`).

The full route table, payload conventions, pagination cursor, authentication and error formats are in the [root README](../README.md#api). Protected endpoints return 401 when the access cookie is absent or invalid, 403 for membership denial, 404 for missing resources, 409 for uniqueness conflicts, and 422 for invalid input.
