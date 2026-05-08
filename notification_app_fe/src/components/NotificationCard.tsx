import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  useTheme
} from '@mui/material';
import type { ReactElement } from 'react';
import type { Notification } from '../types';
import WorkIcon from '@mui/icons-material/Work';
import EventIcon from '@mui/icons-material/Event';
import ArticleIcon from '@mui/icons-material/Article';

interface Props {
  notification: Notification;
}

const NotificationCard: React.FC<Props> = ({ notification }) => {
  const theme = useTheme();

  const getIcon = (): ReactElement | undefined => {
    switch(notification.type) {
      case 'Placement': return <WorkIcon fontSize="small" />;
      case 'Event': return <EventIcon fontSize="small" />;
      case 'Result': return <ArticleIcon fontSize="small" />;
      default: return undefined;
    }
  };

  const getColor = () => {
    switch(notification.type) {
      case 'Placement': return 'primary';
      case 'Event': return 'secondary';
      case 'Result': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Card 
      elevation={notification.isRead ? 1 : 4} 
      sx={{ 
        mb: 2, 
        borderLeft: !notification.isRead ? `6px solid ${theme.palette.primary.main}` : 'none',
        backgroundColor: notification.isRead ? theme.palette.background.default : theme.palette.background.paper,
        transition: 'transform 0.2s',
        '&:hover': {
          transform: 'translateY(-2px)'
        }
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Chip 
            icon={getIcon()} 
            label={notification.type} 
            color={getColor()} 
            size="small" 
            variant={notification.isRead ? 'outlined' : 'filled'}
          />
          <Typography variant="caption" color="text.secondary">
            {new Date(notification.createdAt).toLocaleString()}
          </Typography>
        </Box>
        <Typography
          variant="body1"
          sx={{ fontWeight: notification.isRead ? 'normal' : 'bold' }}
        >
          {notification.message}
        </Typography>
        {notification.priorityScore !== undefined && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Priority Score: {notification.priorityScore.toFixed(0)}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default NotificationCard;
