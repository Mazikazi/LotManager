import { StyleSheet } from 'react-native';
import { createShadow } from '../utils/spacing';

/**
 * Styles specific to CarListScreen.
 * Factory function accepting theme for dynamic theme support.
 */
export const createCarListStyles = (theme) => StyleSheet.create({
    // ── Total Value Card ──────────────────────────────────────────────────
    totalCard: {
        backgroundColor: theme.primaryAccent,
        margin: 16,
        padding: 20,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        ...createShadow(theme, 'medium'),
    },
    totalCardIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    totalCardIconText: {
        fontSize: 30,
    },
    totalCardContent: {
        flex: 1,
    },
    totalLabel: {
        color: theme.onAccent,
        fontSize: 14,
        marginBottom: 6,
        opacity: 0.9,
    },
    totalValue: {
        color: theme.onAccent,
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    totalCount: {
        color: theme.onAccent,
        fontSize: 13,
        opacity: 0.8,
    },

    // ── Full Card Price & Actions ─────────────────────────────────────────
    carPrice: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.accentText,
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 4,
    },
    // Sell is the main action (solid). Exchange is the quieter one (outline).
    exchangeButton: {
        flex: 1,
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: theme.primaryAccent,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    exchangeButtonText: {
        color: theme.textPrimary,
        fontSize: 15,
        fontWeight: '600',
    },
    sellButton: {
        flex: 1,
        backgroundColor: theme.primaryAccent,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: theme.primaryAccent,
        alignItems: 'center',
    },
    sellButtonText: {
        color: theme.onAccent,
        fontSize: 15,
        fontWeight: 'bold',
    },

    // ── Compact Card Extras ───────────────────────────────────────────────
    carInfoCompact: {
        fontSize: 12,
        color: theme.textSecondary,
        marginBottom: 6,
    },
    carPriceCompact: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.accentText,
    },
    actionButtonsCompact: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 8,
    },
    exchangeButtonCompact: {
        minHeight: 48,
        minWidth: 48,
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: theme.primaryAccent,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    exchangeButtonTextCompact: {
        fontSize: 16,
    },
    sellButtonCompact: {
        minHeight: 48,
        flex: 1,
        backgroundColor: theme.primaryAccent,
        borderWidth: 2,
        borderColor: theme.primaryAccent,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    sellButtonTextCompact: {
        color: theme.onAccent,
        fontSize: 13,
        fontWeight: 'bold',
    },

    // ── Grid Card Extras ──────────────────────────────────────────────────
    actionButtonsGrid: {
        flexDirection: 'row',
        gap: 6,
        marginTop: 8,
    },
    exchangeButtonGrid: {
        minHeight: 48,
        minWidth: 48,
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: theme.primaryAccent,
        paddingVertical: 8,
        paddingHorizontal: 10,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    exchangeButtonTextGrid: {
        fontSize: 14,
    },
    sellButtonGrid: {
        minHeight: 48,
        flex: 1,
        backgroundColor: theme.primaryAccent,
        borderWidth: 2,
        borderColor: theme.primaryAccent,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    sellButtonTextGrid: {
        color: theme.onAccent,
        fontSize: 12,
        fontWeight: 'bold',
    },

    // ── Sell Modal ────────────────────────────────────────────────────────
    modalOverlay: {
        flex: 1,
        backgroundColor: theme.overlay,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: theme.cardBg,
        borderRadius: 25,
        padding: 26,
        width: '100%',
        maxWidth: 400,
        maxHeight: '80%',
        ...createShadow(theme, 'large'),
    },

    // ── Exchange Modal ────────────────────────────────────────────────────
    exchangeModalContent: {
        maxHeight: '90%',
    },
    exchangeImage: {
        width: '100%',
        height: 140,
        borderRadius: 15,
        marginBottom: 12,
    },
    photoButtonsSmall: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 16,
    },
    photoButtonSmall: {
        flex: 1,
        backgroundColor: theme.primaryAccent,
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
    },
    photoButtonSmallText: {
        fontSize: 24,
    },
    exchangeForm: {
        gap: 12,
        marginBottom: 20,
    },
    exchangeInput: {
        backgroundColor: theme.primaryBg,
        padding: 14,
        borderRadius: 12,
        fontSize: 16,
        color: theme.textPrimary,
    },
    exchangeValueSection: {
        marginBottom: 20,
    },
    exchangeValueLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: theme.accentText,
        marginBottom: 4,
    },
    exchangeValueHint: {
        fontSize: 12,
        color: theme.textSecondary,
        marginBottom: 10,
        lineHeight: 17,
    },
    oldCarCard: {
        backgroundColor: theme.primaryBg,
        padding: 14,
        borderRadius: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: theme.primaryAccent,
        borderStyle: 'dashed',
    },
    oldCarLabel: {
        fontSize: 12,
        color: theme.textSecondary,
        marginBottom: 6,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    oldCarName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.textPrimary,
        marginBottom: 6,
    },
    oldCarPriceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    oldCarPrice: {
        fontSize: 15,
        fontWeight: '600',
        color: theme.accentText,
    },
    newCarLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: theme.textPrimary,
        marginBottom: 12,
    },
    exchangePriceLabel: {
        fontSize: 13,
        fontWeight: 'bold',
        color: theme.accentText,
        marginBottom: 6,
    },
    exchangePriceInput: {
        borderColor: theme.primaryAccent,
        borderWidth: 2,
    },
});
