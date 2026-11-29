/**
 * HTML escaping utility for user-supplied content interpolated into emails.
 * Prevents XSS in HTML email bodies rendered by mail clients.
 */
const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(str: string): string {
  return str.replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] || ch);
}

/**
 * Sanitizes backend / database errors to prevent leaking database table names,
 * column names, constraints, or query structure to user interfaces.
 */
export function sanitizeUserFacingError(
  err: unknown,
  fallback: string = 'An unexpected error occurred. Please try again.'
): string {
  if (!err) return fallback;
  const msg = typeof err === 'string' ? err : err instanceof Error ? err.message : String(err);

  const internalLeakPatterns = [
    /null value in column/i,
    /violates/i,
    /relation\s+["']?[\w.]+["']?/i,
    /syntax error/i,
    /pq:/i,
    /ERROR:\s*\d+/i,
    /column\s+["']?[\w.]+["']?/i,
    /foreign key/i,
    /check constraint/i,
    /duplicate key/i,
    /pg_/i,
    /select\s+/i,
    /insert\s+into/i,
  ];

  if (internalLeakPatterns.some((pattern) => pattern.test(msg))) {
    return 'We were unable to complete your request. Please try again shortly or contact support.';
  }

  return msg;
}
