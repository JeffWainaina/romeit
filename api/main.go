package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

type app struct {
	db            *pgxpool.Pool
	uploadDir     string
	adminUser     string
	adminPassword string
	sessionSecret string
	frontend      string
}

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func main() {
	ctx := context.Background()

	dbURL := env("DATABASE_URL", "postgres://romeit:romeit@localhost:5432/romeit?sslmode=disable")

	var pool *pgxpool.Pool
	var err error
	for i := 0; i < 15; i++ { // wait for db in compose
		pool, err = pgxpool.New(ctx, dbURL)
		if err == nil {
			err = pool.Ping(ctx)
		}
		if err == nil {
			break
		}
		log.Printf("waiting for database... (%v)", err)
		time.Sleep(2 * time.Second)
	}
	if err != nil {
		log.Fatalf("could not connect to database: %v", err)
	}
	defer pool.Close()

	a := &app{
		db:            pool,
		uploadDir:     env("UPLOAD_DIR", "./uploads"),
		adminUser:     env("ADMIN_USER", "admin"),
		adminPassword: env("ADMIN_PASSWORD", "changeme"),
		sessionSecret: env("SESSION_SECRET", "dev-secret-change-me"),
		frontend:      env("FRONTEND_ORIGIN", "http://localhost:3000"),
	}

	if err := os.MkdirAll(a.uploadDir, 0o755); err != nil {
		log.Fatalf("upload dir: %v", err)
	}
	if err := migrate(ctx, a); err != nil {
		log.Fatalf("migrate: %v", err)
	}
	if env("SEED", "1") == "1" {
		if err := seedIfEmpty(ctx, a); err != nil {
			log.Fatalf("seed: %v", err)
		}
	}

	mux := http.NewServeMux()

	// public
	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) { writeJSON(w, 200, map[string]string{"status": "ok"}) })
	mux.HandleFunc("GET /api/products", a.handleListProducts)
	mux.HandleFunc("GET /api/products/{slug}", a.handleGetProduct)
	mux.Handle("GET /images/", http.StripPrefix("/images/", http.FileServer(http.Dir(a.uploadDir))))

	// admin auth
	mux.HandleFunc("POST /api/admin/login", a.handleLogin)
	mux.HandleFunc("POST /api/admin/logout", a.handleLogout)
	mux.Handle("GET /api/admin/me", a.requireAdmin(a.handleMe))

	// admin resources
	mux.Handle("GET /api/admin/summary", a.requireAdmin(a.handleSummary))
	mux.Handle("GET /api/admin/models", a.requireAdmin(a.handleAdminListModels))
	mux.Handle("POST /api/admin/models", a.requireAdmin(a.handleCreateModel))
	mux.Handle("POST /api/admin/variants", a.requireAdmin(a.handleCreateVariant))
	mux.Handle("PATCH /api/admin/variants/{id}", a.requireAdmin(a.handleUpdateVariant))
	mux.Handle("DELETE /api/admin/variants/{id}", a.requireAdmin(a.handleDeleteVariant))
	mux.Handle("POST /api/admin/variants/{id}/images", a.requireAdmin(a.handleAddVariantImages))
	mux.Handle("DELETE /api/admin/variants/{id}/images/{imageID}", a.requireAdmin(a.handleDeleteVariantImage))
	mux.Handle("GET /api/admin/units", a.requireAdmin(a.handleListUnits))
	mux.Handle("POST /api/admin/units", a.requireAdmin(a.handleCreateUnits))
	mux.Handle("PATCH /api/admin/units/{id}", a.requireAdmin(a.handleUpdateUnit))

	addr := ":" + env("PORT", "8080")
	log.Printf("RomeIT API listening on %s (frontend origin: %s)", addr, a.frontend)
	log.Fatal(http.ListenAndServe(addr, a.cors(mux)))
}

func (a *app) cors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", a.frontend)
		w.Header().Set("Access-Control-Allow-Credentials", "true")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}
