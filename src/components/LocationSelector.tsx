"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, LocateFixed } from "lucide-react";
import { showError } from "@/utils/toast";

interface LocationSelectorProps {
  onLocationSelect: (lat: number, lng: number) => void;
  initialLocation?: { lat: number; lng: number };
}

const LocationSelector = ({ onLocationSelect, initialLocation }: LocationSelectorProps) => {
  const [location, setLocation] = useState<string>("");
  const [latitude, setLatitude] = useState<number | null>(initialLocation?.lat || null);
  const [longitude, setLongitude] = useState<number | null>(initialLocation?.lng || null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Initialize with initial location if provided
  useEffect(() => {
    if (initialLocation) {
      setLatitude(initialLocation.lat);
      setLongitude(initialLocation.lng);
      setLocation(`${initialLocation.lat}, ${initialLocation.lng}`);
    }
  }, [initialLocation]);

  // Handle custom location input
  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocation(e.target.value);
  };

  // Parse custom coordinates
  const parseCoordinates = () => {
    if (!location) return;
    const [lat, lng] = location.split(",").map((coord) => parseFloat(coord.trim()));
    if (!isNaN(lat) && !isNaN(lng)) {
      setLatitude(lat);
      setLongitude(lng);
      onLocationSelect(lat, lng);
    } else {
      showError("Please enter valid coordinates in the format: latitude, longitude");
    }
  };

  // Get current location
  const getCurrentLocation = () => {
    setIsLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setLatitude(lat);
          setLongitude(lng);
          setLocation(`${lat}, ${lng}`);
          onLocationSelect(lat, lng);
          setIsLoading(false);
        },
        (error) => {
          showError("Unable to retrieve your location. Please enter coordinates manually.");
          setIsLoading(false);
        }
      );
    } else {
      showError("Geolocation is not supported by your browser. Please enter coordinates manually.");
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="location" className="text-gray-300">Starting Location</Label>
          <div className="flex gap-2">
            <Input
              id="location"
              placeholder="e.g., 37.7749, -122.4194"
              value={location}
              onChange={handleLocationChange}
              onBlur={parseCoordinates}
              className="bg-gray-700 border-gray-600 text-gray-100"
            />
            <Button
              type="button"
              onClick={getCurrentLocation}
              disabled={isLoading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {isLoading ? (
                <span className="animate-spin">...</span>
              ) : (
                <LocateFixed className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
      <div className="text-sm text-gray-400">
        <p>Nomadix will start obfuscation within 20 miles of this location.</p>
        <p>Click the location button to use your current location.</p>
      </div>
    </div>
  );
};

export default LocationSelector;