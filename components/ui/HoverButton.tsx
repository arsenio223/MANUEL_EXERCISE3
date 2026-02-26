import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    ViewStyle,
} from 'react-native';

interface HoverButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'success' | 'danger';
  size?: 'small' | 'medium' | 'large';
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  rounded?: boolean;
  fullWidth?: boolean;
}

export default function HoverButton({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  style,
  textStyle,
  rounded = true,
  fullWidth = false,
}: HoverButtonProps) {
  const [isPressed, setIsPressed] = useState(false);

  const getButtonColors = () => {
    if (disabled) return { bg: '#CCCCCC', text: '#FFFFFF', border: '#CCCCCC' };
    
    switch (variant) {
      case 'primary':
        return { 
          bg: isPressed ? '#4F46E5' : '#6366F1', 
          text: '#FFFFFF',
          border: '#6366F1'
        };
      case 'success':
        return { 
          bg: isPressed ? '#059669' : '#10B981', 
          text: '#FFFFFF',
          border: '#10B981'
        };
      case 'danger':
        return { 
          bg: isPressed ? '#DC2626' : '#EF4444', 
          text: '#FFFFFF',
          border: '#EF4444'
        };
      case 'outline':
        return { 
          bg: 'transparent', 
          text: isPressed ? '#4F46E5' : '#6366F1',
          border: isPressed ? '#4F46E5' : '#6366F1'
        };
      default:
        return { 
          bg: isPressed ? '#4F46E5' : '#6366F1', 
          text: '#FFFFFF',
          border: '#6366F1'
        };
    }
  };

  const getButtonSize = (): ViewStyle => {
    switch (size) {
      case 'small':
        return { paddingVertical: 8, paddingHorizontal: 16 };
      case 'large':
        return { paddingVertical: 16, paddingHorizontal: 32 };
      default:
        return { paddingVertical: 12, paddingHorizontal: 24 };
    }
  };

  const getFontSize = (): number => {
    switch (size) {
      case 'small':
        return 14;
      case 'large':
        return 18;
      default:
        return 16;
    }
  };

  const colors = getButtonColors();

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      disabled={disabled || loading}
      style={[
        styles.button,
        getButtonSize(),
        {
          backgroundColor: colors.bg,
          borderColor: variant === 'outline' ? colors.border : 'transparent',
          borderWidth: variant === 'outline' ? 2 : 0,
          opacity: disabled ? 0.5 : 1,
          width: fullWidth ? '100%' : 'auto',
        },
        rounded && styles.roundedButton,
        style,
      ]}
      activeOpacity={0.7}
    >
      {icon && iconPosition === 'left' && !loading && (
        <Ionicons
          name={icon}
          size={getFontSize() + 4}
          color={colors.text}
          style={styles.iconLeft}
        />
      )}
      {loading ? (
        <ActivityIndicator color={colors.text} size="small" />
      ) : (
        <Text
          style={[
            styles.buttonText,
            {
              fontSize: getFontSize(),
              color: colors.text,
            },
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
      {icon && iconPosition === 'right' && !loading && (
        <Ionicons
          name={icon}
          size={getFontSize() + 4}
          color={colors.text}
          style={styles.iconRight}
        />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  roundedButton: {
    borderRadius: 30,
  },
  buttonText: {
    fontWeight: '600',
    textAlign: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});