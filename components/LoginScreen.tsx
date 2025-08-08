import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { AuthContext } from './AuthContext';
import { AnimatedButton, AnimatedLogo } from './AnimatedComponents';
import { LoadingSpinner } from './LoadingSpinner';
import { FormInput } from './FormInput';
import { useTheme } from '../theme/ThemeContext';
import { useFormValidation } from '../hooks/useFormValidation';

interface LoginScreenProps {
  navigation: any;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [validation, setValidation] = React.useState<{ email: boolean; password: boolean }>({ email: false, password: false });
  
  const { login, isLoading } = React.useContext(AuthContext);
  const { theme } = useTheme();
  const { validateLogin, validateEmail, validateRequired } = useFormValidation();
  
  // Use ref to track if component is mounted
  const isMountedRef = React.useRef(true);

  React.useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Real-time validation with debounce
  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (isMountedRef.current) {
        const newValidation = {
          email: email.length > 0 && validateEmail(email),
          password: password.length > 0 && validateRequired(password),
        };
        setValidation(newValidation);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [email, password, validateEmail, validateRequired]);

  const validateLoginForm = (): boolean => {
    const validation = validateLogin(email, password);
    
    if (!validation.isValid) {
      const newErrors: Record<string, string> = {};
      validation.errors.forEach(error => {
        if (error.includes('Email')) newErrors.email = error;
        else if (error.includes('Password')) newErrors.password = error;
      });
      setErrors(newErrors);
      return false;
    }
    
    setErrors({});
    return true;
  };

  const handleLogin = async () => {
    // Clear previous errors
    setErrors({});
    
    // Validate form
    if (!validateLoginForm()) {
      return;
    }

    // Attempt login
    const result = await login(email, password);
    
    if (!result.success) {
      // Show specific error message
      if (result.error?.includes('Invalid credentials') || result.error?.includes('Incorrect email or password')) {
        setErrors({ 
          general: 'Invalid email or password. Please try again or use demo credentials below.' 
        });
      } else if (result.error?.includes('Network error') || result.error?.includes('timeout')) {
        setErrors({ 
          general: 'Connection failed. Please check your internet connection and try again.' 
        });
      } else {
        setErrors({ 
          general: result.error || 'An unexpected error occurred. Please try again.' 
        });
      }
    }
  };

  const handleDemoLogin = async () => {
    setEmail('demo@example.com');
    setPassword('password123');
    setErrors({});
    
    // Small delay to show the demo credentials being filled
    setTimeout(async () => {
      const result = await login('demo@example.com', 'password123');
      if (!result.success) {
        setErrors({ 
          general: result.error || 'Demo login failed. Please try again.' 
        });
      }
    }, 100);
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.authContainer, { backgroundColor: theme.colors.background }]} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.authScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.authHeader}>
          <AnimatedLogo size={80} />
          <Text style={[styles.authTitle, { color: theme.colors.text }]}>AI Chat Assistant</Text>
          <Text style={[styles.authSubtitle, { color: theme.colors.textSecondary }]}>
            Welcome back! Sign in to continue your conversations
          </Text>
        </View>

        <View style={styles.authForm}>
          <FormInput
            label="Email Address"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
              if (errors.general) setErrors(prev => ({ ...prev, general: '' }));
            }}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            editable={!isLoading}
            error={errors.email}
            isValid={validation.email}
            showValidationIcon={true}
          />

          <FormInput
            label="Password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errors.password) setErrors(prev => ({ ...prev, password: '' }));
              if (errors.general) setErrors(prev => ({ ...prev, general: '' }));
            }}
            placeholder="Enter your password"
            secureTextEntry
            autoComplete="password"
            editable={!isLoading}
            error={errors.password}
            isValid={validation.password}
            showValidationIcon={true}
          />

          {errors.general && (
            <View style={[styles.errorContainer, { backgroundColor: theme.colors.error + '10' }]}>
              <Text style={[styles.errorText, { color: theme.colors.error || '#ff4444' }]}>
                {errors.general}
              </Text>
            </View>
          )}

          <AnimatedButton
            title={isLoading ? "" : "Sign In"}
            onPress={handleLogin}
            disabled={isLoading}
            style={[
              styles.authButton,
              {
                backgroundColor: theme.colors.primary,
                shadowColor: theme.colors.primary,
              }
            ]}
            textStyle={[
              styles.authButtonText,
              { color: theme.colors.userMessageText }
            ]}
          >
            {isLoading && <LoadingSpinner size={24} color={theme.colors.userMessageText} showText={false} />}
          </AnimatedButton>

          <View style={styles.authFooter}>
            <Text style={[styles.authFooterText, { color: theme.colors.textSecondary }]}>
              Don't have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')} disabled={isLoading}>
              <Text style={[styles.authLink, { color: theme.colors.primary }]}>Sign Up</Text>
            </TouchableOpacity>
          </View>

          <View style={[
            styles.demoInfo,
            {
              backgroundColor: theme.colors.primaryLight + '20',
              borderColor: theme.colors.primary,
              shadowColor: theme.colors.primary,
              shadowOpacity: 0.1,
            }
          ]}>
            <Text style={[styles.demoTitle, { color: theme.colors.primary }]}>Demo Credentials</Text>
            <View style={styles.demoCredentials}>
              <Text style={[styles.demoText, { color: theme.colors.primary }]}>📧 Email: demo@example.com</Text>
              <Text style={[styles.demoText, { color: theme.colors.primary }]}>🔑 Password: password123</Text>
            </View>
            <TouchableOpacity
              style={[styles.demoButton, { backgroundColor: theme.colors.primary }]}
              onPress={handleDemoLogin}
              disabled={isLoading}
            >
              <Text style={[styles.demoButtonText, { color: theme.colors.userMessageText }]}>
                Try Demo Login
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  authContainer: {
    flex: 1,
  },
  authScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  authHeader: {
    alignItems: 'center',
    marginBottom: 48,
  },
  authLogo: {
    fontSize: 80,
    marginBottom: 24,
  },
  authTitle: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  authSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 280,
  },
  authForm: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  authInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 1,
  },
  authButton: {
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 8,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 8,
  },
  authButtonDisabled: {
    shadowOpacity: 0,
    elevation: 0,
  },
  authButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  authFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  authFooterText: {
    fontSize: 16,
  },
  authLink: {
    fontSize: 16,
    fontWeight: '600',
  },
  demoInfo: {
    marginTop: 8,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 4,
  },
  demoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  demoCredentials: {
    alignItems: 'center',
  },
  demoText: {
    fontSize: 14,
    marginBottom: 4,
    fontWeight: '500',
  },
  errorContainer: {
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    marginBottom: 24,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    fontWeight: '500',
  },
  demoButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  demoButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
}); 