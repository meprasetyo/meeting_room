export const generateRoomCode = () => {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
};

export const calculateDuration = (startTime, endTime) => {
  const start = new Date(startTime);
  const end = new Date(endTime);
  return Math.floor((end - start) / 1000); // duration in seconds
};
