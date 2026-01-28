import React from 'react';
import { desc, eq, or, like, sql, and, isNull, isNotNull } from 'drizzle-orm';
import { db } from '@/lib/database';
import { emails } from '@/lib/schema';
import ClientPage from '@/app/client-page';
import { EmailDirection } from '@/lib/schema';
import { getTimestamp, getLatestEmailPerThread } from '@/utils/email';

interface HomeProps {
  searchParams: Promise<{ search?: string; filter?: string }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const searchTerm = params?.search;
  const filter = params?.filter || 'inbox';
  
  // Build query conditions
  const conditions = [];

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
  let emailListDef = conditions.length > 0
    ? await db.select().from(emails).where(and(...conditions)).orderBy(desc(emails.createdAt))
    : await db.select().from(emails).orderBy(desc(emails.createdAt));

  // Apply threading for inbox filter (after DB query)
  if (filter === 'inbox') {
    emailListDef = getLatestEmailPerThread(emailListDef);
    // Re-sort after threading to maintain chronological order
    emailListDef.sort((a, b) => getTimestamp(b.createdAt) - getTimestamp(a.createdAt));
  }

  return (
    <ClientPage emails={emailListDef} />
  );
}

