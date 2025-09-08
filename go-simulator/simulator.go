package main

import (
	"fmt"
	"sort"
	"time"
)

func SimulateFlowRate(transfers []Transfer) map[string][]TimeValue {
	fmt.Println("flow rate simulation --->")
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
