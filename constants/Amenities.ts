// One source of truth for amenity labels and icons.
// Order matches the concept mockup.
export const Amenities = [
  { key: 'wifi', label: 'Wi-Fi', icon: 'wifi' },
  { key: 'outlets', label: 'Outlets', icon: 'power-plug-outline' },
  { key: 'restrooms', label: 'Restrooms', icon: 'toilet' },
  { key: 'seating', label: 'Seating', icon: 'seat-outline' },
  {
    key: 'studyRooms',
    label: 'Study rooms',
    icon: 'book-open-page-variant-outline',
  },
  { key: 'parking', label: 'Parking', icon: 'parking' },
  { key: 'computers', label: 'Computers', icon: 'laptop' },
] as const;
