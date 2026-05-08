export interface Notification {
  id: string;
  studentId: string;
  type: 'Placement' | 'Event' | 'Result';
  message: string;
  isRead: boolean;
  createdAt: string;
  priorityScore?: number;
}
