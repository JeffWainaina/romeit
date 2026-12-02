package main

import (
	"context"
	"encoding/json"
	"net/http"
)

type VariantOut struct {
	ID       int64    `json:"id"`
	Color    string   `json:"color"`
	ColorHex string   `json:"color_hex"`
	Images   []string `json:"images"`
	ImageIDs []int64  `json:"image_ids"` // parallel to Images; used by the admin panel
	InStock  int      `json:"in_stock"`
}

type ProductOut struct {
	ID          int64           `json:"id"`
	Slug        string          `json:"slug"`
	Name        string          `json:"name"`
	Line        string          `json:"line"`
	Brand       string          `json:"brand"`
	Year        int             `json:"year"`
	Chip        string          `json:"chip"`
	RAM         string          `json:"ram"`
	Storage     string          `json:"storage"`
	Screen      string          `json:"screen"`
	Battery     string          `json:"battery"`
	Blurb       string          `json:"blurb"`
	Highlights  json.RawMessage `json:"highlights"`
	Scores      json.RawMessage `json:"scores"`
	Portability int             `json:"portability"`
	BatteryScore int            `json:"battery_score"`
	Gradient    json.RawMessage `json:"gradient"`
	Price       int64           `json:"price"`
	OldPrice    *int64          `json:"old_price"`
	Badge       *string         `json:"badge"`
	Variants    []VariantOut    `json:"variants"`
	TotalStock  int             `json:"total_stock"`
}

func (a *app) fetchProducts(ctx context.Context, slug string) ([]ProductOut, error) {
	q := `
SELECT m.id, m.slug, m.name, m.line, m.brand, m.year, m.chip, m.ram, m.storage,
       m.screen, m.battery, m.blurb, m.highlights, m.scores, m.portability,
       m.battery_score, m.gradient, m.price, m.old_price, m.badge
FROM models m`
	args := []any{}
	if slug != "" {
		q += " WHERE m.slug = $1"
		args = append(args, slug)
	}
	q += " ORDER BY m.price ASC"

	rows, err := a.db.Query(ctx, q, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var out []ProductOut
	byID := map[int64]*ProductOut{}
	for rows.Next() {
		var p ProductOut
		if err := rows.Scan(&p.ID, &p.Slug, &p.Name, &p.Line, &p.Brand, &p.Year, &p.Chip,
			&p.RAM, &p.Storage, &p.Screen, &p.Battery, &p.Blurb, &p.Highlights, &p.Scores,
			&p.Portability, &p.BatteryScore, &p.Gradient, &p.Price, &p.OldPrice, &p.Badge); err != nil {
			return nil, err
		}
		p.Variants = []VariantOut{}
		out = append(out, p)
	}
	if rows.Err() != nil {
		return nil, rows.Err()
	}
	for i := range out {
		byID[out[i].ID] = &out[i]
	}
	if len(out) == 0 {
		return out, nil
	}

	vq := `
SELECT v.id, v.model_id, v.color, v.color_hex,
       COALESCE((SELECT count(*) FROM units u WHERE u.variant_id = v.id AND u.status = 'in_stock'), 0) AS in_stock
FROM variants v ORDER BY v.id`
	vrows, err := a.db.Query(ctx, vq)
	if err != nil {
		return nil, err
	}
	defer vrows.Close()
	// Locate variants by (model, index) — safe against slice reallocation,
	// unlike holding *VariantOut pointers while still appending.
	type vloc struct {
		modelID int64
		idx     int
	}
	locs := map[int64]vloc{}
	for vrows.Next() {
		var v VariantOut
		var modelID int64
		if err := vrows.Scan(&v.ID, &modelID, &v.Color, &v.ColorHex, &v.InStock); err != nil {
			return nil, err
		}
		v.Images = []string{}
		v.ImageIDs = []int64{}
		if p, ok := byID[modelID]; ok {
			p.Variants = append(p.Variants, v)
			p.TotalStock += v.InStock
			locs[v.ID] = vloc{modelID: modelID, idx: len(p.Variants) - 1}
		}
	}
	if vrows.Err() != nil {
		return nil, vrows.Err()
	}

	irows, err := a.db.Query(ctx, `SELECT id, variant_id, path FROM variant_images ORDER BY variant_id, sort_order, id`)
	if err != nil {
		return nil, err
	}
	defer irows.Close()
	for irows.Next() {
		var imgID, vid int64
		var path string
		if err := irows.Scan(&imgID, &vid, &path); err != nil {
			return nil, err
		}
		if l, ok := locs[vid]; ok {
			v := &byID[l.modelID].Variants[l.idx]
			v.Images = append(v.Images, "/images/"+path)
			v.ImageIDs = append(v.ImageIDs, imgID)
		}
	}
	return out, irows.Err()
}

func (a *app) handleListProducts(w http.ResponseWriter, r *http.Request) {
	products, err := a.fetchProducts(r.Context(), "")
	if err != nil {
		writeErr(w, 500, "database error: "+err.Error())
		return
	}
	writeJSON(w, 200, products)
}

func (a *app) handleGetProduct(w http.ResponseWriter, r *http.Request) {
	products, err := a.fetchProducts(r.Context(), r.PathValue("slug"))
	if err != nil {
		writeErr(w, 500, "database error: "+err.Error())
		return
	}
	if len(products) == 0 {
		writeErr(w, 404, "product not found")
		return
	}
	writeJSON(w, 200, products[0])
}
