import type { Transfer } from "./types/transfer";

const go = new Go();

export function simulate(transfers: Transfer[]) {
  WebAssembly.instantiateStreaming(fetch("main.wasm"), go.importObject)
    .then((result) => {
      go.run(result.instance);
      const simulationResult = simulate_go(JSON.stringify(transfers));
      console.log(JSON.parse(simulationResult));
    })
    .catch(console.log);
}
