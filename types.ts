export interface GeoLocation {
  lat: number;
  lng: number;
}

export interface Spot {
  id: string;
  name: string;
  description: string;
  image: string | null; // Base64 string
  location: GeoLocation;
  createdAt: number;
  isPublic: boolean; // Determines if the spot is shared
}

// 0=Closed, 1=Name, 2=Image, 3=Description, 4=Privacy
export type WizardStep = 0 | 1 | 2 | 3 | 4;

export interface WizardData {
  name: string;
  image: string | null;
  description: string;
  isPublic: boolean;
}