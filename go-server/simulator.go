package main

import (
	"fmt"
	"sort"
	"time"
)

func SimulateFlowRate(transfers []Transfer) SimulationResult {
	fmt.Println("flow rate simulation --->")
	flow_rate_by_tank := make(map[string][]TimeValue)
	inventory_by_tank := make(map[string][]TimeValue)

	var times []time.Time
	var intervals []time.Time
	intervalSet := make(map[time.Time]struct{})
	tanksSet := make(map[string]struct{})

	for _, t := range transfers {
		times = append(times, t.Start, t.End)
		tanksSet[t.Destination] = struct{}{}
		tanksSet[t.Source] = struct{}{}

		_, ok := intervalSet[t.Start]
		if !ok {
			intervalSet[t.Start] = struct{}{}
			intervals = append(intervals, t.Start)
		}

		_, ok = intervalSet[t.End]
		if !ok {
			intervalSet[t.End] = struct{}{}
			intervals = append(intervals, t.End)
		}

	}

	sort.Slice(times, func(a, b int) bool {
		return times[a].Before(times[b])
	})

	sort.Slice(intervals, func(a, b int) bool {
		return intervals[a].Before(intervals[b])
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

	for i := 0; i < len(intervals)-1; i++ {
		start := intervals[i]
		end := intervals[i+1]

		days := end.Sub(start).Hours() / 24

		var active_transfers []Transfer
		for _, transfer := range transfers {
			if (transfer.Start.Before(start) || transfer.Start.Equal(start)) && transfer.End.After(start) {
				active_transfers = append(active_transfers, transfer)
			}
		}

		for _, active_transfer := range active_transfers {
			value, ok := inventory_by_tank[active_transfer.Source]
			inventory_value := days * active_transfer.FlowRate

			if ok {

				last := value[len(value)-1]
				net_flow := last.Value - inventory_value
				inventory_by_tank[active_transfer.Source] = append(value, TimeValue{Date: end, Value: net_flow})
			} else {
				inventory_by_tank[active_transfer.Source] = append(inventory_by_tank[active_transfer.Source], TimeValue{Date: start, Value: 100}) // default value
			}

			value, ok = inventory_by_tank[active_transfer.Destination]

			if ok {

				last := value[len(value)-1]
				net_flow := last.Value + inventory_value
				inventory_by_tank[active_transfer.Destination] = append(value, TimeValue{Date: end, Value: net_flow})
			} else {
				inventory_by_tank[active_transfer.Destination] = append(inventory_by_tank[active_transfer.Destination], TimeValue{Date: start, Value: 100}) // default value
			}

		}

	}

	return SimulationResult{FlowRateByTank: flow_rate_by_tank, InventoryByTank: inventory_by_tank}
}
