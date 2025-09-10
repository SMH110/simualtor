import type { SimulateProvider } from "../types/simulate-provider";
import type { SimulationResult } from "../types/simulation-result";
import type { Transfer } from "../types/transfer";

export class SimulateService {
  private readonly provider: SimulateProvider;
  constructor(provider: SimulateProvider) {
    this.provider = provider;
  }

  simulate(
    tanksInitialState: Record<string, number>,
    transfers: Transfer[]
  ): Promise<SimulationResult> {
    return this.provider.simulate(tanksInitialState, transfers);
  }
}
