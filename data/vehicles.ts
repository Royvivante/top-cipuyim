import type { VehicleData, VehicleModel } from "@/types/vehicle";

function yearRange(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

export const vehicles: VehicleData[] = [
  {
    make: "Ford",
    models: [
      { name: "Ranger", years: yearRange(2016, 2026) },
      { name: "Everest", years: yearRange(2019, 2026) },
      { name: "Focus", years: yearRange(2018, 2024) },
      { name: "Puma", years: yearRange(2020, 2026) },
    ],
  },
  {
    make: "Hyundai",
    models: [
      { name: "Tucson", years: yearRange(2019, 2026) },
      { name: "Kona", years: yearRange(2018, 2026) },
      { name: "i20", years: yearRange(2020, 2026) },
      { name: "Santa Fe", years: yearRange(2019, 2026) },
    ],
  },
  {
    make: "Isuzu",
    models: [
      { name: "D-Max", years: yearRange(2017, 2026) },
      { name: "MU-X", years: yearRange(2021, 2026) },
    ],
  },
  {
    make: "Kia",
    models: [
      { name: "Sportage", years: yearRange(2019, 2026) },
      { name: "Sorento", years: yearRange(2020, 2026) },
      { name: "Picanto", years: yearRange(2018, 2026) },
      { name: "Niro", years: yearRange(2022, 2026) },
    ],
  },
  {
    make: "Mazda",
    models: [
      { name: "CX-5", years: yearRange(2017, 2026) },
      { name: "CX-30", years: yearRange(2020, 2026) },
      { name: "Mazda3", years: yearRange(2019, 2026) },
      { name: "CX-60", years: yearRange(2023, 2026) },
    ],
  },
  {
    make: "Mitsubishi",
    models: [
      { name: "L200", years: yearRange(2015, 2026) },
      { name: "Outlander", years: yearRange(2018, 2026) },
      { name: "Eclipse Cross", years: yearRange(2018, 2026) },
      { name: "ASX", years: yearRange(2020, 2026) },
    ],
  },
  {
    make: "Skoda",
    models: [
      { name: "Octavia", years: yearRange(2017, 2026) },
      { name: "Karoq", years: yearRange(2020, 2026) },
      { name: "Kodiaq", years: yearRange(2017, 2026) },
    ],
  },
  {
    make: "Toyota",
    models: [
      { name: "Hilux", years: yearRange(2016, 2026) },
      { name: "Corolla", years: yearRange(2018, 2026) },
      { name: "Corolla Cross", years: yearRange(2022, 2026) },
      { name: "Land Cruiser", years: yearRange(2016, 2026) },
      { name: "RAV4", years: yearRange(2019, 2026) },
      { name: "Yaris", years: yearRange(2020, 2026) },
      { name: "C-HR", years: yearRange(2017, 2026) },
    ],
  },
];

/** Flat list of all makes for dropdowns */
export const vehicleMakes: string[] = vehicles.map((v) => v.make);

/** Get models for a specific make */
export function getModelsByMake(make: string): VehicleModel[] {
  return vehicles.find((v) => v.make === make)?.models ?? [];
}

/** Get years for a specific make + model */
export function getYearsByMakeModel(make: string, model: string): number[] {
  return (
    vehicles
      .find((v) => v.make === make)
      ?.models.find((m) => m.name === model)?.years ?? []
  );
}
