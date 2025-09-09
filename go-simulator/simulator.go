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

	globalStart := intervals[0]

	for tank := range tanksSet {
		inventory_by_tank[tank] = []TimeValue{{Date: globalStart, Value: 100}}
	}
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

	fmt.Println("intervals", intervals)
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
			srcLast := &srcValues[len(srcValues)-1]
			srcLast.Value -= move

			dstValues := inventory_by_tank[active_transfer.Destination]
			dstLast := &dstValues[len(dstValues)-1]
			dstLast.Value += move
		}

	}

	return SimulationResult{FlowRateByTank: flow_rate_by_tank, InventoryByTank: inventory_by_tank}
}
