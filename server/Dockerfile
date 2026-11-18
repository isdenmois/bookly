FROM golang:1.25-alpine AS build

WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/syncer ./cmd/syncer

FROM alpine:3.22

COPY --from=build /out/syncer /usr/local/bin/syncer

EXPOSE 8080
USER nobody
ENTRYPOINT ["syncer"]
