import type { SimulateProvider } from "../types/simulate-provider";
import type { SimulationResult } from "../types/simulation-result";
import type { Transfer } from "../types/transfer";

export class SimulateApiProvider implements SimulateProvider {
  simulate(
    tanksState: Record<string, number>,
    transfers: Transfer[]
  ): Promise<SimulationResult> {
    const endpoint = import.meta.env.DEV
      ? "http://localhost:8080/api/simulate"
      : "/api/simulate";
    return fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transfers: transfers,
        tanksState: tanksState,
      }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }
        return response.json();
      })
      .then((data) => data as SimulationResult);
  }
}
