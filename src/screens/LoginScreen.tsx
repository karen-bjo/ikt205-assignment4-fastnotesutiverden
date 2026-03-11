import {useState} from 'react';
import {View, Text, TextInput, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Alert} from 'react-native';
import {useTheme} from '@react-navigation/native';
import {supabase} from '../../lib/supabase';

function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const {colors, dark} = useTheme();

  const validate = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in both email and password.');
      return false;
    }
    return true;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);

    const {error} = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      Alert.alert('Login failed', error.message);
    }
    setLoading(false);
  };

  const handleSignUp = async () => {
    if (!validate()) return;
    setLoading(true);

    const {error} = await supabase.auth.signUp({ email, password });

    if (error) {
      Alert.alert('Sign up failed', error.message);
    } else {
      Alert.alert('Success', 'Check your email to confirm your account.');
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <View style={styles.content}>
        <Text style={[styles.title, {color: dark ? '#ff7300' : '#008080'}]}>CloudNotes</Text>

        <TextInput
          style={[styles.input, {color: colors.text, borderColor: colors.border}]}
          placeholder="Email"
          placeholderTextColor={colors.text + '80'}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={[styles.input, {color: colors.text, borderColor: colors.border}]}
          placeholder="Password"
          placeholderTextColor={colors.text + '80'}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TouchableOpacity
          style={[styles.button, {backgroundColor: dark ? '#ff7300' : '#008080'}]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Loading...' : 'Login'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.signUpButton, {borderColor: dark ? '#ff7300' : '#008080'}]}
          onPress={handleSignUp}
          disabled={loading}
        >
          <Text style={[styles.signUpButtonText, {color: dark ? '#ff7300' : '#008080'}]}>
            {loading ? 'Loading...' : 'Create Account'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    gap: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderRadius: 4,
    padding: 14,
    fontSize: 16,
  },
  button: {
    paddingVertical: 14,
    borderRadius: 28,
    alignItems: 'center',
  },
  signUpButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  signUpButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default LoginScreen;