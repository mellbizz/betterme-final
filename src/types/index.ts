export interface Wall {
  id: string;
  height: number;
  width: number;
  quantity: number;
}

export interface Opening {
  id: string;
  height: number;
  width: number;
  type: 'door' | 'window';
}

export interface Room {
  id: string;
  name: string;
  defaultHeight: number;
  unit: 'ft' | 'cm' | 'mm' | 'm' | 'in';
  walls: Wall[];
  openings: Opening[];
  ceiling?: {
    length: number;
    width: number;
    includeCeiling: boolean;
  };
}

export interface ClientDetails {
  name: string;
  address: string;
  phone: string;
  email: string;
  projectName: string;
  date: string;
}

export interface CalculationSummary {
  totalWallArea: number;
  totalOpeningsArea: number;
  ceilingArea: number;
  netArea: number;
}