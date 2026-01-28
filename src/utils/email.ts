import { Email } from '@/lib/schema';

/**
 * Safely converts a date to a timestamp number.
 * Handles Date objects, strings, or numbers.
 */
export function getTimestamp(date: Date | string | number): number {
  if (date instanceof Date) {
    return date.getTime();
  }
  if (typeof date === 'string') {
    return new Date(date).getTime();
  }
  if (typeof date === 'number') {
    return date;
  }
  return 0;
}

/**
 * Groups emails by threadId and returns only the latest email per thread.
 * The latest email is determined by createdAt timestamp, with id as tiebreaker.
 */
export function getLatestEmailPerThread(emails: Email[]): Email[] {
  const threadMap = new Map<string, Email>();
  
  for (const email of emails) {
    const existingEmail = threadMap.get(email.threadId);
    
    if (!existingEmail) {
      threadMap.set(email.threadId, email);
    } else {
      // Compare by createdAt, if equal compare by id
      const existingDate = getTimestamp(existingEmail.createdAt);
      const currentDate = getTimestamp(email.createdAt);
      
      if (currentDate > existingDate || (currentDate === existingDate && email.id > existingEmail.id)) {
        threadMap.set(email.threadId, email);
      }
    }
  }
  
  return Array.from(threadMap.values());
}
