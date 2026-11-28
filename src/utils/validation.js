/**
 * Input validation and sanitisation utilities.
 * Prevents malformed / excessively long / non-numeric data from reaching the database.
 *
 * OWASP M4 — Insufficient Input Validation
 */

const MAX_STRING_LENGTH = 200;
const MAX_FIELD_NAME_LENGTH = 50;
const MAX_PRICE = 999999999; // ~100 crore — sensible upper bound
const MIN_YEAR = 1900;

/**
 * Trim whitespace and enforce a maximum character length.
 * Returns null for empty strings.
 */
export const sanitizeString = (str, maxLength = MAX_STRING_LENGTH) => {
    if (str == null) return null;
    const trimmed = String(str).trim();
    if (trimmed.length === 0) return null;
    return trimmed.substring(0, maxLength);
};

/**
 * Strip anything that is not a digit, then parse to integer.
 * Returns null if the result is not a valid positive number.
 */
export const sanitizeNumeric = (str) => {
    if (str == null || String(str).trim().length === 0) return null;
    const digitsOnly = String(str).replace(/[^0-9]/g, '');
    if (digitsOnly.length === 0) return null;
    const num = parseInt(digitsOnly, 10);
    if (isNaN(num) || num < 0) return null;
    return num;
};

/**
 * Validate a 4-digit year.
 * Returns the year as an integer, or null if invalid.
 */
export const validateYear = (str) => {
    const num = sanitizeNumeric(str);
    if (num == null) return null;
    const currentYear = new Date().getFullYear();
    if (num < MIN_YEAR || num > currentYear + 2) return null;
    return num;
};

/**
 * Validate a price value.
 * Returns the price as a positive integer, or null if invalid.
 */
export const validatePrice = (str) => {
    const num = sanitizeNumeric(str);
    if (num == null) return null;
    if (num > MAX_PRICE) return null;
    return num;
};

/**
 * Sanitise a custom field name for the Settings screen.
 */
export const sanitizeFieldName = (str) => {
    return sanitizeString(str, MAX_FIELD_NAME_LENGTH);
};

/**
 * Safely parse a JSON string. Returns the fallback value if parsing fails.
 */
export const safeJsonParse = (jsonString, fallback = null) => {
    if (jsonString == null) return fallback;
    try {
        return JSON.parse(jsonString);
    } catch {
        return fallback;
    }
};

/**
 * Check the main car fields before saving (used by Add Car and Exchange).
 * A car needs a plate number or a model name, and a purchase price above zero.
 * A year is optional, but if something is typed it must be a real year.
 * Fields the user switched off in Settings are not checked: pass them in `enabled`.
 * Returns an object of error messages. An empty object means everything is fine.
 */
export const validateCarInput = ({
    plate,
    model,
    year,
    price,
    enabled = { plate: true, model: true, year: true, price: true },
}) => {
    const errors = {};
    if (
        (enabled.plate || enabled.model) &&
        sanitizeString(plate) == null &&
        sanitizeString(model) == null
    ) {
        errors.vehicle = enabled.plate && enabled.model
            ? 'Enter a plate number or a model name'
            : enabled.plate ? 'Enter a plate number' : 'Enter a model name';
    }
    if (enabled.price) {
        const cleanPrice = validatePrice(price);
        if (cleanPrice == null || cleanPrice <= 0) {
            errors.price = 'Enter a purchase price above 0';
        }
    }
    if (enabled.year && sanitizeString(year) != null && validateYear(year) == null) {
        errors.year = 'Enter a valid year, like 2020';
    }
    return errors;
};
