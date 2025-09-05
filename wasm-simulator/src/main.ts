import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";
import { simulate } from "./simulate";
import { setupTransferGrid } from "./transfer-grid";
import type { Transfer } from "./types/transfer";

ModuleRegistry.registerModules([AllCommunityModule]);

const transfers: Transfer[] = [
  {
    flowRate: 10.0,
    source: "Tank 1",
    destination: "Tank 4",
    id: "T1",
    start: "2025-09-01T00:00:00Z",
    end: "2025-09-03T00:00:00Z",
  },
  {
    flowRate: 10.0,
    source: "Tank 2",
    destination: "Tank 4",
    id: "T2",
    start: "2025-09-01T00:00:00Z",
    end: "2025-09-03T00:00:00Z",
  },
  {
    flowRate: 10.0,
    source: "Tank 3",
    destination: "Tank 4",
    id: "T3",
    start: "2025-09-02T00:00:00Z",
    end: "2025-09-05T00:00:00Z",
  },
  {
    flowRate: 10.0,
    source: "Tank 5",
    destination: "Tank 1",
    id: "T4",
    start: "2025-09-05T00:00:00Z",
    end: "2025-09-06T00:00:00Z",
  },
  {
    flowRate: 20.0,
    source: "Tank 6",
    destination: "Tank 2",
    id: "T5",
    start: "2025-09-05T00:00:00Z",
    end: "2025-09-06T00:00:00Z",
  },
];

simulate(transfers);
setupTransferGrid(transfers);
