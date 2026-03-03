/**
 * Logger Helper
 * writeLog function matching backend-hris standard
 * Writes logs to logs/[date].log file
 */
import fs from 'fs';
import path from 'path';

export const writeLog = (message) => {
  const now = new Date();
  const date = now.toLocaleDateString('id-ID').split('/').join('');
  const logDir = path.join(process.cwd(), 'logs');
  const logFile = path.join(logDir, `${date}.log`);

  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }

  const time = now.toLocaleTimeString('id-ID');
  const fullMessage = `[${time}] ${message}\n`;

  fs.appendFileSync(logFile, fullMessage, 'utf8');
  
  // Also log to console for development
  console.log(fullMessage.trim());
};
