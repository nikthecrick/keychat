import {
  startAuthentication,
  startRegistration,
} from '@simplewebauthn/browser';
import {
  AuthenticationResponseJSON,
  RegistrationResponseJSON,
} from '@simplewebauthn/types';

export interface RegistrationOptions {
  options: any;
  userId: string;
  challenge: string;
}

export interface AuthenticationOptions {
  options: any;
  userId: string;
  challenge: string;
}

export class WebAuthnClient {
  // Start passkey registration
  async startRegistration(options: RegistrationOptions): Promise<RegistrationResponseJSON> {
    try {
      const result = await startRegistration(options.options);
      return result;
    } catch (error) {
      console.error('Registration start error:', error);
      throw new Error('Failed to start passkey registration');
    }
  }

  // Complete passkey registration
  async completeRegistration(
    options: RegistrationOptions,
    credential: RegistrationResponseJSON
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch('/api/auth/register/complete', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          credential,
          challenge: options.challenge,
          userId: options.userId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        return { success: false, error: result.error || 'Registration failed' };
      }

      return { success: true };
    } catch (error) {
      console.error('Registration completion error:', error);
      return { success: false, error: 'Network error during registration' };
    }
  }

  // Start passkey authentication
  async startAuthentication(options: AuthenticationOptions): Promise<AuthenticationResponseJSON> {
    try {
      const result = await startAuthentication(options.options);
      return result;
    } catch (error) {
      console.error('Authentication start error:', error);
      throw new Error('Failed to start passkey authentication');
    }
  }

  // Complete passkey authentication
  async completeAuthentication(
    options: AuthenticationOptions,
    credential: AuthenticationResponseJSON
  ): Promise<{ success: boolean; user?: any; error?: string }> {
    try {
      const response = await fetch('/api/auth/login/complete', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          credential,
          challenge: options.challenge,
          userId: options.userId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        return { success: false, error: result.error || 'Authentication failed' };
      }

      return { success: true, user: result.user };
    } catch (error) {
      console.error('Authentication completion error:', error);
      return { success: false, error: 'Network error during authentication' };
    }
  }

  // Check if passkeys are supported
  isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      window.PublicKeyCredential !== undefined &&
      typeof window.PublicKeyCredential === 'function' &&
      window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== undefined
    );
  }

  // Check if platform authenticator is available
  async isPlatformAuthenticatorAvailable(): Promise<boolean> {
    try {
      return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    } catch {
      return false;
    }
  }
}

export const webAuthnClient = new WebAuthnClient();