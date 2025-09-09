import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";
import { renderGraphs } from "./graphs";
import { SimulateApiProvider } from "./providers/simulate-api-provider";
import { SimulateWasmProvider } from "./providers/simulate-wasm-provider";
import { SimulateService } from "./services/simulate-service";
import { setupTransferGrid } from "./transfer-grid";
import type { Transfer } from "./types/transfer";

ModuleRegistry.registerModules([AllCommunityModule]);
createStatus();
const simulateApiProvider = new SimulateApiProvider();
const simulateWasmProvider = new SimulateWasmProvider();
let simulateService = new SimulateService(simulateApiProvider);

let transfers: Transfer[] = [
  {
    flowRate: 10.0,
    source: "Tank 1",
    destination: "Tank 4",
    id: "T1",
    start: "2025-09-01T00:00:00Z",
    end: "2025-09-03T00:00:00Z",
  },
  //   {
  //     flowRate: 10.0,
  //     source: "Tank 2",
  //     destination: "Tank 4",
  //     id: "T2",
  //     start: "2025-09-01T00:00:00Z",
  //     end: "2025-09-03T00:00:00Z",
  //   },
  //   {
  //     flowRate: 10.0,
  //     source: "Tank 3",
  //     destination: "Tank 4",
  //     id: "T3",
  //     start: "2025-09-02T00:00:00Z",
  //     end: "2025-09-05T00:00:00Z",
  //   },
  {
    flowRate: 10.0,
    source: "Tank 5",
    destination: "Tank 1",
    id: "T4",
    start: "2025-09-05T00:00:00Z",
    end: "2025-09-06T00:00:00Z",
  },
  //   {
  //     flowRate: 20.0,
  //     source: "Tank 6",
  //     destination: "Tank 2",
  //     id: "T5",
  //     start: "2025-09-05T00:00:00Z",
  //     end: "2025-09-06T00:00:00Z",
  //   },
];

simulateService.simulate(transfers).then(renderGraphs);

setupTransferGrid(transfers, (event) => {
  const row = event.data;
  const id = row.id;
  const field = event.colDef.field;
  if (!id || !field) return;

  const newTransfers = transfers.map((t) => {
    if (t.id === id) {
      const value =
        field === "start" || field === "end"
          ? new Date(event.newValue as string).toISOString()
          : event.newValue;
      return { ...t, [field]: value };
    }
    return t;
  });

  event.api.updateGridOptions({ rowData: newTransfers });
  transfers = newTransfers;
  console.log("Simulating with transfers:", transfers);
  simulateService.simulate(transfers).then(renderGraphs);
});

window.addEventListener("offline", () => {
  simulateService = new SimulateService(simulateWasmProvider);
  updateStatus("Offline");
});

window.addEventListener("online", () => {
  simulateService = new SimulateService(simulateApiProvider);
  updateStatus("Online");
});

function createStatus() {
  const status = document.createElement("div");
  status.id = "status";

  status.style.position = "fixed";
  status.style.top = "10px";
  status.style.right = "10px";
  status.style.padding = "5px 10px";
  status.style.backgroundColor = "white";
  status.style.border = "1px solid black";
  status.style.borderRadius = "5px";
  status.style.zIndex = "1000";
  status.style.opacity = "0";
  status.style.transition = "opacity 0.5s";

  document.body.appendChild(status);
}

function updateStatus(message: string) {
  const status = document.getElementById("status");
  if (status) {
    status.style.opacity = "1";
    status.innerText = message;
  }
}

console.log("v4");
