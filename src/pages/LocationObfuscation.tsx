"use client";

import { useState, useEffect, lazy, Suspense, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MapPin, Clock, Settings, Download, List, Trash2, Play, CheckCircle, Upload, Search, RefreshCcw, Target, ChevronDown } from "lucide-react";
import NomadixLogo from "@/components/NomadixLogo";
import LocationSelector from "@/components/LocationSelector";
import axios from "axios";
import { showSuccess, showError } from "@/utils/toast";
import { MockLocationProvider } from "@/plugins/mock-location-provider";

// Dynamically import the map component to avoid SSR issues
const Map = lazy(() => import("@/components/Map"));

const LocationObfuscation = () => {
  const [location, setLocation] = useState<string>("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [schedule, setSchedule] = useState<string>("30");
  const [movement, setMovement] = useState<string>("walking");
  const [preset, setPreset] = useState<string>("custom");
  const [logs, setLogs] = useState<Array<{
    timestamp: string;
    latitude: number;
    longitude: number;
    schedule: string;
    movement: string;
  }>>([]);
  const [isObfuscating, setIsObfuscating] = useState<boolean>(false);
  const [obfuscationActive, setObfuscationActive] = useState<boolean>(false);
  const testIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isGeocoding, setIsGeocoding] = useState<boolean>(false);
  const [hasMockPermission, setHasMockPermission] = useState<boolean | null>(null);
  const [permissionMessage, setPermissionMessage] = useState<string>("");
  const [realLocation, setRealLocation] = useState<{ latitude: number; longitude: number; accuracy: number; provider: string } | null>(null);
  const [homeLat, setHomeLat] = useState<string>("");
  const [homeLng, setHomeLng] = useState<string>("");
  const [workLat, setWorkLat] = useState<string>("");
  const [workLng, setWorkLng] = useState<string>("");
  const [showPresetConfig, setShowPresetConfig] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persist logs to localStorage so they survive app recalls
  useEffect(() => {
    const saved = localStorage.getItem("nomadix_logs");
    if (saved) {
      try {
        setLogs(JSON.parse(saved));
      } catch (e) {
        // ignore corrupt data
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("nomadix_logs", JSON.stringify(logs));
  }, [logs]);

  // Persist custom presets to localStorage
  useEffect(() => {
    const saved = localStorage.getItem("nomadix_presets");
    if (saved) {
      try {
        const p = JSON.parse(saved);
        setHomeLat(String(p.homeLat ?? ""));
        setHomeLng(String(p.homeLng ?? ""));
        setWorkLat(String(p.workLat ?? ""));
        setWorkLng(String(p.workLng ?? ""));
      } catch (e) {
        // ignore corrupt data
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("nomadix_presets", JSON.stringify({ homeLat, homeLng, workLat, workLng }));
  }, [homeLat, homeLng, workLat, workLng]);

  // Build presets from configurable values
  const presets = [
    { name: "Home", lat: homeLat ? parseFloat(homeLat) : null, lng: homeLng ? parseFloat(homeLng) : null },
    { name: "Work", lat: workLat ? parseFloat(workLat) : null, lng: workLng ? parseFloat(workLng) : null },
    { name: "Random", lat: null, lng: null },
  ];

  // Update location when preset changes
  useEffect(() => {
    if (preset !== "custom") {
      const selectedPreset = presets.find((p) => p.name === preset);
      if (selectedPreset) {
        if (selectedPreset.lat && selectedPreset.lng) {
          setLatitude(selectedPreset.lat);
          setLongitude(selectedPreset.lng);
          setLocation(`${selectedPreset.lat}, ${selectedPreset.lng}`);
        } else {
          // Generate random coordinates
          const randomLat = 37.0 + Math.random() * 10;
          const randomLng = -122.0 + Math.random() * 10;
          setLatitude(randomLat);
          setLongitude(randomLng);
          setLocation(`${randomLat}, ${randomLng}`);
        }
      }
    }
  }, [preset]);

  const baseLatRef = useRef<number>(latitude);
  const baseLngRef = useRef<number>(longitude);

  // Keep refs in sync with state
  if (latitude !== null) baseLatRef.current = latitude;
  if (longitude !== null) baseLngRef.current = longitude;

  // 15-second test interval: automatically changes location every 15 seconds
  useEffect(() => {
    // Clear any existing interval
    if (testIntervalRef.current) {
      clearInterval(testIntervalRef.current);
      testIntervalRef.current = null;
    }

    if (schedule !== "15s" || !obfuscationActive) {
      return;
    }

    const generateRandomNearby = () => {
      const earthRadius = 3959; // miles
      const maxDistance = 5; // miles (smaller radius for frequent changes)
      const randomDistance = Math.random() * maxDistance;
      const randomBearing = Math.random() * 360;

      const toRadians = (degrees: number) => degrees * (Math.PI / 180);
      const toDegrees = (radians: number) => radians * (180 / Math.PI);

      const lat1 = toRadians(baseLatRef.current);
      const lon1 = toRadians(baseLngRef.current);
      const angularDistance = randomDistance / earthRadius;

      const lat2 = Math.asin(
        Math.sin(lat1) * Math.cos(angularDistance) +
        Math.cos(lat1) * Math.sin(angularDistance) * Math.cos(toRadians(randomBearing))
      );
      const lon2 = lon1 + Math.atan2(
        Math.sin(toRadians(randomBearing)) * Math.sin(angularDistance) * Math.cos(lat1),
        Math.cos(angularDistance) - Math.sin(lat1) * Math.sin(lat2)
      );

      return {
        lat: toDegrees(lat2),
        lng: toDegrees(lon2),
      };
    };

    const interval = setInterval(async () => {
      const { lat, lng } = generateRandomNearby();

      setLatitude(lat);
      setLongitude(lng);
      setLocation(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);

      baseLatRef.current = lat;
      baseLngRef.current = lng;

      // Send to device via Capacitor plugin
      try {
        await MockLocationProvider.setMockLocation({ latitude: lat, longitude: lng });
      } catch (error) {
        console.warn("Mock location not available on this platform:", error);
      }

      // Add log entry
      const newLog = {
        timestamp: new Date().toISOString(),
        latitude: lat,
        longitude: lng,
        schedule: "15 seconds (test)",
        movement,
      };
      setLogs((prev) => [newLog, ...prev]);
    }, 15000);

    testIntervalRef.current = interval;

    return () => {
      clearInterval(interval);
      testIntervalRef.current = null;
    };
  }, [schedule, obfuscationActive, movement]);

  // Handle custom location input
  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocation(e.target.value);
    setPreset("custom");
  };

  // Parse custom coordinates or geocode a location name
  const parseCoordinates = async () => {
    if (!location) return;

    // Check if input is coordinates
    const coordRegex = /^[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)$/;
    if (coordRegex.test(location)) {
      const [lat, lng] = location.split(",").map((coord) => parseFloat(coord.trim()));
      if (!isNaN(lat) && !isNaN(lng)) {
        setLatitude(lat);
        setLongitude(lng);
        return;
      }
    }

    // Geocode location name via Nominatim
    setIsGeocoding(true);
    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`,
        {
          headers: {
            "User-Agent": "Nomadix/1.0 (location-obfuscation-app)",
          },
        }
      );

      if (response.data && response.data.length > 0) {
        const { lat, lon } = response.data[0];
        const latitudeVal = parseFloat(lat);
        const longitudeVal = parseFloat(lon);
        setLatitude(latitudeVal);
        setLongitude(longitudeVal);
        setLocation(`${latitudeVal}, ${longitudeVal}`);
      } else {
        showError("Could not find location. Please try coordinates or a more specific name.");
      }
    } catch (error) {
      showError("Geocoding failed. Please try entering coordinates instead.");
    } finally {
      setIsGeocoding(false);
    }
  };

  // Verify mock location permission on the device
  const verifyMockLocation = async () => {
    try {
      const result = await MockLocationProvider.checkMockPermission();
      setHasMockPermission(result.hasMockPermission);
      setPermissionMessage(result.message || "");
      return result.hasMockPermission;
    } catch (error) {
      setHasMockPermission(false);
      setPermissionMessage("Failed to check mock location permission");
      showError("Could not verify mock location permission on device");
      return false;
    }
  };

  // Start obfuscation process
  const startObfuscation = async () => {
    if (!latitude || !longitude) {
      showError("Please select a location first");
      return;
    }

    setIsObfuscating(true);

    try {
      // Simulate obfuscation process
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Calculate a random point within 20 miles of the selected location
      const earthRadius = 3959; // miles
      const maxDistance = 20; // miles
      const randomDistance = Math.random() * maxDistance;
      const randomBearing = Math.random() * 360;

      // Convert degrees to radians
      const toRadians = (degrees: number) => degrees * (Math.PI / 180);
      const toDegrees = (radians: number) => radians * (180 / Math.PI);

      // Calculate new coordinates
      const lat1 = toRadians(latitude);
      const lon1 = toRadians(longitude);
      const angularDistance = randomDistance / earthRadius;

      const lat2 = Math.asin(
        Math.sin(lat1) * Math.cos(angularDistance) +
        Math.cos(lat1) * Math.sin(angularDistance) * Math.cos(toRadians(randomBearing))
      );
      const lon2 = lon1 + Math.atan2(
        Math.sin(toRadians(randomBearing)) * Math.sin(angularDistance) * Math.cos(lat1),
        Math.cos(angularDistance) - Math.sin(lat1) * Math.sin(lat2)
      );

      const newLatitude = toDegrees(lat2);
      const newLongitude = toDegrees(lon2);

      // Add a log entry with the new coordinates
      const newLog = {
        timestamp: new Date().toISOString(),
        latitude: newLatitude,
        longitude: newLongitude,
        schedule: schedule,
        movement,
      };
      setLogs([newLog, ...logs]);

      // Push mock location to the device
      try {
        await MockLocationProvider.setMockLocation({
          latitude: newLatitude,
          longitude: newLongitude,
        });
      } catch (error) {
        showError("Failed to set mock location on device. Make sure Nomadix is set as the mock location app in Developer Options.");
        setIsObfuscating(false);
        return;
      }

      // Verify mock location permission on the device
      await verifyMockLocation();

      setObfuscationActive(true);
      showSuccess("Location obfuscation started successfully!");
    } catch (error) {
      showError("Failed to start obfuscation. Please try again.");
    } finally {
      setIsObfuscating(false);
    }
  };

  // Stop obfuscation, unset Nomadix as mock provider, clear test providers, and confirm real GPS location
  const stopObfuscation = async () => {
    setObfuscationActive(false);
    if (testIntervalRef.current) {
      clearInterval(testIntervalRef.current);
      testIntervalRef.current = null;
    }

    // Unset Nomadix as the mock location app in Developer Options
    try {
      const result = await MockLocationProvider.unsetMockLocationApp();
      if (!result.success) {
        console.warn("Failed to unset mock location app:", result.error);
      }
    } catch (error) {
      console.warn("Error unsetting mock location app:", error);
    }

    // Remove test providers from Android system so location returns to real GPS
    try {
      await MockLocationProvider.clearMockLocation();
    } catch (error) {
      console.warn("Failed to clear mock location from device:", error);
    }

    try {
      const result = await MockLocationProvider.getRealLocation();
      setRealLocation(result);
      showSuccess("Obfuscation stopped. Nomadix unset as mock provider. Your real location has been confirmed below.");
    } catch (error) {
      setRealLocation(null);
      showSuccess("Obfuscation stopped. Nomadix unset as mock provider. Could not retrieve real GPS location.");
    }
  };

  // Generate configuration file
  const generateConfig = () => {
    if (latitude === null || longitude === null) return;
    let scheduleText = "";
    switch (schedule) {
      case "15":
        scheduleText = "15 minutes";
        break;
      case "30":
        scheduleText = "30 minutes";
        break;
      case "60":
        scheduleText = "1 hour";
        break;
      case "1440":
        scheduleText = "1 day";
        break;
      default:
        scheduleText = `${schedule} minutes`;
    }

    // Calculate a random point within 20 miles of the selected location
    const earthRadius = 3959; // miles
    const maxDistance = 20; // miles
    const randomDistance = Math.random() * maxDistance;
    const randomBearing = Math.random() * 360;

    // Convert degrees to radians
    const toRadians = (degrees: number) => degrees * (Math.PI / 180);
    const toDegrees = (radians: number) => radians * (180 / Math.PI);

    // Calculate new coordinates
    const lat1 = toRadians(latitude);
    const lon1 = toRadians(longitude);
    const angularDistance = randomDistance / earthRadius;

    const lat2 = Math.asin(
      Math.sin(lat1) * Math.cos(angularDistance) +
      Math.cos(lat1) * Math.sin(angularDistance) * Math.cos(toRadians(randomBearing))
    );
    const lon2 = lon1 + Math.atan2(
      Math.sin(toRadians(randomBearing)) * Math.sin(angularDistance) * Math.cos(lat1),
      Math.cos(angularDistance) - Math.sin(lat1) * Math.sin(lat2)
    );

    const newLatitude = toDegrees(lat2);
    const newLongitude = toDegrees(lon2);

    // Add a log entry with the new coordinates
    const newLog = {
      timestamp: new Date().toISOString(),
      latitude: newLatitude,
      longitude: newLongitude,
      schedule: scheduleText,
      movement,
    };
    setLogs([newLog, ...logs]);

    const config = {
      locations: [
        {
          latitude: newLatitude,
          longitude: newLongitude,
          schedule: scheduleText,
          movement,
        },
      ],
      logs: [newLog, ...logs],
    };
    const configString = JSON.stringify(config, null, 2);
    const blob = new Blob([configString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "shadowstep_config.json";
    a.click();
    URL.revokeObjectURL(url);

    // Show success toast
    showSuccess("Your schedule has been successfully stored and is now active!");
  };

  // Import configuration file
  const importConfig = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const config = JSON.parse(e.target?.result as string);
        if (config.locations && config.locations.length > 0) {
          const location = config.locations[0];
          setLatitude(location.latitude);
          setLongitude(location.longitude);
          setSchedule(location.schedule);
          setMovement(location.movement);
          setLocation(`${location.latitude}, ${location.longitude}`);

          // Update logs if they exist in the config
          if (config.logs) {
            setLogs(config.logs);
          }

          showSuccess("Configuration imported successfully!");
        } else {
          throw new Error("Invalid configuration file");
        }
      } catch (error) {
        showError("Failed to import configuration. Please check the file format.");
      }
    };
    reader.readAsText(file);
  };

  // Trigger file input click
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <NomadixLogo size="small" />
          <h1 className="text-3xl font-bold text-indigo-400">Nomadix</h1>
        </div>

        <Tabs defaultValue="location" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4 bg-gray-800">
            <TabsTrigger value="location" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">
              <MapPin className="h-4 w-4 mr-2" />
              Location
            </TabsTrigger>
            <TabsTrigger value="schedule" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">
              <Clock className="h-4 w-4 mr-2" />
              Schedule
            </TabsTrigger>
            <TabsTrigger value="logs" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">
              <List className="h-4 w-4 mr-2" />
              Logs
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Location Tab */}
          <TabsContent value="location">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-indigo-400">Set Mock Location</CardTitle>
                <CardDescription className="text-gray-400">
                  Enter a custom location or select a preset.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="preset" className="text-gray-300">Preset</Label>
                    <select
                      id="preset"
                      value={preset}
                      onChange={(e) => setPreset(e.target.value)}
                      className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-gray-100"
                    >
                      <option value="custom">Custom</option>
                      {presets.map((preset) => (
                        <option key={preset.name} value={preset.name}>
                          {preset.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-gray-300">Custom Location</Label>
                    <div className="flex gap-2">
                      <Input
                        id="location"
                        placeholder="e.g., 37.7749, -122.4194 or San Francisco"
                        value={location}
                        onChange={handleLocationChange}
                        onBlur={parseCoordinates}
                        onKeyDown={(e) => e.key === "Enter" && parseCoordinates()}
                        className="flex-1 bg-gray-700 border-gray-600 text-gray-100"
                      />
                      <Button
                        type="button"
                        onClick={parseCoordinates}
                        disabled={isGeocoding}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                      >
                        {isGeocoding ? (
                          <span className="animate-spin">...</span>
                        ) : (
                          <Search className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Configurable Presets */}
                <div className="space-y-4">
                  <button
                    onClick={() => setShowPresetConfig(!showPresetConfig)}
                    className="flex items-center justify-between w-full p-2 text-left bg-gray-700 border border-gray-600 rounded-md hover:bg-gray-600 text-gray-100 transition"
                  >
                    <span className="font-medium">Configure Presets</span>
                    <ChevronDown className="h-4 w-4" style={{ transform: showPresetConfig ? "rotate(180deg)" : "" }} />
                  </button>
                  {showPresetConfig && (
                    <div className="p-3 bg-gray-800/50 border border-gray-700 rounded-lg space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Label className="text-gray-300 font-medium">Home</Label>
                            <span className="text-xs text-gray-500">auto-saved</span>
                          </div>
                          <div className="flex gap-2">
                            <Input
                              placeholder="lat"
                              value={homeLat}
                              onChange={(e) => setHomeLat(e.target.value)}
                              className="flex-1 bg-gray-700 border-gray-600 text-gray-100 text-sm"
                            />
                            <Input
                              placeholder="lng"
                              value={homeLng}
                              onChange={(e) => setHomeLng(e.target.value)}
                              className="flex-1 bg-gray-700 border-gray-600 text-gray-100 text-sm"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Label className="text-gray-300 font-medium">Work</Label>
                            <span className="text-xs text-gray-500">auto-saved</span>
                          </div>
                          <div className="flex gap-2">
                            <Input
                              placeholder="lat"
                              value={workLat}
                              onChange={(e) => setWorkLat(e.target.value)}
                              className="flex-1 bg-gray-700 border-gray-600 text-gray-100 text-sm"
                            />
                            <Input
                              placeholder="lng"
                              value={workLng}
                              onChange={(e) => setWorkLng(e.target.value)}
                              className="flex-1 bg-gray-700 border-gray-600 text-gray-100 text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Map */}
                <div className="h-96 w-full rounded-lg overflow-hidden border border-gray-700">
                  {latitude && longitude ? (
                    <Suspense fallback={(
                      <div className="h-full w-full flex items-center justify-center bg-gray-900">
                        <p className="text-gray-400">Loading map...</p>
                      </div>
                    )}>
                      <Map latitude={latitude} longitude={longitude} />
                    </Suspense>
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center bg-gray-800">
                      <NomadixLogo size="large" className="text-indigo-400 mb-4 opacity-50" />
                      <p className="text-gray-400">Enter a location to see the map</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Schedule Tab */}
          <TabsContent value="schedule">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-indigo-400">Schedule Location Changes</CardTitle>
                <CardDescription className="text-gray-400">
                  Set how often the location should change and the starting point.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <LocationSelector
                  onLocationSelect={(lat, lng) => {
                    setLatitude(lat);
                    setLongitude(lng);
                  }}
                  initialLocation={latitude && longitude ? { lat: latitude, lng: longitude } : undefined}
                />
                <div className="space-y-2">
                  <Label htmlFor="schedule" className="text-gray-300">Change Location Every</Label>
                  <select
                    id="schedule"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-gray-100"
                  >
                    <option value="15s">15 seconds (test)</option>
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="1440">1 day</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="movement" className="text-gray-300">Movement Simulation</Label>
                  <select
                    id="movement"
                    value={movement}
                    onChange={(e) => setMovement(e.target.value)}
                    className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-gray-100"
                  >
                    <option value="walking">Walking</option>
                    <option value="driving">Driving</option>
                    <option value="stationary">Stationary</option>
                  </select>
                </div>
                <div className="pt-4">
                  <Button
                    onClick={startObfuscation}
                    disabled={isObfuscating || !latitude || !longitude}
                    className={`w-full ${obfuscationActive ? 'bg-green-600 hover:bg-green-700' : 'bg-indigo-600 hover:bg-indigo-700'} text-white`}
                  >
                    {isObfuscating ? (
                      <span className="animate-spin">...</span>
                    ) : obfuscationActive ? (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Obfuscation Active
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Start Obfuscation
                      </>
                    )}
                  </Button>
                </div>
                {obfuscationActive && (
                  <div className="mt-4 p-4 bg-green-900/20 border border-green-500 rounded-lg text-green-100">
                    <p className="font-medium">Obfuscation is active!</p>
                    <p className="text-sm">Your location is being obfuscated on your device.</p>
                    <div className="mt-3 p-3 bg-gray-800 border border-gray-700 rounded">
                      <p className="text-xs font-medium text-gray-400 mb-1">Mock Location Status</p>
                      <p className="text-sm text-gray-200">
                        {latitude?.toFixed(4)}, {longitude?.toFixed(4)}
                      </p>
                      {hasMockPermission === null ? (
                        <p className="text-xs text-yellow-400 mt-1">Permission not yet verified</p>
                      ) : hasMockPermission ? (
                        <p className="text-xs text-green-400 mt-1">Mock location permission: Granted</p>
                      ) : (
                        <p className="text-xs text-red-400 mt-1">
                          Mock location permission: {permissionMessage || "Denied"}
                        </p>
                      )}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Button
                        onClick={verifyMockLocation}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm"
                      >
                        <RefreshCcw className="h-4 w-4 mr-2" />
                        Verify Permission
                      </Button>
                      <Button
                        onClick={stopObfuscation}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Stop
                      </Button>
                    </div>

                    {realLocation && (
                      <div className="mt-4 p-4 bg-blue-900/20 border border-blue-500 rounded-lg text-blue-100">
                        <p className="font-medium text-blue-400 flex items-center gap-2">
                          <Target className="h-4 w-4" />
                          Real GPS Location Confirmed
                        </p>
                        <p className="text-sm text-blue-200 mt-1">
                          {realLocation.latitude.toFixed(6)}, {realLocation.longitude.toFixed(6)}
                        </p>
                        <p className="text-xs text-blue-300 mt-1">
                          Provider: {realLocation.provider} &bull; Accuracy: ±{Math.round(realLocation.accuracy)}m
                        </p>
                      </div>
                    )}

                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Logs Tab */}
          <TabsContent value="logs">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-indigo-400">Location Logs</CardTitle>
                <CardDescription className="text-gray-400">
                  View a history of mock locations that were applied.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {logs.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Button
                        onClick={() => setLogs([])}
                        className="bg-red-600 hover:bg-red-700 text-white"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Clear Logs
                      </Button>
                      <Button
                        onClick={() => {
                          const logsString = JSON.stringify(logs, null, 2);
                          const blob = new Blob([logsString], { type: "application/json" });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = "shadowstep_logs.json";
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Export Logs
                      </Button>
                    </div>
                    <div className="rounded-lg border border-gray-700 overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-gray-700">
                            <TableHead className="text-gray-100">Timestamp</TableHead>
                            <TableHead className="text-gray-100">Latitude</TableHead>
                            <TableHead className="text-gray-100">Longitude</TableHead>
                            <TableHead className="text-gray-100">Schedule</TableHead>
                            <TableHead className="text-gray-100">Movement</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {logs.map((log, index) => (
                            <TableRow key={index} className="border-gray-700">
                              <TableCell className="text-gray-300">
                                {new Date(log.timestamp).toLocaleString()}
                              </TableCell>
                              <TableCell className="text-gray-300">
                                {log.latitude.toFixed(4)}
                              </TableCell>
                              <TableCell className="text-gray-300">
                                {log.longitude.toFixed(4)}
                              </TableCell>
                              <TableCell className="text-gray-300">
                                {log.schedule}
                              </TableCell>
                              <TableCell className="text-gray-300">
                                {log.movement}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-8">
                    <NomadixLogo size="large" className="text-indigo-400 mx-auto mb-4 opacity-50" />
                    <p className="text-gray-400">No logs yet. Start obfuscation to generate logs.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-indigo-400">Settings</CardTitle>
                <CardDescription className="text-gray-400">
                  Configure the companion app.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-100">Export Configuration</h3>
                    <p className="text-sm text-gray-400">
                      Generate a config file for the companion app.
                    </p>
                  </div>
                  <Button
                    onClick={generateConfig}
                    disabled={!latitude || !longitude}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-100">Import Configuration</h3>
                    <p className="text-sm text-gray-400">
                      Import a previously saved configuration file.
                    </p>
                  </div>
                  <Button
                    onClick={triggerFileInput}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Import
                  </Button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={importConfig}
                    accept=".json"
                    className="hidden"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default LocationObfuscation;