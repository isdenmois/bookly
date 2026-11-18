DATABASE_URL ?= postgres://bookly:bookly@localhost:5433/bookly?sslmode=disable

.PHONY: build test vet up down

build:
	go build -o bin/syncer ./cmd/syncer

vet:
	go vet ./...

test:
	docker compose up -d db
	DATABASE_URL="$(DATABASE_URL)" go test -count=1 ./...

up:
	docker compose up --build -d

down:
	docker compose down
