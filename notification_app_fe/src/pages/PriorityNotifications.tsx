import React, { useEffect, useState } from 'react';
import { Container, Typography, Box, CircularProgress, Alert } from '@mui/material';
import NotificationCard from '../components/NotificationCard';
import { fetchPriorityNotifications } from '../api';
import type { Notification } from '../types';

const PriorityNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchPriorityNotifications();
        setNotifications(data);
        setError(null);
      } catch (err) {
        setNotifications([]);
        setError(err instanceof Error ? err.message : 'Failed to load priority notifications.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md">
      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2 }}>Priority Inbox</Typography>
      
      <Alert severity="info" sx={{ mb: 4 }}>
        Showing top priority notifications sorted by algorithm (Placement &gt; Result &gt; Event + recency).
      </Alert>

      {error && <Alert severity="error" sx={{ mb: 4 }}>{error}</Alert>}

      {notifications.length === 0 ? (
        <Typography color="text.secondary">No priority notifications.</Typography>
      ) : (
        notifications.map(notification => (
          <NotificationCard key={notification.id} notification={notification} />
        ))
      )}
    </Container>
  );
};

export default PriorityNotifications;
