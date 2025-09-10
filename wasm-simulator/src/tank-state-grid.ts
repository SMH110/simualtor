import { createGrid, type GridOptions } from "ag-grid-community";

type TankState = {
  id: string;
  tank: string;
  state: number;
};
export function setupTankStateGrid(
  tanksState: TankState[] = [],
  onChange: GridOptions<TankState>["onCellEditRequest"]
) {
  const gridHost = document.getElementById("tanksState")!;

  const gridOptions: GridOptions<TankState> = {
    readOnlyEdit: true,
    onCellEditRequest: onChange,
    columnDefs: [
      //   { field: "id", headerName: "ID" },
      {
        field: "tank",
        headerName: "Tank",
        sortable: true,
        filter: true,
        editable: true,
      },
      {
        field: "state",
        headerName: "State",
        editable: true,
      },
    ],
    rowData: tanksState,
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
