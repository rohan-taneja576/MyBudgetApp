import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Banner } from '@/src/components/Banner';
import { CustomButton } from '@/src/components/CustomButton';
import { FormScreen } from '@/src/components/FormScreen';
import { ModalHeader } from '@/src/components/ModalHeader';
import { TextField } from '@/src/components/TextField';
import { useBudget } from '@/src/context/BudgetContext';
import { goBack } from '@/src/navigation/routes';
import { errorMessage } from '@/src/utils/errors';

export function AuthScreen() {
  const { account, firebaseConfigured, signIn, signUp, signOutAccount } = useBudget();
  const [mode, setMode] = useState<'sign-in' | 'create'>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Use a password with at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'create') await signUp(email, password);
      else await signIn(email, password);
      goBack();
    } catch (submitError) {
      setError(errorMessage(submitError, 'Could not sign in.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormScreen>
      <ModalHeader title="Account" subtitle="Cloud backup uses this sign-in." />
      {!firebaseConfigured ? (
        <Banner message="Firebase is not configured yet. Add the EXPO_PUBLIC_FIREBASE values from the README, then restart Expo." />
      ) : null}
      {account ? (
        <View style={{ gap: 12 }}>
          <AppText variant="heading">{account.email ?? 'Signed in'}</AppText>
          <AppText variant="caption" muted>
            Account id {account.uid}
          </AppText>
          <CustomButton
            label="Log out"
            variant="secondary"
            onPress={() => {
              void signOutAccount()
                .then(() => goBack())
                .catch((logoutError) => setError(errorMessage(logoutError, 'Could not log out.')));
            }}
          />
        </View>
      ) : (
        <View style={{ gap: 14 }}>
          <AppText variant="body" muted>
            {mode === 'create'
              ? 'Create an account so a new phone can restore this budget.'
              : 'Sign in with the account that holds your backup.'}
          </AppText>
          {error ? <Banner tone="danger" message={error} /> : null}
          <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@email.com" />
          <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} autoCapitalize="none" placeholder="At least 6 characters" />
          <Pressable accessibilityRole="button" onPress={() => setShowPassword((current) => !current)}>
            <AppText variant="caption" muted>
              {showPassword ? 'Hide password' : 'Show password'}
            </AppText>
          </Pressable>
          <CustomButton label={mode === 'create' ? 'Create account' : 'Sign in'} onPress={() => void submit()} loading={loading} disabled={!firebaseConfigured} />
          <Pressable accessibilityRole="button" onPress={() => setMode((current) => (current === 'create' ? 'sign-in' : 'create'))}>
            <AppText variant="body" center>
              {mode === 'create' ? 'Already have an account? Sign in' : 'New here? Create an account'}
            </AppText>
          </Pressable>
        </View>
      )}
    </FormScreen>
  );
}
