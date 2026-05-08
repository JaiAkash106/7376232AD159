export type LogLevel = 'info' | 'warn' | 'error' | 'debug';
/**
 * Reusable Logging Middleware Function
 * @param stack The stack trace or component where the log originated
 * @param level Log severity level
 * @param pkg The package or module name
 * @param message The log message
 */
export declare const Log: (stack: string, level: LogLevel, pkg: string, message: string) => Promise<void>;
