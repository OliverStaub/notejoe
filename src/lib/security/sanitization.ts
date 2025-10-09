/**
 * Input Sanitization Utilities
 * Additional sanitization for user inputs to prevent XSS and injection attacks
 */

/**
 * Sanitizes HTML by removing all tags and dangerous characters
 * Use this for user-generated content that should not contain HTML
 */
export function sanitizeHtml(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, '') // Remove inline event handlers (onclick, onerror, etc)
    .replace(/data:text\/html/gi, '') // Remove data URLs
    .trim();
}

/**
 * Sanitizes SQL-like inputs (though Supabase handles this, defense in depth)
 * Removes common SQL injection patterns
 */
export function sanitizeSql(input: string): string {
  return input
    .replace(/;/g, '') // Remove semicolons
    .replace(/--/g, '') // Remove SQL comments
    .replace(/\/\*/g, '') // Remove block comment start
    .replace(/\*\//g, '') // Remove block comment end
    .replace(/\bOR\b/gi, '') // Remove OR keyword
    .replace(/\bAND\b/gi, '') // Remove AND keyword
    .replace(/\bUNION\b/gi, '') // Remove UNION keyword
    .replace(/\bDROP\b/gi, '') // Remove DROP keyword
    .replace(/\bDELETE\b/gi, '') // Remove DELETE keyword
    .trim();
}

/**
 * Sanitizes tags - ensures they're safe for storage and display
 */
export function sanitizeTags(tags: string): string {
  return tags
    .split(',')
    .map(tag => sanitizeHtml(tag.trim()))
    .filter(tag => tag.length > 0 && tag.length <= 50) // Max 50 chars per tag
    .slice(0, 20) // Max 20 tags
    .join(',');
}

/**
 * Sanitizes URLs - ensures they're safe to use
 */
export function sanitizeUrl(url: string): string | null {
  try {
    const parsed = new URL(url);

    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Sanitizes file names
 */
export function sanitizeFileName(fileName: string): string {
  return fileName
    .replace(/[^a-zA-Z0-9._-]/g, '_') // Replace special chars with underscore
    .replace(/\.{2,}/g, '.') // Remove multiple dots
    .slice(0, 255); // Max length
}

/**
 * Rate limiting helper - simple in-memory rate limiter
 * For production, use a more robust solution like Redis
 */
class RateLimiter {
  private attempts: Map<string, { count: number; resetAt: number }> = new Map();
  private cleanupInterval: NodeJS.Timeout;

  constructor() {
    // Clean up old entries every minute
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [key, value] of this.attempts.entries()) {
        if (now > value.resetAt) {
          this.attempts.delete(key);
        }
      }
    }, 60000);
  }

  /**
   * Check if an action is rate limited
   * @param key Unique identifier (e.g., user ID or IP)
   * @param maxAttempts Maximum attempts allowed
   * @param windowMs Time window in milliseconds
   * @returns true if allowed, false if rate limited
   */
  isAllowed(key: string, maxAttempts: number, windowMs: number): boolean {
    const now = Date.now();
    const attempt = this.attempts.get(key);

    if (!attempt || now > attempt.resetAt) {
      this.attempts.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }

    if (attempt.count >= maxAttempts) {
      return false;
    }

    attempt.count++;
    return true;
  }

  /**
   * Reset rate limit for a key
   */
  reset(key: string): void {
    this.attempts.delete(key);
  }

  /**
   * Clean up and stop the interval
   */
  destroy(): void {
    clearInterval(this.cleanupInterval);
    this.attempts.clear();
  }
}

export const rateLimiter = new RateLimiter();

/**
 * CSRF token utilities (for future use with server actions)
 */
export function generateCsrfToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

export function verifyCsrfToken(token: string, expectedToken: string): boolean {
  if (!token || !expectedToken) return false;
  return token === expectedToken;
}

/**
 * Content Security Policy helper
 */
export const contentSecurityPolicy = {
  'default-src': ["'self'"],
  'script-src': ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // Next.js requires unsafe-eval in dev
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'https:'],
  'font-src': ["'self'"],
  'connect-src': ["'self'", 'https://*.supabase.co'],
  'frame-ancestors': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
};

export function generateCspHeader(): string {
  return Object.entries(contentSecurityPolicy)
    .map(([key, values]) => `${key} ${values.join(' ')}`)
    .join('; ');
}
