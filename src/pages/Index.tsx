"use client";

import { Button } from "@/components/ui/button";
import { Ghost, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { MadeWithDyad } from "@/components/made-with-dyad";

const Index = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4">
      <div className="text-center max-w-2xl">
        <div className="flex items-center justify-center gap-4 mb-6">
          <img
            src="/nomadix-logo.png"
            alt="Nomadix Logo"
            className="h-12 w-12 object-contain"
            onError={(e) => {
              e.currentTarget.src = "/placeholder.svg";
              e.currentTarget.className = "h-12 w-12 text-indigo-400";
            }}
          />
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

export default Index;
