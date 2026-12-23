import { createContext, useContext, useState } from 'react';

const LocationContext = createContext(null);

export const PRESET_LOCATIONS = [
  {
    id: 'koramangala',
    label: 'Koramangala 4th Block',
    area: '80 Feet Road, Bengaluru 560034',
    eta: 10,
    lat: 12.9352,
    lng: 77.6245,
  },
  {
    id: 'indiranagar',
    label: 'Indiranagar 100ft Rd',
    area: 'CMH Metro Station, Bengaluru 560038',
    eta: 12,
    lat: 12.9719,
    lng: 77.6412,
  },
  {
    id: 'hsr',
    label: 'HSR Layout Sector 2',
    area: '27th Main Road, Bengaluru 560102',
    eta: 11,
    lat: 12.9121,
    lng: 77.6446,
  },
  {
    id: 'whitefield',
    label: 'Whitefield Main Rd',
    area: 'ITPL, Bengaluru 560066',
    eta: 14,
    lat: 12.9698,
    lng: 77.7499,
  },
];

export function LocationProvider({ children }) {
  const [location, setLocationState] = useState(() => {
    try {
      const saved = localStorage.getItem('qk_location');
      return saved ? JSON.parse(saved) : PRESET_LOCATIONS[0];
    } catch {
      return PRESET_LOCATIONS[0];
    }
  });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const setLocation = (loc) => {
    setLocationState(loc);
    localStorage.setItem('qk_location', JSON.stringify(loc));
    setIsModalOpen(false);
  };

  return (
    <LocationContext.Provider
      value={{ location, setLocation, isModalOpen, setIsModalOpen, presets: PRESET_LOCATIONS }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocationContext must be used inside LocationProvider');
  return ctx;
}
