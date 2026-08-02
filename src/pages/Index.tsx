"use client";

import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import NomadixLogo from "@/components/NomadixLogo";
import { useEffect, useState } from 'react';
import { MockLocationProvider } from '../plugins/mock-location-provider';

const Index = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4">
      <div className="text-center max-w-2xl">
        <div className="flex items-center justify-center gap-4 mb-6">
          <NomadixLogo size="medium" />
          <h1 className="text-4xl font-bold text-indigo-400">Nomadix</h1>
        </div>
        <p className="text-xl text-gray-400 mb-8">
          Take control of your digital footprint with location obfuscation.
        </p>
        <div className="space-y-4">
          <Link to="/location-obfuscation">
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 text-lg">
              <MapPin className="h-5 w-5 mr-2" />
              Open Dashboard
            </Button>
          </Link>
        </div>
      </div>
      <MadeWithDyad />
    </div>
  );
};

interface Status {
  isActive: boolean;
  latitude?: number;
  longitude?: number;
}

function Index() {
  const [permission, setPermission] = useState<MockPermissionResult | null>(null);
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    checkPermission();
  }, []);

  const checkPermission = async () => {
    const result = await MockLocationProvider.checkMockPermission();
    setPermission(result);
    console.log('✅ Permission result:', result);
  };

  const startMock = async () => {
    await MockLocationProvider.setMockLocation({
      latitude: 40.7128,
      longitude: -74.0060
    });
    const newStatus = await MockLocationProvider.getStatus();
    setStatus(newStatus);
    console.log('✅ Started mock location');
  };

  const stopMock = async () => {
    await MockLocationProvider.clearMockLocation();
    setStatus(null);
    console.log('✅ Stopped mock location');
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Mock Location Tester</h1>
      
      <div style={{ marginBottom: 20 }}>
        <h3>Permission Status:</h3>
        {permission ? (
          <p style={{ color: permission.hasMockPermission ? 'green' : 'red' }}>
            {permission.hasMockPermission ? '✅ Granted' : '❌ Denied'}
            {permission.message && <div>({permission.message})</div>}
          </p>
        ) : (
          <button onClick={checkPermission}>Check Permission</button>
        )}
      </div>
      
      <div style={{ marginBottom: 20 }}>
        <h3>Control:</h3>
        <button 
          onClick={startMock} 
          disabled={!permission?.hasMockPermission}
          style={{ marginRight: 10 }}
        >
          Start Mock Location
        </button>
        <button 
          onClick={stopMock}
          disabled={!status?.isActive}
        >
          Stop Mock Location
        </button>
      </div>
      
      {status && (
        <div>
          <h3>Status:</h3>
          <p>Active: {status.isActive.toString()}</p>
          {status.latitude && (
            <p>Lat/Lon: {status.latitude}, {status.longitude}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default Index;

Add the interface import at the top:

import { MockLocationProvider } from '../plugins/mock-location-provider';

interface MockPermissionResult {
  hasMockPermission: boolean;
  message?: string;
}

interface MockStatusResult {
  isActive: boolean;
  latitude?: number;
  longitude?: number;
}

export default Index;
