import { useState } from 'react';
import { MapPin, X, Clock, Check, Navigation } from 'lucide-react';
import { useLocationContext } from '../context/LocationContext';

export default function LocationModal() {
  const { isModalOpen, setIsModalOpen, location, setLocation, presets } = useLocationContext();
  const [customArea, setCustomArea] = useState('');
  const mapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  if (!isModalOpen) return null;

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customArea.trim()) return;
    setLocation({
      id: `custom-${Date.now()}`,
      label: customArea.trim().slice(0, 28),
      area: customArea.trim(),
      eta: 13,
      lat: location.lat,
      lng: location.lng,
    });
    setCustomArea('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-neutral-100">
        <div className="flex items-center justify-between px-6 py-4 bg-[#F7D51D]">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-5 h-5 text-[#111111]" strokeWidth={2.5} />
            <h2 className="text-lg font-extrabold text-[#111111]">Choose Delivery Location</h2>
          </div>
          <button
            onClick={() => setIsModalOpen(false)}
            className="w-8 h-8 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center transition"
          >
            <X className="w-4 h-4 text-[#111111]" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <form onSubmit={handleCustomSubmit} className="flex gap-2">
            <input
              type="text"
              value={customArea}
              onChange={(e) => setCustomArea(e.target.value)}
              placeholder="Enter street, society, or pincode..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D] focus:border-[#111111]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] text-sm font-bold hover:bg-neutral-800 transition shrink-0"
            >
              Set
            </button>
          </form>

          {mapsKey && (
            <div className="rounded-2xl overflow-hidden border border-neutral-200 h-44">
              <iframe
                title="QuickKart Delivery Zone Map"
                width="100%"
                height="100%"
                loading="lazy"
                src={`https://www.google.com/maps/embed/v1/view?key=${mapsKey}&center=${location.lat},${location.lng}&zoom=14`}
              />
            </div>
          )}

          <div>
            <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">
              Fastest Serviceable Zones
            </p>
            <div className="space-y-2.5">
              {presets.map((preset) => {
                const active = location.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setLocation(preset)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition ${
                      active
                        ? 'border-[#111111] bg-[#FFF9D6]'
                        : 'border-neutral-200 hover:border-[#F7D51D] hover:bg-neutral-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          active ? 'bg-[#111111] text-[#F7D51D]' : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        <Navigation className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#111111]">{preset.label}</p>
                        <p className="text-xs text-neutral-500 mt-0.5">{preset.area}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0C831F] bg-emerald-50 px-2 py-1 rounded-full">
                        <Clock className="w-3 h-3" /> {preset.eta}m
                      </span>
                      {active && <Check className="w-4 h-4 text-[#111111]" strokeWidth={3} />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
