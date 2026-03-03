import pool from '../config/database.js';

// Create new meeting with optional password
export const createMeeting = async (roomCode, hostName, password = null) => {
  try {
    const [result] = await pool.query(
      'INSERT INTO meetings (room_code, room_password, host_name, status) VALUES (?, ?, ?, ?)',
      [roomCode, password, hostName, 'ONGOING']
    );
    
    const [meetings] = await pool.query(
      'SELECT * FROM meetings WHERE id = ?',
      [result.insertId]
    );
    
    return meetings[0];
  } catch (error) {
    console.error('Error creating meeting:', error);
    throw error;
  }
};

// Get meeting by room code
export const getMeetingByRoomCode = async (roomCode) => {
  try {
    const [meetings] = await pool.query(
      'SELECT * FROM meetings WHERE room_code = ?',
      [roomCode]
    );
    
    return meetings.length > 0 ? meetings[0] : null;
  } catch (error) {
    console.error('Error getting meeting:', error);
    throw error;
  }
};

// Verify room password
export const verifyRoomPassword = async (roomCode, password) => {
  try {
    const meeting = await getMeetingByRoomCode(roomCode);
    
    if (!meeting) {
      return { valid: false, message: 'Room not found' };
    }
    
    // If no password set, allow entry
    if (!meeting.room_password || meeting.room_password === '') {
      return { valid: true, meeting };
    }
    
    // Check password
    if (meeting.room_password === password) {
      return { valid: true, meeting };
    }
    
    return { valid: false, message: 'Invalid password' };
  } catch (error) {
    console.error('Error verifying password:', error);
    throw error;
  }
};

// Add participant to meeting
export const addParticipant = async (meetingId, participantName, socketId) => {
  try {
    const [result] = await pool.query(
      'INSERT INTO meeting_participants (meeting_id, participant_name, socket_id) VALUES (?, ?, ?)',
      [meetingId, participantName, socketId]
    );
    
    return { id: result.insertId, participantName, socketId };
  } catch (error) {
    console.error('Error adding participant:', error);
    throw error;
  }
};

// Update participant leave time
export const updateParticipantLeave = async (socketId) => {
  try {
    await pool.query(
      `UPDATE meeting_participants 
       SET leave_time = NOW(), 
           duration = TIMESTAMPDIFF(SECOND, join_time, NOW())
       WHERE socket_id = ? AND leave_time IS NULL`,
      [socketId]
    );
  } catch (error) {
    console.error('Error updating participant leave:', error);
    throw error;
  }
};

// End meeting
export const endMeeting = async (roomCode) => {
  try {
    await pool.query(
      'UPDATE meetings SET end_time = NOW(), status = ? WHERE room_code = ?',
      ['ENDED', roomCode]
    );
    
    return { message: 'Meeting ended successfully' };
  } catch (error) {
    console.error('Error ending meeting:', error);
    throw error;
  }
};

// Get meeting participants
export const getMeetingParticipants = async (meetingId) => {
  try {
    const [participants] = await pool.query(
      'SELECT * FROM meeting_participants WHERE meeting_id = ? ORDER BY join_time DESC',
      [meetingId]
    );
    
    return participants;
  } catch (error) {
    console.error('Error getting participants:', error);
    throw error;
  }
};

// Get active participants (still in meeting)
export const getActiveParticipants = async (meetingId) => {
  try {
    const [participants] = await pool.query(
      'SELECT * FROM meeting_participants WHERE meeting_id = ? AND leave_time IS NULL ORDER BY join_time ASC',
      [meetingId]
    );
    
    return participants;
  } catch (error) {
    console.error('Error getting active participants:', error);
    throw error;
  }
};

// Get all meetings
export const getAllMeetings = async (status = null) => {
  try {
    let query = 'SELECT * FROM meetings';
    const params = [];
    
    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const [meetings] = await pool.query(query, params);
    return meetings;
  } catch (error) {
    console.error('Error getting all meetings:', error);
    throw error;
  }
};

// Get meeting history with participants count
export const getMeetingHistory = async () => {
  try {
    const [meetings] = await pool.query(
      `SELECT m.*, 
       (SELECT COUNT(*) FROM meeting_participants WHERE meeting_id = m.id) as total_participants
       FROM meetings m
       ORDER BY m.created_at DESC
       LIMIT 100`
    );
    
    return meetings;
  } catch (error) {
    console.error('Error getting meeting history:', error);
    throw error;
  }
};
