"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, CheckCircle2, AlertTriangle, Loader2, ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import NomadixLogo from "@/components/NomadixLogo";
import { MockLocationProvider } from "../plugins/mock-location-provider";

const DeviceVerification = () => {
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState<boolean | null>(null);
  const [isDefaultMockApp, setIsDefaultMockApp] = useState<boolean | null>(null);
  const [hasMockPermission, setHasMockPermission] = useState<boolean | null>(null);
  const [verified, setVerified] = useState(false);
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    if (verified || skipped) {
      navigate("/location-obfuscation");
    }
  }, [verified, skipped, navigate]);

  const verifyDeviceSetup = async () => {
    setVerifying(true);

    try {
      const [locResult, mockResult, permResult] = await Promise.all([
        MockLocationProvider.isLocationEnabled(),
        MockLocationProvider.isMockLocationApp(),
        MockLocationProvider.checkMockPermission(),
      ]);

      setLocationEnabled(locResult.enabled);
      setIsDefaultMockApp(mockResult.isDefaultMockApp);
      setHasMockPermission(permResult.hasMockPermission);

      if (
        locResult.enabled &&
        mockResult.isDefaultMockApp &&
        permResult.hasMockPermission
      ) {
        setVerified(true);
      }
    } catch (err) {
      // Silent fail — user can still proceed
    } finally {
      setVerifying(false);
    }
  };

  const statusColor = (value: boolean | null) => {
    if (value === null) return "bg-gray-700 text-gray-400";
    return value ? "bg-green-900/50 text-green-400" : "bg-red-900/50 text-red-400";
  };

  const statusText = (value: boolean | null) => {
    if (value === null) return "—";
    return value ? "Passed" : "Failed";
  };

  const allPassed =
    locationEnabled === true && isDefaultMockApp === true && hasMockPermission === true;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4">
      <div className="text-center max-w-md w-full">
        <div className="flex items-center justify-center gap-4 mb-8">
          <NomadixLogo size="medium" />
          <h1 className="text-3xl font-bold text-indigo-400">Nomadix</h1>
        </div>

        <p className="text-lg text-gray-300 mb-8">
          Verify your device setup before opening the dashboard
        </p>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-indigo-400 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              Device Requirements
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded border border-gray-700">
              <div>
                <p className="text-sm font-medium text-gray-200">Location Services</p>
                <p className="text-xs text-gray-400">Must be enabled in Android Settings</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(locationEnabled)}`}>
                {statusText(locationEnabled)}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded border border-gray-700">
              <div>
                <p className="text-sm font-medium text-gray-200">Mock Location App</p>
                <p className="text-xs text-gray-400">Set Nomadix in Developer Options</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(isDefaultMockApp)}`}>
                {statusText(isDefaultMockApp)}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded border border-gray-700">
              <div>
                <p className="text-sm font-medium text-gray-200">Mock Location Permission</p>
                <p className="text-xs text-gray-400">ACCESS_MOCK_LOCATION granted</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(hasMockPermission)}`}>
                {statusText(hasMockPermission)}
              </span>
            </div>
          </CardContent>
        </Card>

        {!allPassed && !verified && !skipped && (
          <div className="mt-6 p-4 bg-amber-900/20 border border-amber-500/30 rounded-lg text-amber-400 text-sm">
            <AlertTriangle className="h-4 w-4 mr-2" />
            Some checks didn't pass. Make sure Nomadix is selected as the mock location app in Developer Options and location services are enabled.
          </div>
        )}

        <div className="mt-8 space-y-3">
          <Button
            onClick={verifyDeviceSetup}
            disabled={verifying || verified || skipped}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3"
          >
            {verifying ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Verifying...
              </>
            ) : verified ? (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Opening dashboard...
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4 mr-2" />
                Verify Device Setup
              </>
            )}
          </Button>

          <Button
            onClick={() => setSkipped(true)}
            disabled={verifying || verified || skipped}
            className="w-full bg-gray-700 hover:bg-gray-600 text-gray-200 px-6 py-3"
          >
            <ArrowRight className="h-4 w-4 mr-2" />
            Proceed Anyway
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeviceVerification;
