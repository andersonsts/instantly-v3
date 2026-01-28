'use client';

import { Box, Divider, MenuList, MenuItem, ListItemText, ListItemIcon, Typography, Paper } from '@mui/material';
import InboxIcon from '@mui/icons-material/Inbox';
import StarIcon from '@mui/icons-material/Star';
import SendIcon from '@mui/icons-material/Send';
import DeleteIcon from '@mui/icons-material/Delete';
import { FilterType } from '@/utils/filter';

interface SidebarProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

export default function Sidebar({ activeFilter, onFilterChange }: SidebarProps) {
  return (
    <Paper
      elevation={1}
      sx={{
        width: 280,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 0,
        borderRight: '1px solid',
        borderRightColor: 'divider',
      }}
    >
      {/* Header */}
      <Box sx={{ p: 3, borderBottom: '1px solid', borderBottomColor: 'divider' }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          📧 Email Client
        </Typography>
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, p: 1 }}>
        <MenuList sx={{ p: 0 }}>
          <MenuItem
            onClick={() => onFilterChange('inbox')}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              backgroundColor: activeFilter === 'inbox' ? 'action.selected' : 'transparent',
              '&:hover': {
                backgroundColor: activeFilter === 'inbox' ? 'action.selected' : 'action.hover',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>
              <InboxIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary="Inbox"
              primaryTypographyProps={{
                fontWeight: activeFilter === 'inbox' ? 600 : 500,
                color: activeFilter === 'inbox' ? 'primary.main' : 'text.primary',
              }}
            />
          </MenuItem>

          <MenuItem
            onClick={() => onFilterChange('important')}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              backgroundColor: activeFilter === 'important' ? 'action.selected' : 'transparent',
              '&:hover': {
                backgroundColor: activeFilter === 'important' ? 'action.selected' : 'action.hover',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>
              <StarIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary="Important"
              primaryTypographyProps={{
                fontWeight: activeFilter === 'important' ? 600 : 500,
                color: activeFilter === 'important' ? 'primary.main' : 'text.primary',
              }}
            />
          </MenuItem>

          <MenuItem
            onClick={() => onFilterChange('sent')}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              backgroundColor: activeFilter === 'sent' ? 'action.selected' : 'transparent',
              '&:hover': {
                backgroundColor: activeFilter === 'sent' ? 'action.selected' : 'action.hover',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>
              <SendIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary="Sent"
              primaryTypographyProps={{
                fontWeight: activeFilter === 'sent' ? 600 : 500,
                color: activeFilter === 'sent' ? 'primary.main' : 'text.primary',
              }}
            />
          </MenuItem>

          <Divider sx={{ my: 2 }} />

          <MenuItem
            onClick={() => onFilterChange('trash')}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              backgroundColor: activeFilter === 'trash' ? 'action.selected' : 'transparent',
              '&:hover': {
                backgroundColor: activeFilter === 'trash' ? 'action.selected' : 'action.hover',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>
              <DeleteIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary="Trash"
              primaryTypographyProps={{
                fontWeight: activeFilter === 'trash' ? 600 : 500,
                color: activeFilter === 'trash' ? 'primary.main' : 'text.primary',
              }}
            />
          </MenuItem>
        </MenuList>
      </Box>
    </Paper>
  );
}
