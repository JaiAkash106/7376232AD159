"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Log = void 0;
const axios_1 = __importDefault(require("axios"));
const LOGGING_API_URL = 'http://4.224.186.213/evaluation-service/logs';
/**
 * Reusable Logging Middleware Function
 * @param stack The stack trace or component where the log originated
 * @param level Log severity level
 * @param pkg The package or module name
 * @param message The log message
 */
const Log = (stack, level, pkg, message) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const token = process.env.LOGGING_TOKEN;
        // Fallback if no token is provided for some reason, though it shouldn't happen in a proper setup
        if (!token) {
            // Since the requirement states no console.log, we just return if we can't log.
            // In a real scenario we'd throw or have a fallback mechanism.
            return;
        }
        yield axios_1.default.post(LOGGING_API_URL, {
            stack,
            level,
            package: pkg,
            message,
            timestamp: new Date().toISOString()
        }, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
    }
    catch (error) {
        // Silently fail if logging fails to prevent application crashes.
        // The strict constraints prohibit console.log.
    }
});
exports.Log = Log;
