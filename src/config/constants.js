export const MEETING_STATUS = {
  ONGOING: 'ONGOING',
  ENDED: 'ENDED'
};

export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin'
};

export const SOCKET_EVENTS = {
  CONNECTION: 'connection',
  DISCONNECT: 'disconnect',
  JOIN_ROOM: 'join-room',
  LEAVE_ROOM: 'leave-room',
  END_MEETING: 'end-meeting',
  WEBRTC_OFFER: 'webrtc-offer',
  WEBRTC_ANSWER: 'webrtc-answer',
  WEBRTC_ICE_CANDIDATE: 'webrtc-ice-candidate',
  ROOM_JOINED: 'room-joined',
  USER_JOINED: 'user-joined',
  USER_LEFT: 'user-left',
  PARTICIPANTS_UPDATE: 'participants-update',
  MEETING_ENDED: 'meeting-ended',
  ERROR: 'error'
};

export const JWT_CONFIG = {
  EXPIRES_IN: '7d',
  ALGORITHM: 'HS256'
};

export const BCRYPT_ROUNDS = 10;
