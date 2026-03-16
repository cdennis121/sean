import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Page } from '@/src/components/ui/Page';
import { TextField } from '@/src/components/ui/TextField';
import { theme } from '@/src/constants/theme';
import { useAppStore } from '@/src/store/useAppStore';

type AuthMode = 'sign-in' | 'sign-up';

export default function SignInScreen() {
  const router = useRouter();
  const signIn = useAppStore((state) => state.signIn);
  const signUp = useAppStore((state) => state.signUp);
  const sessionUserId = useAppStore((state) => state.sessionUserId);

  const [mode, setMode] = useState<AuthMode>('sign-up');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (sessionUserId) {
    router.replace('/(tabs)');
    return null;
  }

  async function handleSubmit() {
    setSubmitting(true);
    setError('');

    try {
      if (mode === 'sign-up') {
        await signUp({ name, email, password });
      } else {
        await signIn({ email, password });
      }

      router.replace('/(tabs)');
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Unable to continue.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Page
        title="Cutline"
        subtitle="Simple calorie and macro coaching for people trying to get lean without giving up muscle.">
        <Card>
          <View style={styles.modeRow}>
            <Button
              label="Create account"
              onPress={() => setMode('sign-up')}
              variant={mode === 'sign-up' ? 'primary' : 'secondary'}
            />
            <Button
              label="Sign in"
              onPress={() => setMode('sign-in')}
              variant={mode === 'sign-in' ? 'primary' : 'secondary'}
            />
          </View>
          <View style={styles.form}>
            {mode === 'sign-up' ? (
              <TextField
                label="Name"
                value={name}
                onChangeText={setName}
                placeholder="Craig"
              />
            ) : null}
            <TextField
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              placeholder="you@example.com"
            />
            <TextField
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="At least something memorable"
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Button
              label={submitting ? 'Working...' : mode === 'sign-up' ? 'Create account' : 'Sign in'}
              onPress={handleSubmit}
              disabled={submitting}
            />
            <Text style={styles.note}>
              Accounts and nutrition data are stored locally on this device for now. Add your own OpenAI
              API key in Settings to enable live AI coaching.
            </Text>
          </View>
        </Card>
      </Page>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  modeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  form: {
    marginTop: 20,
    gap: 16,
  },
  error: {
    color: theme.colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  note: {
    color: theme.colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
  },
});
