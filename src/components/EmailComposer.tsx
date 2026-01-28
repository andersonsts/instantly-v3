'use client';

import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  IconButton,
} from '@mui/material';
import { Close as CloseIcon, Send as SendIcon } from '@mui/icons-material';

interface EmailComposerProps {
  open: boolean;
  onClose: () => void;
  onSend: (emailData: {
    subject: string;
    to: string;
    cc?: string;
    bcc?: string;
    content: string;
  }) => Promise<void>;
}

const emailSchema = z.object({
  subject: z.string().min(1, 'Subject is required').trim(),
  to: z.string().min(1, 'To is required').email('Invalid email address').trim(),
  cc: z.string().refine((val) => val === '' || z.email().safeParse(val).success, {
    message: 'Invalid email address',
  }),
  bcc: z.string().refine((val) => val === '' || z.email().safeParse(val).success, {
    message: 'Invalid email address',
  }),
  content: z.string().min(1, 'Content is required').trim(),
});

type EmailFormData = z.infer<typeof emailSchema>;

export default function EmailComposer({ open, onClose, onSend }: EmailComposerProps) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      subject: '',
      to: '',
      cc: '',
      bcc: '',
      content: '',
    },
  });

  const onSubmit = async (data: EmailFormData) => {
    try {
      await onSend({
        subject: data.subject,
        to: data.to,
        cc: data.cc && data.cc.trim() !== '' ? data.cc.trim() : undefined,
        bcc: data.bcc && data.bcc.trim() !== '' ? data.bcc.trim() : undefined,
        content: data.content,
      });
      
      reset();
      onClose();
    } catch (error) {
      console.error('Error sending email:', error);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      reset();
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          minHeight: '500px',
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Box component="span" sx={{ fontWeight: 600, fontSize: '1.25rem' }}>
          New Message
        </Box>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          disabled={isSubmitting}
          sx={{ color: 'text.secondary' }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent sx={{ pt: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller
              name="to"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="To"
                  fullWidth
                  required
                  error={!!errors.to}
                  helperText={errors.to?.message}
                  disabled={isSubmitting}
                  autoFocus
                />
              )}
            />

            <Controller
              name="subject"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Subject"
                  fullWidth
                  required
                  error={!!errors.subject}
                  helperText={errors.subject?.message}
                  disabled={isSubmitting}
                />
              )}
            />

            <Controller
              name="cc"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Cc"
                  fullWidth
                  error={!!errors.cc}
                  helperText={errors.cc?.message}
                  disabled={isSubmitting}
                />
              )}
            />

            <Controller
              name="bcc"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Bcc"
                  fullWidth
                  error={!!errors.bcc}
                  helperText={errors.bcc?.message}
                  disabled={isSubmitting}
                />
              )}
            />

            <Controller
              name="content"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Content"
                  fullWidth
                  required
                  multiline
                  rows={10}
                  error={!!errors.content}
                  helperText={errors.content?.message}
                  disabled={isSubmitting}
                  sx={{
                    '& .MuiInputBase-root': {
                      alignItems: 'flex-start',
                    },
                  }}
                />
              )}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} disabled={isSubmitting} type="button">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            startIcon={<SendIcon />}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Sending...' : 'Send'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
