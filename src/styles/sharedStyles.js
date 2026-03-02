import { StyleSheet } from 'react-native';
import { createShadow } from '../utils/spacing';

/**
 * Shared styles used by both CarListScreen and SoldCarsScreen.
 * Factory function accepting theme for dynamic theme support.
 */
export const createSharedStyles = (theme) => StyleSheet.create({
    // Screen base
    container: {
        flex: 1,
        backgroundColor: theme.primaryBg,
    },
    listContent: {
        padding: 16,
        paddingTop: 0,
    },

    // ── Full Card Layout ──────────────────────────────────────────────────
    carCardFull: {
        backgroundColor: theme.cardBg,
        borderRadius: 20,
        marginBottom: 16,
        padding: 16,
        ...createShadow(theme, 'medium'),
    },
    imageContainer: {
        marginBottom: 14,
    },
    carImageFull: {
        width: '100%',
        height: 180,
        borderRadius: 15,
    },
    noImageFull: {
        width: '100%',
        height: 180,
        borderRadius: 15,
        backgroundColor: theme.primaryBg,
        justifyContent: 'center',
        alignItems: 'center',
    },
    noImageText: {
        fontSize: 48,
    },
    carDetails: {
        gap: 10,
    },
    carTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.textPrimary,
    },
    carSubtitle: {
        fontSize: 15,
        color: theme.textSecondary,
    },
    carMetaRow: {
        flexDirection: 'row',
        gap: 8,
        flexWrap: 'wrap',
    },
    metaBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: theme.primaryBg,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
    },
    metaBadgeText: {
        fontSize: 13,
        color: theme.textSecondary,
        fontWeight: '600',
    },

    // ── Compact Card Layout ───────────────────────────────────────────────
    carCardCompact: {
        backgroundColor: theme.cardBg,
        borderRadius: 15,
        marginBottom: 12,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        ...createShadow(theme, 'small'),
    },
    carImageCompact: {
        width: 80,
        height: 80,
        borderRadius: 12,
    },
    noImageCompact: {
        width: 80,
        height: 80,
        borderRadius: 12,
        backgroundColor: theme.primaryBg,
        justifyContent: 'center',
        alignItems: 'center',
    },
    noImageTextSmall: {
        fontSize: 32,
    },
    carDetailsCompact: {
        flex: 1,
        marginLeft: 12,
    },
    carTitleCompact: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.textPrimary,
        marginBottom: 4,
    },
    carSubtitleCompact: {
        fontSize: 13,
        color: theme.textSecondary,
        marginBottom: 4,
    },

    // ── Grid Card Layout ──────────────────────────────────────────────────
    carCardGrid: {
        flex: 1,
        backgroundColor: theme.cardBg,
        borderRadius: 15,
        margin: 6,
        overflow: 'hidden',
        ...createShadow(theme, 'small'),
    },
    carImageGrid: {
        width: '100%',
        height: 140,
    },
    noImageGrid: {
        width: '100%',
        height: 140,
        backgroundColor: theme.primaryBg,
        justifyContent: 'center',
        alignItems: 'center',
    },
    noImageTextGrid: {
        fontSize: 40,
    },
    carDetailsGrid: {
        padding: 12,
    },
    carTitleGrid: {
        fontSize: 14,
        fontWeight: 'bold',
        color: theme.textPrimary,
        marginBottom: 8,
        minHeight: 36,
    },
    carPriceGrid: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.primaryAccent,
    },

    // ── Modal Base Styles ─────────────────────────────────────────────────
    modalIcon: {
        fontSize: 50,
        textAlign: 'center',
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
        textAlign: 'center',
        color: theme.textPrimary,
    },
    modalSubtitle: {
        fontSize: 16,
        color: theme.textSecondary,
        textAlign: 'center',
        marginBottom: 20,
    },
    modalInfoCard: {
        backgroundColor: theme.primaryBg,
        padding: 16,
        borderRadius: 15,
        marginBottom: 20,
    },
    modalInfoLabel: {
        fontSize: 13,
        color: theme.textSecondary,
        marginBottom: 6,
    },
    modalInfoValue: {
        fontSize: 22,
        fontWeight: 'bold',
        color: theme.primaryAccent,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.textSecondary,
        marginBottom: 8,
    },
    modalInput: {
        backgroundColor: theme.primaryBg,
        padding: 16,
        borderRadius: 12,
        fontSize: 18,
        color: theme.textPrimary,
    },
    profitPreview: {
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 20,
    },
    profitPreviewText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        backgroundColor: theme.primaryBg,
        padding: 16,
        borderRadius: 12,
    },
    cancelButtonText: {
        textAlign: 'center',
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.textSecondary,
    },
    confirmButton: {
        flex: 1,
        backgroundColor: theme.successButton,
        padding: 16,
        borderRadius: 12,
    },
    confirmButtonText: {
        textAlign: 'center',
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
});
