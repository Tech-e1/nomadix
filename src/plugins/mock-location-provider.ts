import { registerPlugin } from '@capacitor/core';

export interface SetMockLocationOptions {
  latitude: number;
  longitude: number;
}

export interface MockPermissionResult {
  hasMockPermission: boolean;
  message?: string;
}

export interface MockLocationProviderPlugin {
  setMockLocation(options: SetMockLocationOptions): Promise<{ success: boolean }>;
  clearMockLocation(): Promise<{ success: boolean }>;
  checkMockPermission(): Promise<MockPermissionResult>;
}

export const MockLocationProvider = registerPlugin<MockLocationProviderPlugin>('MockLocationProvider');
