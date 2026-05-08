# Notification System Design Document

## Stage 1 â€” REST API Design & Real-Time Mechanism

### REST API Endpoints

#### 1. GET `/notifications`
Fetches a paginated list of notifications.
- **Request Headers:**
  - `Authorization: Bearer <token>`
- **Query Parameters:**
  - `page` (integer, default: 1)
  - `limit` (integer, default: 20)
  - `type` (string, optional) - e.g., 'Placement', 'Event', 'Result'
- **Response Body (200 OK):**
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "studentId": "student123",
        "type": "Placement",
        "message": "You have a new placement drive.",
        "isRead": false,
        "createdAt": "2026-05-08T10:00:00Z",
        "priorityScore": 95
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 100
    }
  }
  ```
- **Error Handling:**
  - `401 Unauthorized`: Missing or invalid token.
  - `400 Bad Request`: Invalid pagination parameters.
  - `500 Internal Server Error`: Server failure.

#### 2. GET `/notifications/unread-count`
Retrieves the total count of unread notifications for the user.
- **Request Headers:**
  - `Authorization: Bearer <token>`
- **Response Body (200 OK):**
  ```json
  {
    "unreadCount": 14
  }
  ```

#### 3. PATCH `/notifications/:id/read`
Marks a specific notification as read.
- **Request Headers:**
  - `Authorization: Bearer <token>`
- **Request Body:** None
- **Response Body (200 OK):**
  ```json
  {
    "success": true,
    "message": "Notification marked as read."
  }
  ```
- **Error Handling:**
  - `404 Not Found`: Notification does not exist.

#### 4. PATCH `/notifications/read-all`
Marks all unread notifications for the user as read.
- **Request Headers:**
  - `Authorization: Bearer <token>`
- **Response Body (200 OK):**
  ```json
  {
    "success": true,
    "message": "All notifications marked as read."
  }
  ```

#### 5. GET `/notifications/priority`
Fetches top priority notifications for the user based on urgency and type.
- **Request Headers:**
  - `Authorization: Bearer <token>`
- **Query Parameters:**
  - `limit` (integer, default: 5)
- **Response Body (200 OK):**
  ```json
  {
    "data": [ ...top priority notifications... ]
  }
  ```

### Real-Time Notification Mechanism
**Technology Choice:** WebSockets (using `Socket.io`) OR Server-Sent Events (SSE).
Given the bidirectional requirement of marking notifications as read from the client and receiving push from the server, WebSockets are optimal. However, if it's strictly server-to-client push, SSE is more lightweight.
- **Architecture:** 
  1. Client establishes a WebSocket connection upon authentication.
  2. The server authenticates the connection using the JWT.
  3. The server maintains a mapping of `studentId` -> `WebSocket/Socket.io connection`.
  4. When a new notification is generated (via bulk service), an event is emitted to the specific student's socket.
- **Reconnection Handling:**
  The client implements automatic exponential backoff reconnection. Upon reconnection, the client will fetch the `/notifications/unread-count` to sync any missed events.

### Notification JSON Schema
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Notification",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "studentId": { "type": "string" },
    "type": { "type": "string", "enum": ["Placement", "Event", "Result"] },
    "message": { "type": "string" },
    "isRead": { "type": "boolean" },
    "createdAt": { "type": "string", "format": "date-time" },
    "priorityScore": { "type": "number" }
  },
  "required": ["id", "studentId", "type", "message", "isRead", "createdAt", "priorityScore"]
}
```

---

## Stage 2 â€” Database Design

### Database Choice: PostgreSQL
**Why PostgreSQL?**
- Strong ACID compliance which guarantees data integrity for critical notifications.
- Robust indexing capabilities (B-Tree, Partial, Composite indexes) for fast read queries.
- Support for JSONB if we want to store extensible metadata.
- Proven scalability through partitioning and replication.

### Database Schema
```sql
CREATE TYPE notification_enum AS ENUM ('Placement', 'Event', 'Result');

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    studentId VARCHAR(255) NOT NULL,
    type notification_enum NOT NULL,
    message TEXT NOT NULL,
    isRead BOOLEAN DEFAULT FALSE,
    createdAt TIMESTAMPTZ DEFAULT NOW(),
    priorityScore INT DEFAULT 0
);
```

### Indexes
```sql
-- Single column indexes
CREATE INDEX idx_notifications_studentId ON notifications(studentId);
CREATE INDEX idx_notifications_isRead ON notifications(isRead);
CREATE INDEX idx_notifications_createdAt ON notifications(createdAt);
CREATE INDEX idx_notifications_type ON notifications(type);

-- Composite Index (Highly optimized for the most common query: fetching unread notifications per student ordered by time)
CREATE INDEX idx_student_unread_created ON notifications(studentId, isRead, createdAt DESC);
```

### Advanced Strategies
- **Scaling Strategy:** Read replicas for heavy GET requests.
- **Partitioning:** Range partitioning by `createdAt` (e.g., partitioned by month). Old notifications are rarely queried, so older partitions can be stored on cheaper disks or archived.
- **Pagination:** Cursor-based pagination using `createdAt` and `id` for infinite scroll instead of `OFFSET` to prevent slow queries on deep pages.
- **Caching:** Redis cache for `/unread-count` and `/priority`. Cache is invalidated or updated when a new notification is generated or marked as read.
- **DB Bottlenecks:** Heavy write loads during bulk notifications. Managed by buffering writes via a message queue (e.g., BullMQ/RabbitMQ) and batch inserting into PostgreSQL.

---

## Stage 3 â€” Query Optimization

### Query Analysis
```sql
SELECT * FROM notifications
WHERE studentID = 1042
AND isRead = false
ORDER BY createdAt ASC;
```
**Why it becomes slow:**
- **Full Table Scans:** Without a proper index, the DB scans the entire table looking for `studentID = 1042`.
- **Sorting Cost:** Sorting by `createdAt` requires loading all matched rows into memory and sorting them (`File Sort`), which is O(N log N) where N is the matched rows.
- **Index Usage:** If single-column indexes exist on `studentID` and `isRead`, the database might do an index intersection, but still has to sort the results.

### Optimized Solution
**Composite Index:**
```sql
CREATE INDEX idx_student_unread_created ON notifications(studentId, isRead, createdAt ASC);
```
With this composite index, the database goes directly to the `studentId = 1042` block, filters the `isRead = false` rows, and importantly, reads them *already sorted* by `createdAt`. Sorting cost is eliminated.
- **Computational Complexity:** Drops from O(N) scan + O(K log K) sort to roughly O(log M + K), where M is the total rows and K is the subset matching the condition.

**Cursor Pagination:**
```sql
SELECT * FROM notifications
WHERE studentID = 1042 
  AND isRead = false
  AND (createdAt, id) > ('2026-05-01T00:00:00Z', 'last_seen_uuid')
ORDER BY createdAt ASC, id ASC
LIMIT 20;
```

### Why Indexing Every Column is Bad
- **Storage Penalties:** Indexes consume disk space and RAM.
- **Write Penalties:** Every `INSERT`, `UPDATE`, or `DELETE` requires updating the index B-trees. Indexing every column heavily degrades write performance, which is detrimental to a high-volume notification system.

### Recent Placement Notifications Query
```sql
SELECT * FROM notifications
WHERE type = 'Placement'
  AND createdAt >= NOW() - INTERVAL '7 days'
ORDER BY createdAt DESC;
```

---

## Stage 4 â€” Performance Improvements

If notifications are fetched on every page load, the database will be overwhelmed. 

### Strategies
1. **Redis Caching:**
   - Cache the unread count and top priority notifications per student (`student:{id}:unread`).
   - *Pros:* Ultra-fast reads (~1ms), reduces DB load.
   - *Cons:* Cache invalidation complexity (stale data).
2. **Websocket Push Updates:**
   - Instead of fetching on page load, the client uses a persistent WS connection. Data is pushed to the client when a new notification occurs.
   - *Pros:* Real-time, zero polling overhead.
   - *Cons:* Stateful connections require memory on the server and complicated scaling (Sticky sessions or Redis Pub/Sub adapter).
3. **Pagination & Lazy Loading / Infinite Scrolling:**
   - Load only the first 10-20 notifications. Fetch more via cursor pagination when the user scrolls down.
   - *Pros:* Low initial load time, less bandwidth.
   - *Cons:* Requires slightly more complex UI logic.
4. **Batching:**
   - Batch mark-as-read requests. Instead of 1 request per notification, the client sends an array of IDs periodically.
   - *Pros:* Fewer API calls.
   - *Cons:* Potential sync issues if user closes app before the batch syncs.
5. **CDN:**
   - Serve static frontend assets via CDN, keeping server processing strictly for API logic.

---

## Stage 5 â€” Bulk Notification Architecture

### Bad Synchronous Pseudocode Analysis
```python
for student_id in student_ids:
    send_email()
    save_to_db()
    push_to_app()
```
**Shortcomings:**
- **Slow & Blocking:** Processing 10,000 students synchronously could take hours. The HTTP request generating this task will timeout.
- **Partial Failures & Retry Issues:** If `push_to_app()` fails on student 5,000, restarting the loop resends emails to the first 4,999.
- **Scalability Problems:** A single server CPU bound thread doing network I/O.

### Redesign Using Queue Architecture
We use an asynchronous, event-driven architecture using **RabbitMQ** or **BullMQ** (Redis-backed).

1. **Producer:** API receives bulk notification request and pushes a single job to `bulk_notification_queue`.
2. **Fanout Worker:** Worker reads the job, fetches student IDs, and publishes individual `send_notification` jobs for each student to the queue.
3. **Consumers:** Multiple worker services consume individual jobs concurrently.
4. **Dead Letter Queue (DLQ):** Failed jobs are sent to DLQ after 3 retries for manual inspection.
5. **Idempotency:** Each job checks if the notification `id` was already processed for the `studentId`.

### Revised Pseudocode (Worker Service)

```python
# Producer
def dispatch_bulk_notification(student_ids, payload):
    for student_id in student_ids:
        queue.add("send_notification", { "student_id": student_id, "payload": payload })

# Consumer / Worker
@queue.process("send_notification")
def process_notification(job):
    student_id = job.data.student_id
    payload = job.data.payload
    
    # Idempotency check
    if db.exists(student_id, payload.id):
        return

    try:
        # Save to DB first
        db.save_notification(student_id, payload)
        
        # Async independent tasks
        email_service.send_async(student_id, payload)
        websocket_service.push_async(student_id, payload)
    except Exception as e:
        # Fails and moves to retry logic / Dead Letter Queue
        raise e
```
