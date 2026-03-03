import * as meetingService from '../services/meetingService.js';

// Get all meetings
export const getAllMeetings = async (req, res) => {
  try {
    const { status } = req.query;
    const meetings = await meetingService.getAllMeetings(status);
    
    res.json({
      success: true,
      data: meetings
    });
  } catch (error) {
    console.error('Error getting meetings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get meetings',
      error: error.message
    });
  }
};

// Get meeting by room code
export const getMeetingByRoomCode = async (req, res) => {
  try {
    const { roomCode } = req.params;
    const meeting = await meetingService.getMeetingByRoomCode(roomCode);
    
    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found'
      });
    }
    
    // Get participants
    const participants = await meetingService.getMeetingParticipants(meeting.id);
    
    res.json({
      success: true,
      data: {
        ...meeting,
        participants,
        hasPassword: !!meeting.room_password
      }
    });
  } catch (error) {
    console.error('Error getting meeting:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get meeting',
      error: error.message
    });
  }
};

// Verify room password
export const verifyRoomPassword = async (req, res) => {
  try {
    const { roomCode } = req.params;
    const { password } = req.body;
    
    const result = await meetingService.verifyRoomPassword(roomCode, password);
    
    if (!result.valid) {
      return res.status(401).json({
        success: false,
        message: result.message
      });
    }
    
    res.json({
      success: true,
      message: 'Password verified',
      data: {
        roomCode,
        hasPassword: !!result.meeting.room_password
      }
    });
  } catch (error) {
    console.error('Error verifying password:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify password',
      error: error.message
    });
  }
};

// Get meeting history
export const getMeetingHistory = async (req, res) => {
  try {
    const meetings = await meetingService.getMeetingHistory();
    
    res.json({
      success: true,
      data: meetings
    });
  } catch (error) {
    console.error('Error getting meeting history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get meeting history',
      error: error.message
    });
  }
};

// Create meeting (for API)
export const createMeeting = async (req, res) => {
  try {
    const { roomCode, hostName, password } = req.body;
    
    if (!roomCode || !hostName) {
      return res.status(400).json({
        success: false,
        message: 'Room code and host name are required'
      });
    }
    
    // Check if room already exists
    const existing = await meetingService.getMeetingByRoomCode(roomCode);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Room code already exists'
      });
    }
    
    const meeting = await meetingService.createMeeting(roomCode, hostName, password);
    
    res.status(201).json({
      success: true,
      message: 'Meeting created successfully',
      data: meeting
    });
  } catch (error) {
    console.error('Error creating meeting:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create meeting',
      error: error.message
    });
  }
};
