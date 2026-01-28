import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Email, EmailDirection } from '@/lib/schema';

export function useEmailActions(
  setEmailList: React.Dispatch<React.SetStateAction<Email[]>>,
  setSelectedEmail: (email: Email | null) => void,
) {
  const router = useRouter();
  const [isComposerOpen, setIsComposerOpen] = useState(false);

  const handleSendEmail = async (emailData: {
    subject: string;
    to: string;
    cc?: string;
    bcc?: string;
    content: string;
  }) => {
    try {
      const response = await fetch('/api/emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailData),
      });

      if (!response.ok) throw new Error('Failed to send email');

      const newEmail = await response.json();
      router.refresh();
      setEmailList(prev => [newEmail, ...prev]);
      setSelectedEmail(newEmail);
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  };

  const handleEmailClick = async (email: Email) => {
    setSelectedEmail(email);

    if (email.direction === EmailDirection.INCOMING && !email.isRead) {
      try {
        const response = await fetch('/api/emails', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: email.id, isRead: true }),
        });

        if (response.ok) {
          const updatedEmail = await response.json();
          setEmailList(prev => prev.map(e => e.id === email.id ? updatedEmail : e));
          setSelectedEmail(updatedEmail);
        }
      } catch (error) {
        console.error('Error marking email as read:', error);
      }
    }
  };

  const handleDeleteEmail = async (email: Email) => {
    try {
      const response = await fetch('/api/emails', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: email.id, deletedAt: true }),
      });

      if (response.ok) {
        const updatedEmail = await response.json();
        setEmailList(prev => prev.filter(e => e.id !== email.id));
        setSelectedEmail(null);
        router.refresh();
      }
    } catch (error) {
      console.error('Error deleting email:', error);
    }
  };

  return {
    isComposerOpen,
    setIsComposerOpen,
    handleSendEmail,
    handleEmailClick,
    handleDeleteEmail,
  };
}
