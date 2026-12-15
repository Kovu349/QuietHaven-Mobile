// One source of truth for amenity labels and icons.
// Order matches the concept mockup.
export const Amenities = [
  { key: 'wifi', label: 'Wi-Fi', icon: 'wifi' },
  { key: 'outlets', label: 'Outlets', icon: 'plug' },
  { key: 'restrooms', label: 'Restrooms', icon: 'restroom' },
  { key: 'seating', label: 'Seating', icon: 'seat' },
  { key: 'studyRooms', label: 'Study rooms', icon: 'book' },
  { key: 'parking', label: 'Parking', icon: 'car' },
  { key: 'computers', label: 'Computers', icon: 'laptop' },
] as const;
