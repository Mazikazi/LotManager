/**
 * Centralised logger that silences output in production builds.
 * All console.log / console.error calls in the app should route through this module.
 *
 * In development (__DEV__ === true)  → messages are printed normally.
 * In production  (__DEV__ === false) → all output is suppressed.
 */
const logger = {
    log: (...args) => {
        if (__DEV__) {
            console.log(...args);
        }
    },
    warn: (...args) => {
        if (__DEV__) {
            console.warn(...args);
        }
    },
    error: (...args) => {
        if (__DEV__) {
            console.error(...args);
        }
    },
};

export default logger;
