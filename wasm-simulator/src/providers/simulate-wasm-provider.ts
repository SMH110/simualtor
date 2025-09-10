import type { SimulateProvider } from "../types/simulate-provider";
import type { SimulationResult } from "../types/simulation-result";
import type { Transfer } from "../types/transfer";

const go = new Go();

export class SimulateWasmProvider implements SimulateProvider {
  private loaded = false;

  constructor() {
    WebAssembly.instantiateStreaming(fetch("/main.wasm"), go.importObject).then(
      (result) => {
        this.loaded = true;
        go.run(result.instance);
      }
    );
  }

  simulate(
    tanksInitialState: Record<string, number>,
    transfers: Transfer[]
  ): Promise<SimulationResult> {
    if (this.loaded === false) {
      return Promise.reject("WASM not loaded");
    }

    return new Promise<SimulationResult>((resolve) => {
      const simulationResult = simulate_go(
        JSON.stringify({
          transfers: transfers,
          tanksState: tanksInitialState,
        })
      );

      console.log("WASM simulation result:", simulationResult);
      return resolve(JSON.parse(simulationResult));
    });
  }
}
