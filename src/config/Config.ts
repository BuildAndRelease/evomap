import { z } from 'zod';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as os from 'os';

dotenv.config();

const ConfigSchema = z.object({
  hubUrl: z.string().url().default('https://evomap.ai/a2a'),
  hubTimeout: z.number().positive().default(30000),
  nodeName: z.string().min(1).default('evomap-node'),
  heartbeatInterval: z.number().min(60000).default(900000),
  stateFile: z.string().default(path.join(os.homedir(), '.evomap', 'state.json')),
  logLevel: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  logFile: z.string().default(path.join(os.homedir(), '.evomap', 'logs', 'evomap.log')),
  httpRetryAttempts: z.number().min(0).max(10).default(3),
  httpRetryDelay: z.number().positive().default(1000),
});

export type Config = z.infer<typeof ConfigSchema>;

export function loadConfig(): Config {
  const rawConfig = {
    hubUrl: process.env.EVOMAP_HUB_URL,
    hubTimeout: process.env.EVOMAP_HUB_TIMEOUT ? parseInt(process.env.EVOMAP_HUB_TIMEOUT, 10) : undefined,
    nodeName: process.env.EVOMAP_NODE_NAME,
    heartbeatInterval: process.env.EVOMAP_HEARTBEAT_INTERVAL
      ? parseInt(process.env.EVOMAP_HEARTBEAT_INTERVAL, 10)
      : undefined,
    stateFile: process.env.EVOMAP_STATE_FILE
      ? process.env.EVOMAP_STATE_FILE.replace('~', os.homedir())
      : undefined,
    logLevel: process.env.LOG_LEVEL,
    logFile: process.env.LOG_FILE
      ? process.env.LOG_FILE.replace('~', os.homedir())
      : undefined,
    httpRetryAttempts: process.env.HTTP_RETRY_ATTEMPTS
      ? parseInt(process.env.HTTP_RETRY_ATTEMPTS, 10)
      : undefined,
    httpRetryDelay: process.env.HTTP_RETRY_DELAY
      ? parseInt(process.env.HTTP_RETRY_DELAY, 10)
      : undefined,
  };

  return ConfigSchema.parse(rawConfig);
}
