package main

import (
	"encoding/json"
	"fmt"
	"sort"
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

func simulate_flow_rate(transfers []Transfer) map[string][]TimeValue {
	fmt.Println("starting flow rate ------------> simulation -------------------------------->")
	flow_rate_by_tank := make(map[string][]TimeValue)
	var times []time.Time
	tanksSet := make(map[string]struct{})

	for _, t := range transfers {
		times = append(times, t.Start, t.End)
		tanksSet[t.Destination] = struct{}{}
		tanksSet[t.Source] = struct{}{}
	}

	sort.Slice(times, func(a, b int) bool {
		return times[a].Before(times[b])
	})

	for _, time := range times {
		for target_tank := range tanksSet {
			flow_rate := 0.0

			var active_transfers []Transfer

			for _, transfer := range transfers {
				if (transfer.Start.Before(time) || transfer.Start.Equal(time)) && time.Before(transfer.End) {
					active_transfers = append(active_transfers, transfer)

				}
			}

			var active_transfers_for_target []Transfer

			for _, transfer := range active_transfers {
				if transfer.Destination == target_tank {
					active_transfers_for_target = append(active_transfers_for_target, transfer)
				}
			}

			for _, transfer := range active_transfers_for_target {
				flow_rate += transfer.FlowRate
			}

			dateTime_value := flow_rate_by_tank[target_tank]
			dateTime_value = append(dateTime_value, TimeValue{Date: time, Value: flow_rate})
			flow_rate_by_tank[target_tank] = dateTime_value

		}

	}

	return flow_rate_by_tank
}

func simulate(this js.Value, args []js.Value) interface{} {
	if len(args) < 1 {
		return "error: expected a JSON string"
	}

	var transfers []Transfer
	err := json.Unmarshal([]byte(args[0].String()), &transfers)
	if err != nil {
		fmt.Println("Error parsing transfers")
		return ""
	}

	flow_rate_by_tank := simulate_flow_rate(transfers)
	flow_rate_by_tank_byte, err := json.Marshal(flow_rate_by_tank)
	if err != nil {
		fmt.Println("Error converting transfers to json")
		return ""
	}

	flow_rate_by_tank_json := string(flow_rate_by_tank_byte)
	return flow_rate_by_tank_json

}

func main() {

	// initialState := make(map[string]float64)
	// initialState["Tank 1"] = 100.00
	// initialState["Tank 2"] = 100.00
	// initialState["Tank 3"] = 0.00

	js.Global().Set("simulate_go", js.FuncOf(simulate))

	select {}

}
