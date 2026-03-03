# Backend Logging System

## Overview
Logger helper yang matching dengan backend-hris standard untuk tracking aktivitas meeting.

## File Structure
```
backend/
├── src/
│   └── utils/
│       └── logger.js          # Logger helper
└── logs/
    └── [DDMMYYYY].log         # Daily log files
```

## Log Format
```
[HH:MM:SS] [EVENT-TYPE] Message
```

## Event Types

### Connection Events
- `[CONNECT]` - User connected to socket
- `[DISCONNECT]` - User disconnected

### Meeting Events
- `[JOIN-ROOM]` - User attempting to join room
- `[CREATE-MEETING]` - New meeting created
- `[JOIN-SUCCESS]` - User successfully joined
- `[JOIN-ERROR]` - Error joining room
- `[LEAVE-ROOM]` - User leaving room
- `[END-MEETING]` - Meeting ended
- `[PARTICIPANTS-UPDATE]` - Participants list updated

### WebRTC Events
- `[WEBRTC-OFFER]` - Offer sent
- `[WEBRTC-ANSWER]` - Answer sent
- ICE candidates not logged (too verbose)

## Example Log Output

```
[10:30:15] [CONNECT] User connected: abc123xyz
[10:30:16] [JOIN-ROOM] User John (abc123xyz) attempting to join room ABCD1234
[10:30:16] [CREATE-MEETING] New meeting created: ABCD1234 by John
[10:30:16] [JOIN-SUCCESS] John (abc123xyz) joined room ABCD1234. Total participants: 1
[10:30:45] [CONNECT] User connected: def456uvw
[10:30:46] [JOIN-ROOM] User Jane (def456uvw) attempting to join room ABCD1234
[10:30:46] [JOIN-SUCCESS] Jane (def456uvw) joined room ABCD1234. Total participants: 2
[10:30:47] [WEBRTC-OFFER] From abc123xyz to def456uvw
[10:30:47] [WEBRTC-ANSWER] From def456uvw to abc123xyz
[10:35:20] [DISCONNECT] User disconnected: def456uvw
[10:35:20] [LEAVE-ROOM] User def456uvw leaving room ABCD1234
[10:35:20] [PARTICIPANTS-UPDATE] Room ABCD1234 now has 1 participants
[10:40:10] [DISCONNECT] User disconnected: abc123xyz
[10:40:10] [LEAVE-ROOM] User abc123xyz leaving room ABCD1234
[10:40:10] [END-MEETING] Room ABCD1234 ended (last participant left)
```

## Usage

### Import Logger
```javascript
import { writeLog } from '../utils/logger.js';
```

### Write Log
```javascript
writeLog('[EVENT-TYPE] Your message here');
```

### Example
```javascript
writeLog(`[JOIN-ROOM] User ${userName} attempting to join room ${roomCode}`);
```

## Features

1. **Daily Log Files**: Logs are organized by date (DDMMYYYY.log)
2. **Auto-create Directory**: logs/ folder created automatically
3. **Console Output**: Logs also printed to console for development
4. **Timestamp**: Each log entry has timestamp in Indonesian format
5. **Append Mode**: New logs appended to existing file

## Log Rotation

Logs are automatically separated by date. Old logs can be:
- Archived manually
- Deleted after X days
- Compressed for storage

## Viewing Logs

### View Today's Log
```bash
# Windows
type logs\[DDMMYYYY].log

# Linux/Mac
cat logs/[DDMMYYYY].log
```

### Tail Live Logs
```bash
# Linux/Mac
tail -f logs/[DDMMYYYY].log

# Windows PowerShell
Get-Content logs\[DDMMYYYY].log -Wait
```

### Search Logs
```bash
# Find all JOIN-ROOM events
grep "JOIN-ROOM" logs/*.log

# Find specific user
grep "abc123xyz" logs/*.log

# Find errors
grep "ERROR" logs/*.log
```

## Best Practices

1. **Use Consistent Event Types**: Stick to defined event types
2. **Include Context**: Add user ID, room code, etc.
3. **Don't Log Sensitive Data**: No passwords, tokens, etc.
4. **Keep Messages Concise**: One line per event
5. **Use Structured Format**: `[EVENT] Subject: Details`

## Maintenance

### Clean Old Logs
```bash
# Delete logs older than 30 days (Linux/Mac)
find logs/ -name "*.log" -mtime +30 -delete

# Windows PowerShell
Get-ChildItem logs\*.log | Where-Object {$_.LastWriteTime -lt (Get-Date).AddDays(-30)} | Remove-Item
```

### Archive Logs
```bash
# Compress logs by month
tar -czf logs_archive_202603.tar.gz logs/03*.log
```

## Troubleshooting

### Logs Not Created
- Check write permissions on logs/ folder
- Verify logger.js is imported correctly
- Check console for errors

### Logs Too Large
- Implement log rotation
- Reduce verbosity
- Archive old logs

### Missing Events
- Verify writeLog() is called
- Check if event is in try-catch block
- Look for errors in console
