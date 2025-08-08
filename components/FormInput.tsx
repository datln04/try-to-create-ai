import React from 'react';
import { View, Text, TextInput, TextInputProps, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface FormInputProps extends TextInputProps {
  label: string;
  error?: string;
  isValid?: boolean;
  showValidationIcon?: boolean;
}

export const FormInput: React.FC<FormInputProps> = ({ 
  label, 
  error, 
  isValid,
  showValidationIcon = false,
  style, 
  ...textInputProps 
}) => {
  const { theme } = useTheme();

  const getBorderColor = () => {
    if (error) return theme.colors.error || '#ff4444';
    if (isValid && showValidationIcon) return theme.colors.success || '#4CAF50';
    return theme.colors.inputBorder;
  };

  const getInputBackgroundColor = () => {
    if (error) return (theme.colors.error || '#ff4444') + '10';
    if (isValid && showValidationIcon) return (theme.colors.success || '#4CAF50') + '10';
    return theme.colors.inputBackground;
  };

  return (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, { color: theme.colors.text }]}>
        {label}
      </Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={[
            styles.authInput,
            {
              backgroundColor: getInputBackgroundColor(),
              borderColor: getBorderColor(),
              color: theme.colors.inputText,
            },
            style,
          ]}
          placeholderTextColor={theme.colors.inputPlaceholder}
          {...textInputProps}
        />
        {showValidationIcon && isValid && !error && (
          <View style={[styles.validationIcon, { backgroundColor: theme.colors.success || '#4CAF50' }]}>
            <Text style={styles.validationIconText}>✓</Text>
          </View>
        )}
      </View>
      {error && (
        <Text style={[styles.errorText, { color: theme.colors.error || '#ff4444' }]}>
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputContainer: {
    position: 'relative',
  },
  authInput: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  validationIcon: {
    position: 'absolute',
    right: 12,
    top: 13,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  validationIconText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
}); 