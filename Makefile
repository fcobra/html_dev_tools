-include .env
export

APP_NAME := app
SRC_DIR := .
PORT ?= 8080

.PHONY: all build run run-dev kill-server clean install fmt

all: build

build:
	@echo "Building $(APP_NAME)..."
	go build -o $(APP_NAME) $(SRC_DIR)/$(APP_NAME).go
	@echo "Build complete."

run: build
	@echo "Running $(APP_NAME) on port $(PORT)..."
	./$(APP_NAME) --port=$(PORT)

run-dev:
	@echo "Running $(APP_NAME) in development mode on port $(PORT)..."
	go run $(SRC_DIR)/$(APP_NAME).go -dev --port=$(PORT)

kill-server:
	@echo "Attempting to kill server on port $(PORT)..."
	@-lsof -t -i:$(PORT) | xargs kill -9 2>/dev/null || true
	@echo "Kill command sent."

clean:
	@echo "Cleaning up..."
	rm -f $(APP_NAME)
	@echo "Clean complete."

install:
	@echo "Installing Go modules..."
	go mod tidy
	go mod download
	go mod vendor
	@echo "Go modules installed."

fmt:
	@echo "Formatting Go code..."
	go fmt ./...
	@echo "Formatting complete."