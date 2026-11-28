import { StyleSheet } from 'react-native';
import { createShadow } from '../utils/spacing';

/**
 * Styles specific to SoldCarsScreen.
 * Factory function accepting theme for dynamic theme support.
 */
export const createSoldCarsStyles = (theme) => StyleSheet.create({
    // ── Summary Cards ─────────────────────────────────────────────────────
    summaryContainer: {
        flexDirection: 'row',
        padding: 20,
        gap: 15,
    },
    summaryCard: {
        flex: 1,
        backgroundColor: theme.primaryAccent,
        padding: 20,
        borderRadius: 20,
        alignItems: 'center',
        ...createShadow(theme, 'medium'),
    },
    summaryCardIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    summaryCardIconText: {
        fontSize: 24,
    },
    summaryLabel: {
        color: theme.onAccent,
        fontSize: 13,
        marginBottom: 8,
        fontWeight: '600',
        opacity: 0.9,
    },
    summaryValue: {
        color: theme.onAccent,
        fontSize: 22,
        fontWeight: 'bold',
    },

    // ── Stats Bar ─────────────────────────────────────────────────────────
    statsBar: {
        flexDirection: 'row',
        backgroundColor: theme.cardBg,
        marginHorizontal: 20,
        marginBottom: 20,
        padding: 18,
        borderRadius: 20,
        ...createShadow(theme, 'small'),
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.textPrimary,
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: theme.textSecondary,
        textAlign: 'center',
    },
    statDivider: {
        width: 1,
        backgroundColor: theme.borderLight,
        marginHorizontal: 8,
    },

    // ── Full Card – Price Row & Profit ────────────────────────────────────
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    priceItem: {
        flex: 1,
    },
    priceLabel: {
        fontSize: 12,
        color: theme.textSecondary,
        marginBottom: 3,
    },
    purchasePrice: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.textSecondary,
    },
    soldPrice: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.accentText,
    },
    priceArrow: {
        paddingHorizontal: 10,
    },
    arrowText: {
        fontSize: 18,
        color: theme.textSecondary,
    },
    profitBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 12,
    },
    profitText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
    },

    // ── Compact Card – Price & Profit ─────────────────────────────────────
    compactPriceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    compactPurchasePrice: {
        fontSize: 13,
        fontWeight: '600',
        color: theme.textSecondary,
    },
    compactArrow: {
        fontSize: 13,
        color: theme.textSecondary,
    },
    compactSoldPrice: {
        fontSize: 13,
        fontWeight: '600',
        color: theme.accentText,
    },
    profitBadgeCompact: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        alignSelf: 'flex-start',
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 8,
    },
    profitTextCompact: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
    },

    // ── Grid Card – Profit ────────────────────────────────────────────────
    profitBadgeGrid: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        alignSelf: 'flex-start',
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 8,
        marginTop: 8,
    },
    profitTextGrid: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
    },

    // ── Exchange Tags ─────────────────────────────────────────────────────
    exchangeTag: {
        position: 'absolute',
        top: 10,
        right: 10,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: theme.sellButton,
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 8,
    },
    exchangeTagText: {
        color: theme.onAccent,
        fontSize: 12,
        fontWeight: 'bold',
    },
    exchangeInfoBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 12,
        backgroundColor: theme.sellButton,
        marginTop: 4,
    },
    exchangeInfoText: {
        color: theme.onAccent,
        fontSize: 13,
        fontWeight: '600',
    },
    exchangeTagCompact: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        alignSelf: 'flex-start',
        backgroundColor: theme.sellButton,
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 8,
        marginTop: 4,
    },
    exchangeTagTextCompact: {
        color: theme.onAccent,
        fontSize: 12,
        fontWeight: 'bold',
    },
    exchangeTagGrid: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        alignSelf: 'flex-start',
        backgroundColor: theme.sellButton,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 8,
        marginTop: 8,
    },
    exchangeTagTextGrid: {
        color: theme.onAccent,
        fontSize: 12,
        fontWeight: 'bold',
    },

    // ── Action Menu Modal (Bottom Sheet) ──────────────────────────────────
    modalOverlay: {
        flex: 1,
        backgroundColor: theme.overlay,
        justifyContent: 'flex-end',
        padding: 0,
    },
    actionMenuContent: {
        backgroundColor: theme.cardBg,
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        padding: 20,
        paddingBottom: 40,
        ...createShadow(theme, 'large'),
    },
    actionMenuTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.textPrimary,
        textAlign: 'center',
        marginBottom: 20,
    },
    actionMenuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.primaryBg,
        padding: 18,
        borderRadius: 15,
        marginBottom: 12,
    },
    actionMenuItemDanger: {
        borderColor: theme.dangerButton,
        borderWidth: 1,
    },
    actionMenuIcon: {
        fontSize: 24,
        marginRight: 15,
    },
    actionMenuText: {
        fontSize: 17,
        fontWeight: '600',
        color: theme.textPrimary,
    },
    actionMenuTextDanger: {
        color: theme.loss,
    },
    actionMenuCancel: {
        backgroundColor: theme.primaryBg,
        padding: 18,
        borderRadius: 15,
        marginTop: 8,
    },
    actionMenuCancelText: {
        fontSize: 17,
        fontWeight: 'bold',
        color: theme.textSecondary,
        textAlign: 'center',
    },

    // ── Edit Sale Price Modal ─────────────────────────────────────────────
    editModalContent: {
        backgroundColor: theme.cardBg,
        borderRadius: 25,
        padding: 26,
        margin: 20,
        ...createShadow(theme, 'large'),
    },
});
