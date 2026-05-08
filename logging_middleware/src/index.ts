import axios from 'axios';

const LOGGING_API_URL = 'http://4.224.186.213/evaluation-service/logs';

export type LogLevel = 'info' | 'warn' | 'error' | 'debug';

/**
 * Reusable Logging Middleware Function
 * @param stack The stack trace or component where the log originated
 * @param level Log severity level
 * @param pkg The package or module name
 * @param message The log message
 */
export const Log = async (
  stack: string,
  level: LogLevel,
  pkg: string,
  message: string
): Promise<void> => {
  try {
    const token = process.env.LOGGING_TOKEN;
    
    // Fallback if no token is provided for some reason, though it shouldn't happen in a proper setup
    if (!token) {
        // Since the requirement states no console.log, we just return if we can't log.
        // In a real scenario we'd throw or have a fallback mechanism.
        return;
    }

    await axios.post(
      LOGGING_API_URL,
      {
        stack,
        level,
        package: pkg,
        message,
        timestamp: new Date().toISOString()
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    // Silently fail if logging fails to prevent application crashes.
    // The strict constraints prohibit console.log.
  }
};
