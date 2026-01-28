'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Box, Chip, InputAdornment, TextField, Typography, Divider, Avatar, Paper, Button, Skeleton, IconButton, Collapse, Card, CardContent } from '@mui/material';
import { Email as EmailIcon, Search as SearchIcon, Star, Edit as EditIcon, Delete as DeleteIcon, ExpandMore, ExpandLess } from '@mui/icons-material';
import EmailCard from '@/components/EmailCard';
import EmailComposer from '@/components/EmailComposer';
import { Email, EmailDirection } from '@/lib/schema';
import { useEmailSearch } from '@/hooks/useEmailSearch';
import { useEmailActions } from '@/hooks/useEmailActions';
import { useThreadEmails } from '@/hooks/useThreadEmails';
import { getInitials, formatDate, formatShortDate } from '@/utils/format';
import { getTimestamp } from '@/utils/email';
import { getFilterTitle, FilterType } from '@/utils/filter';

interface ClientPageProps {
  emails: Email[];
}

function EmailContent({ 
  email, 
  onDelete, 
  threadEmails, 
  onThreadEmailClick 
}: { 
  email: Email; 
  onDelete?: () => void;
  threadEmails?: Email[];
  onThreadEmailClick?: (email: Email) => void;
}) {
  const [showThread, setShowThread] = useState(false);

  // Filter out the current email from thread emails
  const otherThreadEmails = threadEmails?.filter(e => e.id !== email.id) || [];
  const hasThreadEmails = otherThreadEmails.length > 0;

  return (
    <Paper sx={{ 
      flex: 1, 
      display: 'flex', 
      flexDirection: 'column', 
      overflow: 'auto',
      borderRadius: 0,
    }}>
      {/* Thread Emails Section */}
      {hasThreadEmails && (
        <Box sx={{ borderBottom: '1px solid', borderBottomColor: 'divider' }}>
          <Button
            onClick={() => setShowThread(!showThread)}
            fullWidth
            sx={{
              justifyContent: 'space-between',
              textTransform: 'none',
              py: 1.5,
              px: 2,
              color: 'text.secondary',
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            }}
            endIcon={showThread ? <ExpandLess /> : <ExpandMore />}
          >
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {otherThreadEmails.length} {otherThreadEmails.length === 1 ? 'other email' : 'other emails'} in this thread
            </Typography>
          </Button>
          <Collapse in={showThread}>
            <Box sx={{ maxHeight: 300, overflow: 'auto', p: 1 }}>
              {otherThreadEmails
                .sort((a, b) => getTimestamp(b.createdAt) - getTimestamp(a.createdAt))
                .map((threadEmail) => (
                  <Card
                    key={threadEmail.id}
                    onClick={() => onThreadEmailClick?.(threadEmail)}
                    sx={{
                      mb: 1,
                      cursor: 'pointer',
                      border: threadEmail.id === email.id ? '2px solid' : '1px solid',
                      borderColor: threadEmail.id === email.id ? 'primary.main' : 'divider',
                      backgroundColor: threadEmail.id === email.id ? 'action.selected' : 'background.paper',
                      '&:hover': {
                        backgroundColor: 'action.hover',
                        boxShadow: 1,
                      },
                    }}
                  >
                    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Avatar
                          sx={{
                            bgcolor: threadEmail.isImportant ? 'warning.main' : 'primary.main',
                            width: 24,
                            height: 24,
                            fontSize: '0.65rem',
                          }}
                        >
                          {getInitials(threadEmail.from)}
                        </Avatar>
                        <Typography variant="caption" sx={{ fontWeight: 600, flex: 1 }}>
                          {threadEmail.from}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatShortDate(threadEmail.createdAt)}
                        </Typography>
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{
                          fontSize: '0.75rem',
                          color: 'text.secondary',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {threadEmail.subject}
                      </Typography>
                      {threadEmail.content && (
                        <Typography
                          variant="caption"
                          sx={{
                            fontSize: '0.7rem',
                            color: 'text.secondary',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            mt: 0.5,
                          }}
                        >
                          {threadEmail.content.substring(0, 100)}...
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                ))}
            </Box>
          </Collapse>
        </Box>
      )}

      {/* Email Header */}
      <Box sx={{ p: 3, borderBottom: '1px solid', borderBottomColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
          <Avatar
            sx={{
              bgcolor: email.isImportant ? 'warning.main' : 'primary.main',
              width: 48,
              height: 48,
              fontSize: '1.25rem',
              fontWeight: 600,
            }}
          >
            {getInitials(email.from)}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {email.subject}
                </Typography>
                {email.isImportant && (
                  <Star sx={{ color: 'warning.main' }} />
                )}
              </Box>
              {onDelete && (
                <IconButton
                  onClick={onDelete}
                  color="error"
                  size="small"
                  sx={{ ml: 'auto' }}
                  aria-label="Delete email"
                >
                  <DeleteIcon />
                </IconButton>
              )}
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              From: {email.from}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              To: {email.to}
            </Typography>
            {email.cc && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                Cc: {email.cc}
              </Typography>
            )}
            {email.bcc && (
              <Typography variant="body2" color="text.secondary">
                Bcc: {email.bcc}
              </Typography>
            )}
          </Box>
        </Box>
        
        <Divider sx={{ my: 2 }} />
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Typography variant="caption" color="text.secondary">
            {formatDate(email.createdAt)}
          </Typography>
          {!email.isRead && email.direction === EmailDirection.INCOMING && (
            <Chip
              label="Unread"
              size="small"
              color="warning"
              variant="outlined"
            />
          )}
          {email.isImportant && (
            <Chip
              label="Important"
              size="small"
              color="secondary"
              variant="outlined"
            />
          )}
          <Chip
            label={email.direction === EmailDirection.INCOMING ? 'Incoming' : 'Outgoing'}
            size="small"
            color="primary"
            variant="outlined"
          />
        </Box>
      </Box>

      {/* Email Body */}
      <Box sx={{ 
        flex: 1, 
        p: 3, 
        overflow: 'auto',
        backgroundColor: 'background.paper',
      }}>
        <Typography 
          variant="body1" 
          sx={{ 
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            lineHeight: 1.6,
          }}
          data-testid="email-content-body"
        >
          {email.content || 'No content'}
        </Typography>
      </Box>
    </Paper>
  );
}

export default function ClientPage(props: ClientPageProps) {
  const { emails: initialEmails } = props;
  const searchParams = useSearchParams();
  const filter = (searchParams.get('filter') as FilterType) || 'inbox';
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(
    initialEmails.length > 0 ? initialEmails[0] : null
  );

  const { emailList, searchTerm, setSearchTerm, isSearching, setEmailList } = useEmailSearch(initialEmails);
  const { isComposerOpen, setIsComposerOpen, handleSendEmail, handleEmailClick, handleDeleteEmail } = useEmailActions(
    setEmailList,
    setSelectedEmail,
  );
  const { threadEmails } = useThreadEmails(selectedEmail);

  const handleThreadEmailClick = (email: Email) => {
    setSelectedEmail(email);
    // Scroll to top of email content
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Update selected email when email list changes
  useEffect(() => {
    if (selectedEmail && !emailList.find(e => e.id === selectedEmail.id)) {
      setSelectedEmail(emailList.length > 0 ? emailList[0] : null);
    } else if (!selectedEmail && emailList.length > 0) {
      setSelectedEmail(emailList[0]);
    }
  }, [emailList, selectedEmail]);

  const unreadCount = emailList.filter(email => !email.isRead).length;
  const importantCount = emailList.filter(email => email.isImportant).length;

  // Email list skeleton component
  const EmailListSkeleton = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 1 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Paper key={i} sx={{ p: 1.5, borderRadius: 1 }}>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Skeleton variant="circular" width={32} height={32} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="60%" height={20} />
              <Skeleton variant="text" width="40%" height={16} sx={{ mt: 0.5 }} />
              <Skeleton variant="text" width="80%" height={16} sx={{ mt: 1 }} />
            </Box>
            <Skeleton variant="text" width={60} height={16} />
          </Box>
        </Paper>
      ))}
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Left Panel - Email List */}
      <Box sx={{
        width: '400px',
        borderRight: '1px solid',
        borderRightColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'background.paper',
      }}>
        {/* Header */}
        <Box sx={{ p: 2, borderBottom: '1px solid', borderBottomColor: 'divider' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary' }}>
              {getFilterTitle(filter)}
            </Typography>
            <Button
              variant="contained"
              startIcon={<EditIcon />}
              onClick={() => setIsComposerOpen(true)}
              size="small"
              sx={{ textTransform: 'none' }}
            >
              Compose
            </Button>
          </Box>

          {/* Stats */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Chip
              label={`${emailList.length} Total`}
              size="small"
              color="primary"
              variant="outlined"
            />
            <Chip
              label={`${unreadCount} Unread`}
              size="small"
              color="warning"
              variant="outlined"
            />
            <Chip
              label={`${importantCount} Important`}
              size="small"
              color="secondary"
              variant="outlined"
            />
          </Box>
        </Box>

        {/* Search Bar */}
        <Box sx={{ p: 2, borderBottom: '1px solid', borderBottomColor: 'divider' }}>
          <TextField
            fullWidth
            placeholder="Search emails..."
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action"/>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                backgroundColor: 'background.default',
              },
            }}
          />
        </Box>

        {/* Email List - Scrollable */}
        <Box sx={{
          flex: 1,
          overflow: 'auto',
          p: 1,
        }} data-testid="email-list">
          {isSearching ? (
            <EmailListSkeleton />
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {emailList.length > 0 ? (
                emailList.map((email: Email) => (
                  <EmailCard 
                    key={email.id} 
                    email={email}
                    onClick={() => handleEmailClick(email)}
                    isSelected={selectedEmail?.id === email.id}
                  />
                ))
              ) : (
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  py: 4,
                  textAlign: 'center'
                }}>
                  <SearchIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body1" color="text.secondary">
                    No emails found
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Try adjusting your search terms
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>

      {/* Right Panel - Email Content */}
      <Box sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'background.default',
        overflow: 'hidden',
      }} data-testid="email-content-panel">
        {selectedEmail ? (
          <EmailContent 
            email={selectedEmail} 
            onDelete={filter !== 'trash' ? () => handleDeleteEmail(selectedEmail) : undefined}
            threadEmails={threadEmails}
            onThreadEmailClick={handleThreadEmailClick}
          />
        ) : (
          <Box sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 4,
          }}>
            <Box sx={{ textAlign: 'center' }}>
              <EmailIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }}/>
              <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                Select an email to view
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Choose an email from the list to see its content here
              </Typography>
            </Box>
          </Box>
        )}
      </Box>

      {/* Email Composer Dialog */}
      <EmailComposer
        open={isComposerOpen}
        onClose={() => setIsComposerOpen(false)}
        onSend={handleSendEmail}
      />
    </Box>
  );
}
