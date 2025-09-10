package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"
)

type Message struct {
	Name string `json:"name"`
}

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

type SimulationResult struct {
	FlowRateByTank  map[string][]TimeValue `json:"flowRates"`
	InventoryByTank map[string][]TimeValue `json:"inventories"`
}

type SimulationRequest struct {
	Transfers  []Transfer         `jason:"transfers"`
	TanksState map[string]float64 `json:"tanksState"`
}

func simulate_handler(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	switch r.Method {
	case http.MethodPost:

		body, err := io.ReadAll(r.Body)
		if err != nil {
			http.Error(w, "Unable to read request body", http.StatusBadRequest)
			return
		}
		defer r.Body.Close()

		var simulation_request SimulationRequest

		err = json.Unmarshal(body, &simulation_request)
		if err != nil {
			http.Error(w, "Invalid JSON", http.StatusBadRequest)
			return
		}

		result := simulate(simulation_request.Transfers, simulation_request.TanksState)

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		if err := json.NewEncoder(w).Encode(result); err != nil {
			http.Error(w, fmt.Sprintf("Failed to encode JSON: %v", err), http.StatusInternalServerError)
		}

	case http.MethodGet:
		w.Write([]byte("Send a POST request with JSON {\"name\": \"YourName\"}"))

	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

func main() {
	http.HandleFunc("/api/simulate", simulate_handler)

	fs := http.FileServer(http.Dir("./dist"))
	http.Handle("/", fs)

	fmt.Println("Server listening --> on http://localhost:8080")
	if err := http.ListenAndServe(":8080", nil); err != nil {
		fmt.Println("Error starting server:", err)
	}
}
