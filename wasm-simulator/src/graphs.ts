import { Chart, type Options } from "highcharts";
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
  const options = makeGraphOptions(data, tank, "Flow Rate");
  options.plotOptions!.series = {
    step: "left",
  };

  return new Chart(host, options);
}

function renderInventoryGraph(
  data: DateValuePoint[],
  tank: string,
  host: HTMLElement
) {
  return new Chart(host, makeGraphOptions(data, tank, "Inventory"));
}

function makeGraphOptions(
  data: DateValuePoint[],
  title: string,
  yAxisTitle: string
): Options {
  return {
    chart: {
      type: "line",
    },
    title: {
      text: title,
    },
    credits: {
      enabled: false,
    },
    xAxis: {
      type: "datetime",
    },
    yAxis: {
      title: {
        text: yAxisTitle,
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
  };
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

    const chart = renderInventoryGraph(value, key, graphContainer);
    inventoryChartByTank.set(key, chart);
  });
}

function getGraphsHost() {
  return document.getElementById("graphs") as HTMLElement;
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
