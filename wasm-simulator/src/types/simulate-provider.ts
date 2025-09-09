import type { SimulationResult } from "./simulation-result";

export interface SimulateProvider {
  simulate(transfers: any[]): Promise<SimulationResult>;
}
