package main

import (
	"fmt"
	"sort"
	"syscall/js"
	"time"
)

type Transfer struct {
	FlowRate    float64
	Destination string
	Id          string
	Source      string
	Start       time.Time
	End         time.Time
}

type TimeValue struct {
	Date  time.Time
	Value float64
}

func simulate(transfers []Transfer, initialState map[string]float64) {
	flowRateByTank := make(map[string][]TimeValue)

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

			fmt.Println("target_tank", target_tank)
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

			dateTime_value := flowRateByTank[target_tank]
			dateTime_value = append(dateTime_value, TimeValue{Date: time, Value: flow_rate})
			flowRateByTank[target_tank] = dateTime_value

		}

	}

}

func foo(this js.Value, args []js.Value) interface{} {
	fmt.Println("this", this)
	if len(args) < 1 {
		return "error: expected a JSON string"
	}
	jsonStr := args[0].String()
	fmt.Println("Go received:", jsonStr)
	return "Got it in Go!"
}

func main() {
	transfers := []Transfer{
		{
			FlowRate:    10.0,
			Source:      "Tank 1",
			Destination: "Tank 4",
			Id:          "T1",
			Start:       time.Date(2025, time.September, 1, 0, 0, 0, 0, time.UTC),
			End:         time.Date(2025, time.September, 3, 0, 0, 0, 0, time.UTC),
		},
		{
			FlowRate:    10.0,
			Source:      "Tank 2",
			Destination: "Tank 4",
			Id:          "T2",
			Start:       time.Date(2025, time.September, 1, 0, 0, 0, 0, time.UTC),
			End:         time.Date(2025, time.September, 3, 0, 0, 0, 0, time.UTC),
		},
		{
			FlowRate:    10.0,
			Source:      "Tank 3",
			Destination: "Tank 4",
			Id:          "T3",
			Start:       time.Date(2025, time.September, 2, 0, 0, 0, 0, time.UTC),
			End:         time.Date(2025, time.September, 5, 0, 0, 0, 0, time.UTC),
		},
	}

	initialState := make(map[string]float64)
	initialState["Tank 1"] = 100.00
	initialState["Tank 2"] = 100.00
	initialState["Tank 3"] = 0.00
	simulate(transfers, initialState)

	js.Global().Set("foo", js.FuncOf(foo))

	select {}

}
