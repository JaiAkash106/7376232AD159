import React, { useEffect, useState } from 'react';
import { Container, Typography, Box, CircularProgress, Select, MenuItem, FormControl, InputLabel, Alert } from '@mui/material';
import NotificationCard from '../components/NotificationCard';
import { fetchAllNotifications } from '../api';
import type { Notification } from '../types';

const AllNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchAllNotifications();
        setNotifications(data);
        setError(null);
      } catch (err) {
        setNotifications([]);
        setError(err instanceof Error ? err.message : 'Failed to load notifications.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = filter === 'All' 
    ? notifications 
    : notifications.filter(n => n.type === filter);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>All Notifications</Typography>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Filter by Type</InputLabel>
          <Select
            value={filter}
            label="Filter by Type"
            onChange={(e) => setFilter(e.target.value)}
          >
            <MenuItem value="All">All Types</MenuItem>
            <MenuItem value="Placement">Placement</MenuItem>
            <MenuItem value="Result">Result</MenuItem>
            <MenuItem value="Event">Event</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {error ? (
        <Alert severity="error" sx={{ mb: 4 }}>{error}</Alert>
      ) : filtered.length === 0 ? (
        <Typography color="text.secondary">No notifications found.</Typography>
      ) : (
        filtered.map(notification => (
          <NotificationCard key={notification.id} notification={notification} />
        ))
      )}
    </Container>
  );
};

export default AllNotifications;
