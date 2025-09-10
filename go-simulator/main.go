package main

import (
	"encoding/json"
	"fmt"
	"syscall/js"
	"time"
)

type Transfer struct {
	FlowRate    float64   `json:"flowRate"`
	Destination string    `json:"destination"`
	Id          string    `json:"id"`
	Source      string    `json:"source"`
	Start       time.Time `json:"start"`
	End         time.Time `json:"end"`
}

type TimeValue struct {
	Date  time.Time `json:"date"`
	Value float64   `json:"value"`
}

type SimulationRequest struct {
	Transfers  []Transfer         `jason:"transfers"`
	TanksState map[string]float64 `json:"tanksState"`
}

type SimulationResult struct {
	FlowRateByTank  map[string][]TimeValue `json:"flowRates"`
	InventoryByTank map[string][]TimeValue `json:"inventories"`
}

func simulate(this js.Value, args []js.Value) interface{} {
	if len(args) < 1 {
		return "error: expected a JSON string"
	}

	var simulation_request SimulationRequest
	err := json.Unmarshal([]byte(args[0].String()), &simulation_request)
	if err != nil {
		fmt.Println("Error parsing transfers")
		return ""
	}

	simulation_result := simulate_transfers(simulation_request.Transfers, simulation_request.TanksState)
	fmt.Println(simulation_result)
	flow_rate_by_tank_byte, err := json.Marshal(simulation_result)
	if err != nil {
		fmt.Println("Error converting transfers to json")
		return ""
	}

	flow_rate_by_tank_json := string(flow_rate_by_tank_byte)
	return flow_rate_by_tank_json
}

func main() {
	js.Global().Set("simulate_go", js.FuncOf(simulate))
	select {}
}
