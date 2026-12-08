"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, LocateFixed, Search } from "lucide-react";
import { showError, showLoading, dismissToast } from "@/utils/toast";
import axios from "axios";

interface LocationSelectorProps {
  onLocationSelect: (lat: number, lng: number) => void;
  initialLocation?: { lat: number; lng: number };
}

const LocationSelector = ({ onLocationSelect, initialLocation }: LocationSelectorProps) => {
  const [location, setLocation] = useState<string>("");
  const [latitude, setLatitude] = useState<number | null>(initialLocation?.lat || null);
  const [longitude, setLongitude] = useState<number | null>(initialLocation?.lng || null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGeocoding, setIsGeocoding] = useState<boolean>(false);

  // Initialize with initial location if provided
  useEffect(() => {
    if (initialLocation) {
      setLatitude(initialLocation.lat);
      setLongitude(initialLocation.lng);
      // Reverse geocode to get location name
      if (initialLocation.lat && initialLocation.lng) {
        reverseGeocode(initialLocation.lat, initialLocation.lng);
      }
    }
  }, [initialLocation]);

  // Handle custom location input
  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocation(e.target.value);
  };

  // Parse coordinates or geocode location name
  const parseLocation = async () => {
    if (!location) return;

    // Check if input is coordinates
    const coordRegex = /^[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)$/;
    if (coordRegex.test(location)) {
      const [lat, lng] = location.split(",").map((coord) => parseFloat(coord.trim()));
      if (!isNaN(lat) && !isNaN(lng)) {
        setLatitude(lat);
        setLongitude(lng);
        onLocationSelect(lat, lng);
        return;
      }
    }

    // If not coordinates, try geocoding
    setIsGeocoding(true);
    const loadingToast = showLoading("Searching for location...");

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
        setLatitude(parseFloat(lat));
        setLongitude(parseFloat(lon));
        onLocationSelect(parseFloat(lat), parseFloat(lon));
        dismissToast(loadingToast);
      } else {
        throw new Error("No results found");
      }
    } catch (error) {
      dismissToast(loadingToast);
      showError("Could not find location. Please try a more specific address or coordinates.");
    } finally {
      setIsGeocoding(false);
    }
  };

  // Reverse geocode coordinates to get location name
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
        {
          headers: {
            "User-Agent": "Nomadix/1.0 (location-obfuscation-app)",
          },
        }
      );

      if (response.data && response.data.display_name) {
        setLocation(response.data.display_name);
      }
    } catch (error) {
      console.error("Reverse geocoding failed:", error);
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
          reverseGeocode(lat, lng);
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
              placeholder="e.g., San Francisco or 37.7749, -122.4194"
              value={location}
              onChange={handleLocationChange}
              onKeyDown={(e) => e.key === 'Enter' && parseLocation()}
              className="bg-gray-700 border-gray-600 text-gray-100"
            />
            <Button
              type="button"
              onClick={parseLocation}
              disabled={isGeocoding}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {isGeocoding ? (
                <span className="animate-spin">...</span>
              ) : (
                <Search className="h-4 w-4" />
              )}
            </Button>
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
        <p>Enter a location name or coordinates, or click the location button to use your current location.</p>
      </div>
    </div>
  );
};

export default LocationSelector;