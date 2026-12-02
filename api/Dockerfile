FROM golang:1.23-alpine AS build
WORKDIR /src
COPY . .
# go.sum is generated here on first build (no Go toolchain needed on the host)
RUN go mod tidy && CGO_ENABLED=0 go build -o /romeit-api .

FROM alpine:3.20
RUN adduser -D romeit && mkdir -p /app/uploads && chown -R romeit:romeit /app
WORKDIR /app
COPY --from=build /romeit-api .
USER romeit
EXPOSE 8080
CMD ["./romeit-api"]
