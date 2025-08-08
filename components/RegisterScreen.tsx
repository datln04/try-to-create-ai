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

interface RegisterScreenProps {
  navigation: any;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [validation, setValidation] = React.useState<{ name: boolean; email: boolean; password: boolean; confirmPassword: boolean }>({ 
    name: false, 
    email: false, 
    password: false, 
    confirmPassword: false 
  });
  
  const { register, isLoading } = React.useContext(AuthContext);
  const { theme } = useTheme();
  const { validateRegistration, validateEmail, validateRequired, validatePassword } = useFormValidation();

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
          name: name.length > 0 && validateRequired(name),
          email: email.length > 0 && validateEmail(email),
          password: password.length > 0 && validatePassword(password),
          confirmPassword: confirmPassword.length > 0 && password === confirmPassword,
        };
        setValidation(newValidation);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [name, email, password, confirmPassword, validateEmail, validateRequired, validatePassword]);

  const handleRegister = async () => {
    // Clear previous errors
    setErrors({});
    
    // Validate form
    const validation = validateRegistration(name, email, password, confirmPassword);
    
    if (!validation.isValid) {
      // Convert validation errors to field-specific errors
      const fieldErrors: Record<string, string> = {};
      validation.errors.forEach(error => {
        if (error.includes('Name')) fieldErrors.name = error;
        else if (error.includes('Email')) fieldErrors.email = error;
        else if (error.includes('Password') && !error.includes('Confirm')) fieldErrors.password = error;
        else if (error.includes('Confirm')) fieldErrors.confirmPassword = error;
      });
      
      setErrors(fieldErrors);
      return;
    }

    // Attempt registration
    const result = await register(email, password, name);
    
    if (!result.success) {
      Alert.alert('Registration Failed', result.error || 'An unexpected error occurred');
    }
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.authContainer, { backgroundColor: theme.colors.background }]} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.authScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.authHeader}>
          <AnimatedLogo size={80} />
          <Text style={[styles.authTitle, { color: theme.colors.text }]}>Create Account</Text>
          <Text style={[styles.authSubtitle, { color: theme.colors.textSecondary }]}>
            Join AI Chat Assistant today and start your conversations
          </Text>
        </View>

        <View style={styles.authForm}>
          <FormInput
            label="Full Name"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (errors.name) setErrors(prev => ({ ...prev, name: '' }));
            }}
            placeholder="Enter your full name"
            autoCapitalize="words"
            autoComplete="name"
            editable={!isLoading}
            error={errors.name}
            isValid={validation.name}
            showValidationIcon={true}
          />

          <FormInput
            label="Email Address"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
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
            }}
            placeholder="Enter your password"
            secureTextEntry
            autoComplete="password-new"
            editable={!isLoading}
            error={errors.password}
            isValid={validation.password}
            showValidationIcon={true}
          />

          <FormInput
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: '' }));
            }}
            placeholder="Confirm your password"
            secureTextEntry
            autoComplete="password-new"
            editable={!isLoading}
            error={errors.confirmPassword}
            isValid={validation.confirmPassword}
            showValidationIcon={true}
          />

          <AnimatedButton
            title={isLoading ? "" : "Create Account"}
            onPress={handleRegister}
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
              Already have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')} disabled={isLoading}>
              <Text style={[styles.authLink, { color: theme.colors.primary }]}>Sign In</Text>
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
  },
  authFooterText: {
    fontSize: 16,
  },
  authLink: {
    fontSize: 16,
    fontWeight: '600',
  },
}); 