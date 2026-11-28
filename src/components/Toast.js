import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet, Platform } from 'react-native';

/**
 * Small message bar that appears at the bottom of the screen and goes away by itself.
 * It can show an action button such as "Undo". It replaces the blocking "Success" alerts.
 *
 * Usage:
 *   const toast = useToast();
 *   toast.show({ message: 'Car sold', actionLabel: 'Undo', onAction: () => { ... } });
 *
 * Only one message shows at a time. A new message replaces the old one.
 */
const ToastContext = createContext({ show: () => {}, hide: () => {} });

export const useToast = () => useContext(ToastContext);

const DEFAULT_DURATION = 6000;
// Sits above the bottom tab bar (65dp on Android, 88pt on iPhone)
const BOTTOM_OFFSET = Platform.OS === 'ios' ? 104 : 80;

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef(null);

  const clearTimer = () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const hide = useCallback(() => {
    clearTimer();
    Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }).start(({ finished }) => {
      if (finished) setToast(null);
    });
  }, [opacity]);

  const show = useCallback(
    ({ message, actionLabel, onAction, duration = DEFAULT_DURATION }) => {
      clearTimer();
      setToast({ id: Date.now(), message, actionLabel, onAction });
      opacity.setValue(0);
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
      timer.current = setTimeout(hide, duration);
    },
    [hide, opacity]
  );

  useEffect(() => clearTimer, []);

  const onActionPress = () => {
    const action = toast?.onAction;
    hide();
    if (action) action();
  };

  return (
    <ToastContext.Provider value={{ show, hide }}>
      <View style={styles.root}>
        {children}
        {toast && (
          <Animated.View
            style={[
              styles.toast,
              {
                opacity,
                transform: [{ translateY: opacity.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
              },
            ]}
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
          >
            <Text style={styles.message} numberOfLines={2}>
              {toast.message}
            </Text>
            {toast.actionLabel ? (
              <TouchableOpacity
                onPress={onActionPress}
                style={styles.action}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel={toast.actionLabel}
              >
                <Text style={styles.actionText}>{toast.actionLabel}</Text>
              </TouchableOpacity>
            ) : null}
          </Animated.View>
        )}
      </View>
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: BOTTOM_OFFSET,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2E',
    borderRadius: 12,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 4,
    minHeight: 52,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  message: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
  },
  action: {
    minHeight: 48,
    minWidth: 64,
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    color: '#D4AF37',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
