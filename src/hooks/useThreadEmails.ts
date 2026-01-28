import { useState, useEffect } from 'react';
import { Email } from '@/lib/schema';

/**
 * Hook to fetch and manage thread emails for a selected email.
 * Automatically fetches all emails in the same thread when selectedEmail changes.
 */
export function useThreadEmails(selectedEmail: Email | null) {
  const [threadEmails, setThreadEmails] = useState<Email[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchThreadEmails = async () => {
      if (!selectedEmail) {
        setThreadEmails([]);
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch(`/api/emails?threadId=${selectedEmail.threadId}`);
        if (response.ok) {
          const emails = await response.json();
          setThreadEmails(emails);
        } else {
          setThreadEmails([]);
        }
      } catch (error) {
        console.error('Error fetching thread emails:', error);
        setThreadEmails([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchThreadEmails();
  }, [selectedEmail]);

  return { threadEmails, isLoading };
}
