import * as winston from 'winston';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';

const logLevel = process.env.LOG_LEVEL || 'info';
const logFile = process.env.LOG_FILE
  ? process.env.LOG_FILE.replace('~', os.homedir())
  : path.join(os.homedir(), '.evomap', 'logs', 'evomap.log');

const logDir = path.dirname(logFile);
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const logger = winston.createLogger({
  level: logLevel,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({
      filename: logFile,
      maxsize: 10485760, // 10MB
      maxFiles: 5,
    }),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
  ],
});

export function createLogger(component: string): winston.Logger {
  return logger.child({ component });
}

export { logger };
