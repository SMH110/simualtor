import type { SimulationResult } from "./simulation-result";
import type { Transfer } from "./transfer";

export interface SimulateProvider {
  simulate(
    tanksInitialState: Record<string, number>,
    transfers: Transfer[]
  ): Promise<SimulationResult>;
}
