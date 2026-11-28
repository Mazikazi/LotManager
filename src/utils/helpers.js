/**
 * Format large numbers into readable shorthand (Indian numbering system).
 * Examples: 1500 -> "1.5k", 250000 -> "2.5L", 15000000 -> "1.5Cr"
 */
export const formatNumber = (num) => {
    if (num === 0) return '0';

    const absNum = Math.abs(num);

    if (absNum >= 10000000) {
        return `${(num / 10000000).toFixed(1)}Cr`; // Crores
    } else if (absNum >= 100000) {
        return `${(num / 100000).toFixed(1)}L`; // Lakhs
    } else if (absNum >= 1000) {
        return `${(num / 1000).toFixed(1)}k`; // Thousands
    } else {
        return num.toString();
    }
};


/**
 * Colours for the "days in stock" chip. Cars that sit longer get warmer colours,
 * so slow stock stands out in the list.
 *   0 to 30 days: green, 31 to 60 days: gold, over 60 days: red.
 * Returns the chip background and the text colour that is readable on it.
 */
export const getStockAge = (days, theme) => {
    if (days > 60) return { bg: theme.lossFill, fg: '#FFFFFF' };
    if (days > 30) return { bg: theme.primaryAccent, fg: theme.onAccent };
    return { bg: theme.profitFill, fg: '#FFFFFF' };
};
