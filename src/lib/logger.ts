/**
 * Pino Logger Configuration
 *
 * Provides structured logging with support for multiple log levels:
 * trace, debug, info, warn, error, silent
 *
 * Usage:
 * ```tsx
 * import { logger, createLogger } from '@/lib/logger';
 *
 * // Use default logger
 * logger.info({ article_id: '123' }, 'Article loaded');
 *
 * // Or create a contextual logger
 * const log = createLogger('ArticlePage');
 * log.debug({ articleId: '123' }, 'Loading article');
 * ```
 */

import pino from 'pino';

// Type definitions for log levels
export type LogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'silent';

/**
 * Get the log level from environment variables or defaults
 * - Production: 'info' by default
 * - Development: 'debug' by default
 * - Can be overridden with LOG_LEVEL environment variable
 */
const getLogLevel = (): LogLevel => {
	const envLevel = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_LOG_LEVEL?.toLowerCase()) || '';
	const validLevels: LogLevel[] = ['trace', 'debug', 'info', 'warn', 'error', 'silent'];

	if (envLevel && validLevels.includes(envLevel as LogLevel)) {
		return envLevel as LogLevel;
	}

	// Default to 'info' in production, 'debug' in development
	const isDev = typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'development';
	return isDev ? 'debug' : 'info';
};

/**
 * Main logger instance - use this for general logging
 */
export const logger = pino({
	level: getLogLevel(),
	browser: {
		asObject: true,
		disabled: false,
	},
	timestamp: pino.stdTimeFunctions.isoTime,
	formatters: {
		level: (label) => {
			return { level: label };
		},
	},
	serializers: {
		err: pino.stdSerializers.err,
	},
	redact: ['password', 'token', 'secret'],
});

/**
 * Create a child logger with additional context
 *
 * @param context - Either a string (component name) or an object with context data
 * @returns A new pino logger with the context attached
 *
 * @example
 * ```tsx
 * // With string (component name)
 * const articleLogger = createLogger('ArticlePage');
 *
 * // With object
 * const apiLogger = createLogger({ component: 'useApi', version: '1.0' });
 * ```
 */
export const createLogger = (context: string | Record<string, unknown>) => {
	if (typeof context === 'string') {
		return logger.child({ component: context });
	}
	return logger.child(context);
};

/**
 * Get the current log level
 */
export const getCurrentLogLevel = (): LogLevel => {
	return getLogLevel();
};

/**
 * Check if a specific log level is enabled
 */
export const isLevelEnabled = (level: LogLevel): boolean => {
	const currentLevel = getLogLevel();
	const levels: LogLevel[] = ['trace', 'debug', 'info', 'warn', 'error', 'silent'];
	return levels.indexOf(level) >= levels.indexOf(currentLevel);
};

export default logger;
