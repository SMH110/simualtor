import { Chart } from "highcharts";
import type { DateValuePoint } from "./types/date-value-point";
import type { SimulationResult } from "./types/simulation-result";

const graphHostByTank = new Map<string, HTMLElement>();
const chartByTank = new Map<string, Chart>();

function renderGraph(data: DateValuePoint[], tank: string, host: HTMLElement) {
  console.log(data);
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
    const graphContainer = getGraphHost(key);
    graphsHost.appendChild(graphContainer);

    if (chartByTank.has(key)) {
      const existingChart = chartByTank.get(key);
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

    const chart = renderGraph(value, key, graphContainer);
    chartByTank.set(key, chart);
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

function getGraphHost(tank: string) {
  if (graphHostByTank.has(tank)) {
    return graphHostByTank.get(tank) as HTMLElement;
  }

  const graphHost = document.createElement("div");
  graphHost.id = `graph-${tank}`;
  graphHost.style.width = "100%";
  graphHost.style.height = "400px";

  graphHostByTank.set(tank, graphHost);
  return graphHost;
}
