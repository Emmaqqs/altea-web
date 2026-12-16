"use client";

import MapView from '@/components/MapView';

export default function MapPage() {
  return (
    <div className="h-screen w-screen bg-gray-50">
      <div className="pt-16 h-full"> {/* leave space for fixed navbar */}
        <div className="h-full">
          <MapView height="calc(100vh - 4rem)" showLegend={true} />
        </div>
      </div>
    </div>
  );
}
