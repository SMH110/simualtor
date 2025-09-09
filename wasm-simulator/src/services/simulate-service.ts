import type { SimulateProvider } from "../types/simulate-provider";
import type { SimulationResult } from "../types/simulation-result";

export class SimulateService {
  private readonly provider: SimulateProvider;
  constructor(provider: SimulateProvider) {
    this.provider = provider;
  }

  simulate(transfers: any[]): Promise<SimulationResult> {
    return this.provider.simulate(transfers);
  }
}
