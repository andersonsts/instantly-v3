/**
 * Extracts initials from an email address.
 * Takes the first 2 characters before the @ symbol and converts to uppercase.
 */
export function getInitials(email: string): string {
  return email.split('@')[0].substring(0, 2).toUpperCase();
}

/**
 * Formats a date for full display in email content view.
 * Format: "January 27, 2026, 10:30 AM"
 */
export function formatDate(date: Date | string | number): string {
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateObj.toLocaleString([], {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formats a date for short display in thread view.
 * Format: "Jan 27, 10:30 AM"
 */
export function formatShortDate(date: Date | string | number): string {
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateObj.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formats a date for email card display.
 * Shows time if less than 24 hours ago, otherwise shows date.
 */
export function formatEmailDate(date: Date | string | number): string {
  const dateObj = date instanceof Date ? date : new Date(date);
  const now = new Date();
  const diffInHours = (now.getTime() - dateObj.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 24) {
    return dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else {
    return dateObj.toLocaleDateString();
  }
}
