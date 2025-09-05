import { createGrid, type GridOptions } from "ag-grid-community";
import type { Transfer } from "./types/transfer";

function createGridDiv() {
  const transferGrid = document.createElement("div");
  transferGrid.id = "transferGrid";
  transferGrid.style.height = "400px";
  transferGrid.style.width = "100%";

  document.body.appendChild(transferGrid);
  return transferGrid;
}

export function setupTransferGrid(
  transfers: Transfer[] = [],
  onChange: GridOptions<Transfer>["onCellEditRequest"]
) {
  const gridHost = document.getElementById("transferGrid") || createGridDiv();

  const gridOptions: GridOptions<Transfer> = {
    readOnlyEdit: true,
    onCellEditRequest: onChange,
    columnDefs: [
      { field: "id", headerName: "ID" },
      {
        field: "start",
        headerName: "Start",
        sortable: true,
        filter: true,
        editable: true,
        cellEditor: "agDateStringCellEditor",

        valueFormatter: (params) => {
          return isoToDateTimeLocal(params.value);
        },
      },
      {
        field: "end",
        headerName: "End",
        editable: true,
        cellEditor: "agDateStringCellEditor",
        valueFormatter: (params) => {
          return isoToDateTimeLocal(params.value);
        },
      },
      { field: "source", headerName: "Source", editable: true },
      {
        field: "destination",
        headerName: "Destination",
        editable: true,
      },
      {
        field: "flowRate",
        headerName: "Flow Rate",
        editable: true,
      },
    ],
    rowData: transfers,
    defaultColDef: {
      flex: 1,
      minWidth: 100,
      resizable: true,
    },
    animateRows: true,

    onGridReady: () => {
      gridHost.style.opacity = "1";
    },
  };
  createGrid(gridHost, gridOptions);
}

function isoToDateTimeLocal(isoString: string) {
  const date = new Date(isoString);

  return formatDateToLocal(date);
}
export function formatDateToLocal(
  date: Date,
  locale: string = navigator.language,
  timeZone: string = Intl.DateTimeFormat().resolvedOptions().timeZone
): string {
  if (!date) return "";

  return new Intl.DateTimeFormat(locale, {
    timeZone,
    year: "2-digit",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatDateToISOWithoutTimeZoneInfo(date: Date): string {
  if (!date) return "";
  var year = date.getFullYear();
  var month = String(date.getMonth() + 1).padStart(2, "0");
  var day = String(date.getDate()).padStart(2, "0");
  var hours = String(date.getHours()).padStart(2, "0");
  var minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
