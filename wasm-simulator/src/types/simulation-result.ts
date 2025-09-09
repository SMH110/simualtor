import type { DateValuePoint } from "./date-value-point";

export type SimulationResult = {
  flowRates: Record<string, DateValuePoint[]>;
  inventories: Record<string, DateValuePoint[]>;
};
