package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

func (a *app) handleSummary(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	var s struct {
		Models    int `json:"models"`
		Variants  int `json:"variants"`
		InStock   int `json:"in_stock"`
		Sold      int `json:"sold"`
		SoldMonth int `json:"sold_this_month"`
	}
	row := a.db.QueryRow(ctx, `
SELECT (SELECT count(*) FROM models),
       (SELECT count(*) FROM variants),
       (SELECT count(*) FROM units WHERE status = 'in_stock'),
       (SELECT count(*) FROM units WHERE status = 'sold'),
       (SELECT count(*) FROM units WHERE status = 'sold' AND sold_at >= date_trunc('month', now()))`)
	if err := row.Scan(&s.Models, &s.Variants, &s.InStock, &s.Sold, &s.SoldMonth); err != nil {
		writeErr(w, 500, err.Error())
		return
	}
	writeJSON(w, 200, s)
}

func (a *app) handleAdminListModels(w http.ResponseWriter, r *http.Request) {
	products, err := a.fetchProducts(r.Context(), "")
	if err != nil {
		writeErr(w, 500, err.Error())
		return
	}
	writeJSON(w, 200, products)
}

func (a *app) handleCreateModel(w http.ResponseWriter, r *http.Request) {
	var m struct {
		Slug, Name, Line, Brand, Chip, RAM, Storage, Screen, Battery, Blurb string
		Year, Portability, BatteryScore                                     int
		Price, OldPrice                                                     int64
		Badge                                                               string
		Highlights                                                          []string
		Scores                                                              map[string]int
		Gradient                                                            []string
	}
	if err := json.NewDecoder(r.Body).Decode(&m); err != nil {
		badReq(w, "invalid JSON: %v", err)
		return
	}
	if m.Slug == "" || m.Name == "" || m.Price <= 0 {
		badReq(w, "slug, name and a positive price are required")
		return
	}
	if m.Highlights == nil {
		m.Highlights = []string{}
	}
	if m.Scores == nil {
		m.Scores = map[string]int{"everyday": 5, "creative": 5, "dev": 5, "gaming": 5}
	}
	if m.Gradient == nil {
		m.Gradient = []string{"#d4d4d4", "#7a7a7a"}
	}
	hl, _ := json.Marshal(m.Highlights)
	sc, _ := json.Marshal(m.Scores)
	gr, _ := json.Marshal(m.Gradient)
	var oldPrice *int64
	if m.OldPrice > 0 {
		oldPrice = &m.OldPrice
	}
	var badge *string
	if m.Badge != "" {
		badge = &m.Badge
	}
	var id int64
	err := a.db.QueryRow(r.Context(), `
INSERT INTO models (slug,name,line,brand,year,chip,ram,storage,screen,battery,blurb,
                    highlights,scores,portability,battery_score,gradient,price,old_price,badge)
VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
RETURNING id`,
		m.Slug, m.Name, m.Line, m.Brand, m.Year, m.Chip, m.RAM, m.Storage, m.Screen,
		m.Battery, m.Blurb, hl, sc, m.Portability, m.BatteryScore, gr, m.Price, oldPrice, badge).Scan(&id)
	if err != nil {
		if strings.Contains(err.Error(), "duplicate") {
			badReq(w, "a model with slug %q already exists", m.Slug)
			return
		}
		writeErr(w, 500, err.Error())
		return
	}
	writeJSON(w, 201, map[string]any{"id": id})
}

// handleCreateVariant accepts multipart/form-data:
//
//	model_id, color, color_hex, images (one or more files)
//
// The uploaded images become the permanent archive for this variant —
// future stock intake never needs an image again.
func (a *app) handleCreateVariant(w http.ResponseWriter, r *http.Request) {
	if err := r.ParseMultipartForm(64 << 20); err != nil {
		badReq(w, "expected multipart form: %v", err)
		return
	}
	modelID, err := strconv.ParseInt(r.FormValue("model_id"), 10, 64)
	if err != nil {
		badReq(w, "model_id is required")
		return
	}
	color := strings.TrimSpace(r.FormValue("color"))
	if color == "" {
		badReq(w, "color is required")
		return
	}
	colorHex := r.FormValue("color_hex")
	if colorHex == "" {
		colorHex = "#888888"
	}

	ctx := r.Context()
	var variantID int64
	err = a.db.QueryRow(ctx,
		`INSERT INTO variants (model_id, color, color_hex) VALUES ($1,$2,$3) RETURNING id`,
		modelID, color, colorHex).Scan(&variantID)
	if err != nil {
		if strings.Contains(err.Error(), "duplicate") {
			badReq(w, "variant %q already exists for this model", color)
			return
		}
		if strings.Contains(err.Error(), "foreign key") {
			badReq(w, "model %d does not exist", modelID)
			return
		}
		writeErr(w, 500, err.Error())
		return
	}

	files := r.MultipartForm.File["images"]
	dir := filepath.Join("variants", strconv.FormatInt(variantID, 10))
	if err := os.MkdirAll(filepath.Join(a.uploadDir, dir), 0o755); err != nil {
		writeErr(w, 500, err.Error())
		return
	}
	saved := []string{}
	for i, fh := range files {
		ext := strings.ToLower(filepath.Ext(fh.Filename))
		if ext != ".png" && ext != ".jpg" && ext != ".jpeg" && ext != ".webp" {
			badReq(w, "unsupported image type %q (png, jpg, webp only)", ext)
			return
		}
		rel := filepath.Join(dir, fmt.Sprintf("%d%s", i+1, ext))
		src, err := fh.Open()
		if err != nil {
			writeErr(w, 500, err.Error())
			return
		}
		dst, err := os.Create(filepath.Join(a.uploadDir, rel))
		if err != nil {
			src.Close()
			writeErr(w, 500, err.Error())
			return
		}
		_, err = io.Copy(dst, src)
		src.Close()
		dst.Close()
		if err != nil {
			writeErr(w, 500, err.Error())
			return
		}
		if _, err := a.db.Exec(ctx,
			`INSERT INTO variant_images (variant_id, path, sort_order) VALUES ($1,$2,$3)`,
			variantID, filepath.ToSlash(rel), i); err != nil {
			writeErr(w, 500, err.Error())
			return
		}
		saved = append(saved, "/images/"+filepath.ToSlash(rel))
	}
	writeJSON(w, 201, map[string]any{"id": variantID, "images": saved})
}

// handleUpdateVariant renames a variant / changes its swatch.
func (a *app) handleUpdateVariant(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		badReq(w, "invalid variant id")
		return
	}
	var body struct {
		Color    string `json:"color"`
		ColorHex string `json:"color_hex"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		badReq(w, "invalid JSON: %v", err)
		return
	}
	if strings.TrimSpace(body.Color) == "" {
		badReq(w, "color is required")
		return
	}
	if body.ColorHex == "" {
		body.ColorHex = "#888888"
	}
	tag, err := a.db.Exec(r.Context(),
		`UPDATE variants SET color = $1, color_hex = $2 WHERE id = $3`,
		strings.TrimSpace(body.Color), body.ColorHex, id)
	if err != nil {
		if strings.Contains(err.Error(), "duplicate") {
			badReq(w, "this model already has a variant named %q", body.Color)
			return
		}
		writeErr(w, 500, err.Error())
		return
	}
	if tag.RowsAffected() == 0 {
		writeErr(w, 404, "variant not found")
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

// handleDeleteVariant removes a variant, its images and files. If units still
// reference it, requires ?force=1 (units are then deleted too).
func (a *app) handleDeleteVariant(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		badReq(w, "invalid variant id")
		return
	}
	ctx := r.Context()
	var unitCount int
	if err := a.db.QueryRow(ctx,
		`SELECT count(*) FROM units WHERE variant_id = $1`, id).Scan(&unitCount); err != nil {
		writeErr(w, 500, err.Error())
		return
	}
	if unitCount > 0 && r.URL.Query().Get("force") != "1" {
		writeErr(w, 409, fmt.Sprintf(
			"%d unit(s) (including sold history) reference this variant; pass force=1 to delete them too", unitCount))
		return
	}
	tag, err := a.db.Exec(ctx, `DELETE FROM variants WHERE id = $1`, id)
	if err != nil {
		writeErr(w, 500, err.Error())
		return
	}
	if tag.RowsAffected() == 0 {
		writeErr(w, 404, "variant not found")
		return
	}
	_ = os.RemoveAll(filepath.Join(a.uploadDir, "variants", strconv.FormatInt(id, 10)))
	writeJSON(w, 200, map[string]any{"ok": true, "deleted_units": unitCount})
}

// handleAddVariantImages appends photos to a variant's archive.
// With replace=1 the existing photos are removed first.
func (a *app) handleAddVariantImages(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		badReq(w, "invalid variant id")
		return
	}
	ctx := r.Context()
	var exists bool
	if err := a.db.QueryRow(ctx,
		`SELECT EXISTS (SELECT 1 FROM variants WHERE id = $1)`, id).Scan(&exists); err != nil {
		writeErr(w, 500, err.Error())
		return
	}
	if !exists {
		writeErr(w, 404, "variant not found")
		return
	}
	if err := r.ParseMultipartForm(64 << 20); err != nil {
		badReq(w, "expected multipart form: %v", err)
		return
	}
	files := r.MultipartForm.File["images"]
	if len(files) == 0 {
		badReq(w, "no images provided")
		return
	}

	if r.FormValue("replace") == "1" {
		rows, err := a.db.Query(ctx, `SELECT path FROM variant_images WHERE variant_id = $1`, id)
		if err != nil {
			writeErr(w, 500, err.Error())
			return
		}
		var old []string
		for rows.Next() {
			var p string
			if err := rows.Scan(&p); err == nil {
				old = append(old, p)
			}
		}
		rows.Close()
		if _, err := a.db.Exec(ctx, `DELETE FROM variant_images WHERE variant_id = $1`, id); err != nil {
			writeErr(w, 500, err.Error())
			return
		}
		for _, p := range old {
			_ = os.Remove(filepath.Join(a.uploadDir, filepath.FromSlash(p)))
		}
	}

	var sortBase int
	_ = a.db.QueryRow(ctx,
		`SELECT COALESCE(MAX(sort_order), -1) + 1 FROM variant_images WHERE variant_id = $1`, id).Scan(&sortBase)

	dir := filepath.Join("variants", strconv.FormatInt(id, 10))
	if err := os.MkdirAll(filepath.Join(a.uploadDir, dir), 0o755); err != nil {
		writeErr(w, 500, err.Error())
		return
	}
	saved := []string{}
	for i, fh := range files {
		ext := strings.ToLower(filepath.Ext(fh.Filename))
		if ext != ".png" && ext != ".jpg" && ext != ".jpeg" && ext != ".webp" {
			badReq(w, "unsupported image type %q (png, jpg, webp only)", ext)
			return
		}
		// unique names so replaced files never collide with browser caches
		rel := filepath.Join(dir, fmt.Sprintf("%d-%d%s", time.Now().UnixMilli(), i+1, ext))
		src, err := fh.Open()
		if err != nil {
			writeErr(w, 500, err.Error())
			return
		}
		dst, err := os.Create(filepath.Join(a.uploadDir, rel))
		if err != nil {
			src.Close()
			writeErr(w, 500, err.Error())
			return
		}
		_, err = io.Copy(dst, src)
		src.Close()
		dst.Close()
		if err != nil {
			writeErr(w, 500, err.Error())
			return
		}
		if _, err := a.db.Exec(ctx,
			`INSERT INTO variant_images (variant_id, path, sort_order) VALUES ($1,$2,$3)`,
			id, filepath.ToSlash(rel), sortBase+i); err != nil {
			writeErr(w, 500, err.Error())
			return
		}
		saved = append(saved, "/images/"+filepath.ToSlash(rel))
	}
	writeJSON(w, 201, map[string]any{"ok": true, "images": saved})
}

// handleDeleteVariantImage removes a single photo from the archive.
func (a *app) handleDeleteVariantImage(w http.ResponseWriter, r *http.Request) {
	imageID, err := strconv.ParseInt(r.PathValue("imageID"), 10, 64)
	if err != nil {
		badReq(w, "invalid image id")
		return
	}
	var path string
	err = a.db.QueryRow(r.Context(),
		`DELETE FROM variant_images WHERE id = $1 RETURNING path`, imageID).Scan(&path)
	if err != nil {
		writeErr(w, 404, "image not found")
		return
	}
	_ = os.Remove(filepath.Join(a.uploadDir, filepath.FromSlash(path)))
	writeJSON(w, 200, map[string]any{"ok": true})
}

type UnitOut struct {
	ID            int64      `json:"id"`
	VariantID     int64      `json:"variant_id"`
	Serial        string     `json:"serial"`
	BatteryHealth *int       `json:"battery_health"`
	Grade         string     `json:"grade"`
	Status        string     `json:"status"`
	Notes         string     `json:"notes"`
	ReceivedAt    time.Time  `json:"received_at"`
	SoldAt        *time.Time `json:"sold_at"`
	ModelName     string     `json:"model_name"`
	Color         string     `json:"color"`
}

func (a *app) handleListUnits(w http.ResponseWriter, r *http.Request) {
	q := `
SELECT u.id, u.variant_id, u.serial, u.battery_health, u.grade, u.status, u.notes,
       u.received_at, u.sold_at, m.name, v.color
FROM units u
JOIN variants v ON v.id = u.variant_id
JOIN models m ON m.id = v.model_id`
	args := []any{}
	conds := []string{}
	if s := r.URL.Query().Get("status"); s != "" {
		args = append(args, s)
		conds = append(conds, fmt.Sprintf("u.status = $%d", len(args)))
	}
	if v := r.URL.Query().Get("variant_id"); v != "" {
		args = append(args, v)
		conds = append(conds, fmt.Sprintf("u.variant_id = $%d", len(args)))
	}
	if len(conds) > 0 {
		q += " WHERE " + strings.Join(conds, " AND ")
	}
	q += " ORDER BY u.received_at DESC LIMIT 500"

	rows, err := a.db.Query(r.Context(), q, args...)
	if err != nil {
		writeErr(w, 500, err.Error())
		return
	}
	defer rows.Close()
	units := []UnitOut{}
	for rows.Next() {
		var u UnitOut
		if err := rows.Scan(&u.ID, &u.VariantID, &u.Serial, &u.BatteryHealth, &u.Grade,
			&u.Status, &u.Notes, &u.ReceivedAt, &u.SoldAt, &u.ModelName, &u.Color); err != nil {
			writeErr(w, 500, err.Error())
			return
		}
		units = append(units, u)
	}
	writeJSON(w, 200, units)
}

// handleCreateUnits — the daily driver. New stock arrives, admin picks an
// existing variant and logs the units. No images involved.
func (a *app) handleCreateUnits(w http.ResponseWriter, r *http.Request) {
	var body struct {
		VariantID int64 `json:"variant_id"`
		Units     []struct {
			Serial        string `json:"serial"`
			BatteryHealth *int   `json:"battery_health"`
			Grade         string `json:"grade"`
			Notes         string `json:"notes"`
		} `json:"units"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		badReq(w, "invalid JSON: %v", err)
		return
	}
	if body.VariantID == 0 || len(body.Units) == 0 {
		badReq(w, "variant_id and at least one unit are required")
		return
	}
	ctx := r.Context()
	created := []int64{}
	for _, u := range body.Units {
		grade := u.Grade
		if grade == "" {
			grade = "A"
		}
		var id int64
		err := a.db.QueryRow(ctx, `
INSERT INTO units (variant_id, serial, battery_health, grade, notes)
VALUES ($1,$2,$3,$4,$5) RETURNING id`,
			body.VariantID, u.Serial, u.BatteryHealth, grade, u.Notes).Scan(&id)
		if err != nil {
			if strings.Contains(err.Error(), "foreign key") {
				badReq(w, "variant %d does not exist", body.VariantID)
				return
			}
			writeErr(w, 500, err.Error())
			return
		}
		created = append(created, id)
	}
	writeJSON(w, 201, map[string]any{"created": created})
}

func (a *app) handleUpdateUnit(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		badReq(w, "invalid unit id")
		return
	}
	var body struct {
		Status string `json:"status"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		badReq(w, "invalid JSON: %v", err)
		return
	}
	valid := map[string]bool{"in_stock": true, "reserved": true, "sold": true}
	if !valid[body.Status] {
		badReq(w, "status must be in_stock, reserved or sold")
		return
	}
	tag, err := a.db.Exec(r.Context(), `
UPDATE units SET status = $1,
       sold_at = CASE WHEN $1 = 'sold' THEN now() ELSE NULL END
WHERE id = $2`, body.Status, id)
	if err != nil {
		writeErr(w, 500, err.Error())
		return
	}
	if tag.RowsAffected() == 0 {
		writeErr(w, 404, "unit not found")
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}
