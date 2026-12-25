import { useSignIn, useSignUp } from '@clerk/expo';
import { useSSO } from '@clerk/expo/experimental';
import type { OAuthStrategy } from '@clerk/expo/types';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';

type AuthMode = 'sign-in' | 'sign-up';
type VerificationMode = 'sign-up' | 'mfa' | null;

const ssoProviders: Array<{ label: string; strategy: OAuthStrategy }> = [
  { label: 'Continue with Google', strategy: 'oauth_google' },
  { label: 'Continue with Apple', strategy: 'oauth_apple' },
];

WebBrowser.maybeCompleteAuthSession();

export function ClerkLoginScreen() {
  const { signIn, fetchStatus: signInFetchStatus } = useSignIn();
  const { signUp, fetchStatus: signUpFetchStatus } = useSignUp();
  const { startSSOFlow } = useSSO();
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [verificationMode, setVerificationMode] = useState<VerificationMode>(null);
  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeSSO, setActiveSSO] = useState<OAuthStrategy | null>(null);
  const busy =
    submitting ||
    activeSSO !== null ||
    signInFetchStatus === 'fetching' ||
    signUpFetchStatus === 'fetching';

  const signInWithProvider = async (strategy: OAuthStrategy) => {
    setMessage(null);
    setActiveSSO(strategy);
    try {
      const result = await startSSOFlow({
        strategy,
        ...(Platform.OS === 'web'
          ? {}
          : {
              redirectUrl: AuthSession.makeRedirectUri({
                scheme: 'minimal',
                path: 'sso-callback',
              }),
            }),
      });
      if (result.createdSessionId) {
        router.replace('/calendar');
      } else if (result.authSessionResult?.type !== 'cancel') {
        setMessage(
          'This provider needs another sign-in step. Try email sign-in or review Clerk settings.'
        );
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not connect to this provider.');
    } finally {
      setActiveSSO(null);
    }
  };

  const finishSignIn = async () => {
    await signIn.finalize({ navigate: () => router.replace('/calendar') });
  };

  const finishSignUp = async () => {
    await signUp.finalize({ navigate: () => router.replace('/calendar') });
  };

  const submitCredentials = async () => {
    setMessage(null);
    setSubmitting(true);
    try {
      if (mode === 'sign-in') {
        const { error } = await signIn.password({ emailAddress: emailAddress.trim(), password });
        if (error) {
          setMessage(error.message);
          return;
        }
        if (signIn.status === 'complete') {
          await finishSignIn();
          return;
        }
        if (signIn.status === 'needs_second_factor' || signIn.status === 'needs_client_trust') {
          const emailFactor = signIn.supportedSecondFactors?.some(
            (factor) => factor.strategy === 'email_code'
          );
          if (!emailFactor) {
            setMessage(
              'This account needs a verification method not available in this sign-in flow.'
            );
            return;
          }
          const { error: codeError } = await signIn.mfa.sendEmailCode();
          if (codeError) {
            setMessage(codeError.message);
            return;
          }
          setVerificationMode('mfa');
          setMessage('Enter the verification code sent to your email.');
          return;
        }
        setMessage('Sign-in needs another step. Check your Clerk account settings and try again.');
        return;
      }

      const { error } = await signUp.password({
        emailAddress: emailAddress.trim(),
        password,
      });
      if (error) {
        setMessage(error.message);
        return;
      }
      if (signUp.status === 'complete') {
        await finishSignUp();
        return;
      }
      if (!signUp.unverifiedFields.includes('email_address')) {
        setMessage('More account information is required. Check your Clerk configuration.');
        return;
      }
      const { error: codeError } = await signUp.verifications.sendEmailCode();
      if (codeError) {
        setMessage(codeError.message);
        return;
      }
      setVerificationMode('sign-up');
      setMessage('Enter the verification code sent to your email.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not complete sign-in. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const submitCode = async () => {
    setMessage(null);
    setSubmitting(true);
    try {
      if (verificationMode === 'sign-up') {
        const { error } = await signUp.verifications.verifyEmailCode({ code: code.trim() });
        if (error) {
          setMessage(error.message);
          return;
        }
        if (signUp.status === 'complete') await finishSignUp();
        else setMessage('More account information is required. Check your Clerk configuration.');
      } else if (verificationMode === 'mfa') {
        const { error } = await signIn.mfa.verifyEmailCode({ code: code.trim() });
        if (error) {
          setMessage(error.message);
          return;
        }
        if (signIn.status === 'complete') await finishSignIn();
        else setMessage('Verification is not complete. Try the code again.');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not verify the code. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setVerificationMode(null);
    setCode('');
    setMessage(null);
  };

  return (
    <KeyboardAvoidingView
      className="bg-background flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="grow px-5 pt-10 pb-10">
        <Card className="mt-6 gap-5 p-5">
          <View className="gap-1">
            <Text variant="pageTitle">
              {verificationMode ? 'Verify your email' : 'Welcome to Konflux'}
            </Text>
            <Text variant="secondary">
              {verificationMode
                ? `We sent a code to ${emailAddress.trim()}.`
                : mode === 'sign-in'
                  ? 'Sign in to connect your account and sync your plans.'
                  : 'Create an account to start syncing your plans.'}
            </Text>
          </View>

          {verificationMode ? (
            <View className="gap-4">
              <TextField
                accessibilityLabel="Email verification code"
                autoComplete="one-time-code"
                keyboardType="number-pad"
                value={code}
                onChangeText={setCode}
                placeholder="Verification code"
                returnKeyType="done"
                onSubmitEditing={submitCode}
              />
              <Button
                variant="default"
                size="field"
                disabled={busy || code.trim().length === 0}
                onPress={submitCode}>
                <Text variant="emphasis">{busy ? 'Verifying…' : 'Verify and continue'}</Text>
              </Button>
              <Button
                variant="ghost"
                size="fieldSm"
                disabled={busy}
                onPress={() => switchMode(mode)}>
                <Text variant="emphasis">Use a different account</Text>
              </Button>
            </View>
          ) : (
            <View className="gap-4">
              {ssoProviders.map((provider) => (
                <Button
                  key={provider.strategy}
                  variant="outline"
                  size="fieldSm"
                  disabled={busy}
                  onPress={() => void signInWithProvider(provider.strategy)}>
                  <Text variant="emphasis">
                    {activeSSO === provider.strategy ? 'Connecting…' : provider.label}
                  </Text>
                </Button>
              ))}
              <Text variant="sectionLabel" className="text-center">
                Or continue with email
              </Text>
              <TextField
                accessibilityLabel="Email address"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                textContentType="emailAddress"
                value={emailAddress}
                onChangeText={setEmailAddress}
                placeholder="Email address"
                returnKeyType="next"
              />
              <TextField
                accessibilityLabel="Password"
                autoCapitalize="none"
                autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
                secureTextEntry
                textContentType={mode === 'sign-in' ? 'password' : 'newPassword'}
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                returnKeyType="done"
                onSubmitEditing={submitCredentials}
              />
              <Button
                variant="default"
                size="field"
                disabled={busy || !emailAddress.trim() || !password}
                onPress={submitCredentials}>
                <Text variant="emphasis">
                  {busy ? 'Please wait…' : mode === 'sign-in' ? 'Sign in' : 'Create account'}
                </Text>
              </Button>
              <Button
                variant="ghost"
                size="fieldSm"
                disabled={busy}
                onPress={() => switchMode(mode === 'sign-in' ? 'sign-up' : 'sign-in')}>
                <Text variant="emphasis">
                  {mode === 'sign-in'
                    ? 'New to Konflux? Create an account'
                    : 'Already have an account? Sign in'}
                </Text>
              </Button>
            </View>
          )}

          {message ? (
            <View className="border-border bg-accent-soft rounded-xl border p-3">
              <Text variant="secondary">{message}</Text>
            </View>
          ) : null}
          <View nativeID="clerk-captcha" className="h-0" />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
