import express from 'express';
import * as meetingController from '../controllers/meetingController.js';

const router = express.Router();

// Get all meetings
router.get('/meetings', meetingController.getAllMeetings);

// Get meeting history
router.get('/meetings/history', meetingController.getMeetingHistory);

// Get meeting by room code
router.get('/meetings/:roomCode', meetingController.getMeetingByRoomCode);

// Create meeting
router.post('/meetings', meetingController.createMeeting);

// Verify room password
router.post('/meetings/:roomCode/verify', meetingController.verifyRoomPassword);

export default router;
