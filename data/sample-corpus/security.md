# Authentication Guide

Use JWT tokens for API authentication. Tokens expire after 24 hours. Refresh tokens are stored in httpOnly cookies. Never store tokens in localStorage. Rotate signing keys every 90 days.

# Rate Limiting

The API allows 100 requests per minute per API key. Exceeding the limit returns HTTP 429. Use exponential backoff with jitter. Batch requests where possible.
