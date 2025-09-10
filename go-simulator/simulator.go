package main

import (
	"fmt"
	"sort"
	"time"
)

func simulate_transfers(transfers []Transfer, tanks_state map[string]float64) SimulationResult {
	fmt.Println("Simulation started")

	flow_rate_by_tank := make(map[string][]TimeValue)
	inventory_by_tank := make(map[string][]TimeValue)

	var times []time.Time
	intervalSet := make(map[time.Time]struct{})
	tanksSet := make(map[string]struct{})

	for _, t := range transfers {
		tanksSet[t.Destination] = struct{}{}
		tanksSet[t.Source] = struct{}{}

		_, ok := intervalSet[t.Start]
		if !ok {
			times = append(times, t.Start)
			intervalSet[t.Start] = struct{}{}
		}

		_, ok = intervalSet[t.End]
		if !ok {

			times = append(times, t.End)
			intervalSet[t.End] = struct{}{}
		}

	}

	sort.Slice(times, func(a, b int) bool {
		return times[a].Before(times[b])
	})

	var intervals []time.Time
	for time := range intervalSet {
		intervals = append(intervals, time)
	}

	sort.Slice(intervals, func(a, b int) bool {
		return intervals[a].Before(intervals[b])
	})

	globalStart := intervals[0]

	for tank := range tanksSet {
		inventory_by_tank[tank] = []TimeValue{{Date: globalStart, Value: tanks_state[tank]}}
	}
	simulate_flow_rate(flow_rate_by_tank, times, tanksSet, transfers)
	simulate_inventory(intervals, inventory_by_tank, transfers)

	return SimulationResult{FlowRateByTank: flow_rate_by_tank, InventoryByTank: inventory_by_tank}
}

func simulate_flow_rate(flow_rate_by_tank map[string][]TimeValue, times []time.Time, tanksSet map[string]struct{}, transfers []Transfer) {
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
}

func simulate_inventory(intervals []time.Time, inventory_by_tank map[string][]TimeValue, transfers []Transfer) {
	for i := 0; i < len(intervals)-1; i++ {
		start := intervals[i]
		end := intervals[i+1]

		days := end.Sub(start).Hours() / 24

		for tank, values := range inventory_by_tank {
			last := values[len(values)-1]
			inventory_by_tank[tank] = append(values, TimeValue{Date: end, Value: last.Value})
		}

		var active_transfers []Transfer
		for _, transfer := range transfers {
			if (transfer.Start.Before(start) || transfer.Start.Equal(start)) && transfer.End.After(start) {
				active_transfers = append(active_transfers, transfer)
			}
		}

		for _, active_transfer := range active_transfers {
			move := active_transfer.FlowRate * days

			srcValues := inventory_by_tank[active_transfer.Source]
			srcValues[len(srcValues)-1].Value -= move
			inventory_by_tank[active_transfer.Source] = srcValues

			dstValues := inventory_by_tank[active_transfer.Destination]
			dstValues[len(dstValues)-1].Value += move
			inventory_by_tank[active_transfer.Destination] = dstValues
		}
	}
}
