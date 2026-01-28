import { NextRequest } from 'next/server';
import { db } from '@/lib/database';
import { emails, EmailDirection, EmailData } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { getEmails } from '@/actions/getEmails';

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const body = await req.json();
    
    // Validate required fields
    if (!body.subject || !body.to || !body.content) {
      return Response.json(
        { error: 'Missing required fields: subject, to, and content are required' },
        { status: 400 }
      );
    }

    // Generate a unique threadId for new emails
    const threadId = `thread-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    
    // Set default from email (in a real app, this would come from authenticated user)
    const fromEmail = body.from || 'user@example.com';

    const emailData: EmailData = {
      threadId,
      subject: body.subject,
      from: fromEmail,
      to: body.to,
      cc: body.cc || null,
      bcc: body.bcc || null,
      content: body.content,
      isRead: true, // Sent emails are marked as read by default
      isImportant: false,
      direction: EmailDirection.OUTGOING,
    };

    const [insertedEmail] = await db.insert(emails).values(emailData).returning();

    return Response.json(insertedEmail, { status: 200 });
  } catch (error) {
    console.error('Error creating email:', error);
    return Response.json(
      { error: 'Failed to create email' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const { searchParams } = new URL(req.url);
    const searchTerm = searchParams.get('search') || undefined;
    const filter = searchParams.get('filter') || 'inbox';
    const threadId = searchParams.get('threadId') || undefined;

    const allEmails = await getEmails({ filter, searchTerm, threadId });

    return Response.json(allEmails, { status: 200 });
  } catch (error) {
    console.error('Error fetching emails:', error);
    return Response.json(
      { error: 'Failed to fetch emails' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest): Promise<Response> {
  try {
    const body = await req.json();
    
    if (!body.id) {
      return Response.json(
        { error: 'Email ID is required' },
        { status: 400 }
      );
    }

    const updateData: Partial<EmailData> = {};
    if (body.isRead !== undefined) {
      updateData.isRead = body.isRead;
    }
    if (body.isImportant !== undefined) {
      updateData.isImportant = body.isImportant;
    }
    if (body.deletedAt !== undefined) {
      updateData.deletedAt = body.deletedAt ? new Date() : null;
    }

    if (Object.keys(updateData).length === 0) {
      return Response.json(
        { error: 'No fields to update' },
        { status: 400 }
      );
    }

    // Update updatedAt timestamp
    updateData.updatedAt = new Date();

    const [updatedEmail] = await db
      .update(emails)
      .set(updateData)
      .where(eq(emails.id, body.id))
      .returning();

    if (!updatedEmail) {
      return Response.json(
        { error: 'Email not found' },
        { status: 404 }
      );
    }

    return Response.json(updatedEmail, { status: 200 });
  } catch (error) {
    console.error('Error updating email:', error);
    return Response.json(
      { error: 'Failed to update email' },
      { status: 500 }
    );
  }
}
