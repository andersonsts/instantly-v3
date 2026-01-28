import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Avatar,
} from '@mui/material';
import {
  Star,
} from '@mui/icons-material';
import { Email, EmailDirection } from '@/lib/schema';
import { getInitials, formatEmailDate } from '@/utils/format';

interface EmailCardProps {
  email: Email;
  onClick?: () => void;
  isSelected?: boolean;
}

const EmailCard: React.FC<EmailCardProps> = ({ email, onClick, isSelected = false }) => {

  return (
    <Card
      data-testid={`email-card-${email.id}`}
      onClick={onClick}
      sx={{
        borderRadius: 1,
        boxShadow: email.isRead ? 0 : 1,
        border: isSelected ? '2px solid' : email.isRead ? '1px solid' : '2px solid',
        borderColor: isSelected ? 'primary.main' : email.isRead ? 'divider' : 'primary.main',
        backgroundColor: isSelected 
          ? 'rgba(25, 118, 210, 0.08)' 
          : email.isRead 
            ? 'background.paper' 
            : 'action.hover',
        transition: 'all 0.2s ease-in-out',
        cursor: 'pointer',
        '&:hover': {
          boxShadow: 2,
          backgroundColor: isSelected 
            ? 'rgba(25, 118, 210, 0.12)' 
            : 'action.hover',
        },
      }}
    >
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        {/* Compact Header */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 1 }}>
          <Avatar
            sx={{
              bgcolor: email.isImportant ? 'warning.main' : 'primary.main',
              width: 32,
              height: 32,
              fontSize: '0.75rem',
              fontWeight: 600,
            }}
          >
            {getInitials(email.from)}
          </Avatar>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
              <Typography
                variant="subtitle2"
                data-testid={`email-subject-${email.id}`}
                sx={{
                  fontWeight: email.isRead ? 400 : 600,
                  color: email.isRead ? 'text.secondary' : 'text.primary',
                  fontSize: '0.875rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {email.subject}
              </Typography>
              {email.isImportant && (
                <Star sx={{ color: 'warning.main', fontSize: '1rem' }} />
              )}
            </Box>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: 'block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {email.from}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              {formatEmailDate(email.createdAt)}
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.25 }}>
              {email.isImportant && (
                <Star sx={{ color: 'warning.main', fontSize: '1rem' }} />
              )}
              {!email.isRead && email.direction === EmailDirection.INCOMING && (
                <Box sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: 'primary.main',
                }} />
              )}
            </Box>
          </Box>
        </Box>

        {/* Compact Content Preview */}
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            fontSize: '0.75rem',
            lineHeight: 1.4,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            mb: 1,
          }}
        >
          {
            email.content ?
              email.content.substring(0, 30) + '...' :
              'Empty content'
          }
        </Typography>

        {/* Compact Status */}
        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
          {!email.isRead && email.direction === EmailDirection.INCOMING && (
            <Chip
              label="Unread"
              size="small"
              color="warning"
              variant="outlined"
              sx={{ fontSize: '0.65rem', height: 20 }}
            />
          )}
          {email.isImportant && (
            <Chip
              label="Important"
              size="small"
              color="secondary"
              variant="outlined"
              sx={{ fontSize: '0.65rem', height: 20 }}
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default EmailCard;
