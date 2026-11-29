FROM golang:1.27-alpine AS build

WORKDIR /src

COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    go mod download

COPY . .

RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 go build \
        -trimpath \
        -buildvcs=false \
        -ldflags '-s -w' \
        -o /out/syncer ./cmd/syncer

FROM alpine:3.24

COPY --from=build /out/syncer /usr/local/bin/syncer

EXPOSE 8080
USER nobody
ENTRYPOINT ["syncer"]
