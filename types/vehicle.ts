export interface VehicleMatch {
  make: string;
  model: string;
  yearFrom: number;
  yearTo: number;
}

export interface VehicleModel {
  name: string;
  years: number[];
}

export interface VehicleData {
  make: string;
  models: VehicleModel[];
}
