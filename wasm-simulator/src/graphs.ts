import { Chart } from "highcharts";
import type { DateValuePoint } from "./types/date-value-point";
import type { SimulationResult } from "./types/simulation-result";

const flowRateGraphHostByTank = new Map<string, HTMLElement>();
const flowRateChartByTank = new Map<string, Chart>();

const inventoryGraphHostByTank = new Map<string, HTMLElement>();
const inventoryChartByTank = new Map<string, Chart>();

function renderFlowRateGraph(
  data: DateValuePoint[],
  tank: string,
  host: HTMLElement
) {
  return new Chart(host, {
    chart: {
      type: "line",
    },
    title: {
      text: tank,
    },
    credits: {
      enabled: false,
    },
    xAxis: {
      type: "datetime",
    },
    yAxis: {
      title: {
        text: "flow rate",
      },
    },
    plotOptions: {
      series: {
        step: "left",
        marker: {
          enabled: false,
        },
      },
    },
    series: [
      {
        type: "line",
        data: data.map((point) => [
          new Date(point.date).getTime(),
          point.value,
        ]),
        name: "Value",
      },
    ],
    time: {
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  });
}

function renderInventory(
  data: DateValuePoint[],
  tank: string,
  host: HTMLElement
) {
  return new Chart(host, {
    chart: {
      type: "line",
    },
    title: {
      text: tank,
    },
    credits: {
      enabled: false,
    },
    xAxis: {
      type: "datetime",
    },
    yAxis: {
      title: {
        text: "inventory",
      },
    },
    plotOptions: {
      line: {
        marker: {
          enabled: false,
        },
      },
    },
    series: [
      {
        type: "line",
        data: data.map((point) => [
          new Date(point.date).getTime(),
          point.value,
        ]),
        name: "Value",
      },
    ],
    time: {
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  });
}

export function renderGraphs(data: SimulationResult) {
  const graphsHost = getGraphsHost();

  Object.entries(data.flowRates).forEach(([key, value]) => {
    const graphContainer = getGraphHost(key, flowRateGraphHostByTank);
    graphsHost.appendChild(graphContainer);

    if (flowRateChartByTank.has(key)) {
      const existingChart = flowRateChartByTank.get(key);
      existingChart?.update({
        series: [
          {
            data: value.map((point) => [
              new Date(point.date).getTime(),
              point.value,
            ]),
          },
        ],
      } as any);
      return;
    }

    const chart = renderFlowRateGraph(value, key, graphContainer);
    flowRateChartByTank.set(key, chart);
  });

  Object.entries(data.inventories).forEach(([key, value]) => {
    const graphContainer = getGraphHost(key, inventoryGraphHostByTank);
    graphsHost.appendChild(graphContainer);

    if (inventoryChartByTank.has(key)) {
      const existingChart = inventoryChartByTank.get(key);
      existingChart?.update({
        series: [
          {
            data: value.map((point) => [
              new Date(point.date).getTime(),
              point.value,
            ]),
          },
        ],
      } as any);
      return;
    }

    const chart = renderInventory(value, key, graphContainer);
    inventoryChartByTank.set(key, chart);
  });
}

function getGraphsHost() {
  if (document.getElementById("graphs")) {
    return document.getElementById("graphs") as HTMLElement;
  }
  const graphsHost = document.createElement("div");
  graphsHost.id = "graphs";

  graphsHost.style.display = "grid";
  graphsHost.style.gridTemplateColumns = "1fr 1fr";
  graphsHost.style.gap = "20px";
  document.body.appendChild(graphsHost);
  return graphsHost;
}

function getGraphHost(tank: string, map: Map<string, HTMLElement>) {
  if (map.has(tank)) {
    return map.get(tank) as HTMLElement;
  }

  const graphHost = document.createElement("div");
  graphHost.id = `graph-${tank}`;
  graphHost.style.width = "100%";
  graphHost.style.height = "400px";

  map.set(tank, graphHost);
  return graphHost;
}
