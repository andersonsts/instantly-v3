'use server';

import { desc, eq, or, like, sql, and, isNull, isNotNull } from 'drizzle-orm';
import { db } from '@/lib/database';
import { emails, Email, EmailDirection } from '@/lib/schema';
import { getTimestamp, getLatestEmailPerThread } from '@/utils/email';
import { FilterType } from '@/utils/filter';

interface GetEmailsParams {
  filter?: FilterType | string;
  searchTerm?: string;
  threadId?: string;
}

/**
 * Utility function to fetch emails with filtering and search capabilities.
 * Handles all database queries for email fetching.
 * Can be used in server components, API routes, and server actions.
 */
export async function getEmails(params: GetEmailsParams = {}): Promise<Email[]> {
  const { filter = 'inbox', searchTerm, threadId } = params;

  // Build query conditions
  const conditions = [];

  // If threadId is provided, return all emails in that thread
  if (threadId) {
    conditions.push(eq(emails.threadId, threadId));
    conditions.push(isNull(emails.deletedAt));
    const threadEmails = await db
      .select()
      .from(emails)
      .where(and(...conditions))
      .orderBy(desc(emails.createdAt));
    return threadEmails;
  }

  // Apply filter conditions
  if (filter === 'inbox') {
    conditions.push(eq(emails.direction, EmailDirection.INCOMING));
    conditions.push(isNull(emails.deletedAt));
  } else if (filter === 'important') {
    conditions.push(eq(emails.isImportant, true));
    conditions.push(isNull(emails.deletedAt));
  } else if (filter === 'sent') {
    conditions.push(eq(emails.direction, EmailDirection.OUTGOING));
    conditions.push(isNull(emails.deletedAt));
  } else if (filter === 'trash') {
    conditions.push(isNotNull(emails.deletedAt));
  }

  // Apply search filter if provided (SQLite LIKE is case-insensitive by default)
  if (searchTerm) {
    const searchPattern = `%${searchTerm}%`;
    conditions.push(
      or(
        like(emails.subject, searchPattern),
        like(emails.to, searchPattern),
        sql`COALESCE(${emails.cc}, '') LIKE ${searchPattern}`,
        sql`COALESCE(${emails.bcc}, '') LIKE ${searchPattern}`,
        sql`COALESCE(${emails.content}, '') LIKE ${searchPattern}`
      )!
    );
  }

  // Execute query with conditions
  let emailList = conditions.length > 0
    ? await db.select().from(emails).where(and(...conditions)).orderBy(desc(emails.createdAt))
    : await db.select().from(emails).orderBy(desc(emails.createdAt));

  // Apply threading for inbox filter (after DB query)
  if (filter === 'inbox') {
    emailList = getLatestEmailPerThread(emailList);
    // Re-sort after threading to maintain chronological order
    emailList.sort((a, b) => getTimestamp(b.createdAt) - getTimestamp(a.createdAt));
  }

  return emailList;
}
