import type { DateValuePoint } from "./types/date-value-point";
import type { Transfer } from "./types/transfer";

const go = new Go();
let loaded = false;

export function simulate(transfers: Transfer[]) {
  return new Promise<Record<string, DateValuePoint[]>>((resolve) => {
    if (loaded === false) {
      loaded = true;
      WebAssembly.instantiateStreaming(fetch("main.wasm"), go.importObject)
        .then((result) => {
          go.run(result.instance);
          const simulationResult = simulate_go(JSON.stringify(transfers));
          return resolve(JSON.parse(simulationResult));
        })
        .catch(console.log);
    } else {
      resolve(JSON.parse(simulate_go(JSON.stringify(transfers))));
    }
  });
}
