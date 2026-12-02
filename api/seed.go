package main

import (
	"context"
	"encoding/json"
	"fmt"
	"image"
	"image/color"
	"image/png"
	"log"
	"os"
	"path/filepath"
	"strconv"
)

type seedModel struct {
	Slug, Name, Line, Brand, Chip, RAM, Storage, Screen, Battery, Blurb string
	Year, Portability, BatteryScore                                     int
	Price, OldPrice                                                     int64
	Badge                                                               string
	Highlights                                                          []string
	Scores                                                              map[string]int
	Gradient                                                            []string
	Colors                                                              []seedColor // variants; each gets N seeded units
	Units                                                               int
}

type seedColor struct {
	Name string
	Hex  string
}

var seedCatalog = []seedModel{
	{
		Slug: "macbook-air-m1-2020", Name: "MacBook Air 13″ M1", Line: "MacBook", Brand: "Apple",
		Year: 2020, Chip: "Apple M1 · 8-core", RAM: "8GB", Storage: "256GB SSD",
		Screen: "13.3″ Retina", Battery: "Up to 15 hrs (85%+ health)",
		Blurb:      "The laptop that made everyone rethink what a starter machine can do. Silent, cold, and fast enough for 90% of people.",
		Highlights: []string{"Fanless — completely silent", "All-day battery, verified 85%+ health", "Handles Office, Zoom, browsing and light editing without a stutter"},
		Scores:     map[string]int{"everyday": 10, "creative": 6, "dev": 7, "gaming": 2},
		Portability: 10, BatteryScore: 9,
		Price: 62000, OldPrice: 78000, Badge: "Best seller",
		Gradient: []string{"#d9c8f0", "#8e7cc3"},
		Colors: []seedColor{{"Space Gray", "#6e6e73"}, {"Gold", "#e3ccb4"}, {"Silver", "#d6d6d6"}},
		Units:  3,
	},
	{
		Slug: "macbook-air-m2-2022", Name: "MacBook Air 13″ M2", Line: "MacBook", Brand: "Apple",
		Year: 2022, Chip: "Apple M2 · 8-core", RAM: "8GB", Storage: "256GB SSD",
		Screen: "13.6″ Liquid Retina", Battery: "Up to 18 hrs (88%+ health)",
		Blurb:      "The redesigned Air — thinner, brighter screen, MagSafe back. The sweet spot for students and professionals who live in their laptop.",
		Highlights: []string{"1080p webcam + four-speaker sound", "MagSafe charging, two Thunderbolt ports", "Brighter 500-nit Liquid Retina display"},
		Scores:     map[string]int{"everyday": 10, "creative": 7, "dev": 8, "gaming": 2},
		Portability: 10, BatteryScore: 10,
		Price: 95000, OldPrice: 118000, Badge: "Staff pick",
		Gradient: []string{"#cfe3f5", "#5b8db8"},
		Colors: []seedColor{{"Midnight", "#2e3642"}, {"Starlight", "#ece5dd"}, {"Space Gray", "#6e6e73"}, {"Silver", "#d6d6d6"}},
		Units:  2,
	},
	{
		Slug: "macbook-pro-13-m1-2020", Name: "MacBook Pro 13″ M1", Line: "MacBook", Brand: "Apple",
		Year: 2020, Chip: "Apple M1 · 8-core", RAM: "8GB", Storage: "256GB SSD",
		Screen: "13.3″ Retina", Battery: "Up to 17 hrs (85%+ health)",
		Blurb:      "Same M1 magic as the Air, plus a fan — so it holds full speed under long exports and heavy multitasking.",
		Highlights: []string{"Active cooling sustains performance", "Touch Bar + Touch ID", "Best battery of any 13″ Pro"},
		Scores:     map[string]int{"everyday": 9, "creative": 7, "dev": 8, "gaming": 2},
		Portability: 9, BatteryScore: 10,
		Price: 78000, OldPrice: 95000,
		Gradient: []string{"#d4d4d4", "#7a7a7a"},
		Colors: []seedColor{{"Space Gray", "#6e6e73"}, {"Silver", "#d6d6d6"}},
		Units:  2,
	},
	{
		Slug: "macbook-pro-14-m1-pro-2021", Name: "MacBook Pro 14″ M1 Pro", Line: "MacBook", Brand: "Apple",
		Year: 2021, Chip: "Apple M1 Pro · 10-core", RAM: "16GB", Storage: "512GB SSD",
		Screen: "14.2″ Liquid Retina XDR · 120Hz", Battery: "Up to 17 hrs (87%+ health)",
		Blurb:      "The machine that brought back the ports. XDR display, serious GPU, and it edits 4K like it's nothing.",
		Highlights: []string{"Mini-LED 120Hz XDR display", "HDMI, SD card slot, MagSafe — no dongles", "16GB unified memory for heavy timelines"},
		Scores:     map[string]int{"everyday": 8, "creative": 10, "dev": 10, "gaming": 4},
		Portability: 7, BatteryScore: 9,
		Price: 145000, OldPrice: 175000, Badge: "Creator favourite",
		Gradient: []string{"#c8d8cf", "#4e6e5d"},
		Colors: []seedColor{{"Space Gray", "#6e6e73"}, {"Silver", "#d6d6d6"}},
		Units:  2,
	},
	{
		Slug: "macbook-pro-14-m2-pro-2023", Name: "MacBook Pro 14″ M2 Pro", Line: "MacBook", Brand: "Apple",
		Year: 2023, Chip: "Apple M2 Pro · 12-core", RAM: "16GB", Storage: "512GB SSD",
		Screen: "14.2″ Liquid Retina XDR · 120Hz", Battery: "Up to 18 hrs (90%+ health)",
		Blurb:      "A quiet monster. Compiles, renders and exports faster than most desktops, then gives you 18 hours unplugged.",
		Highlights: []string{"12-core CPU, 19-core GPU", "Runs cool and near-silent under load", "Wi-Fi 6E + HDMI 2.1"},
		Scores:     map[string]int{"everyday": 8, "creative": 10, "dev": 10, "gaming": 5},
		Portability: 7, BatteryScore: 9,
		Price: 185000, OldPrice: 225000,
		Gradient: []string{"#cdd5e0", "#48566b"},
		Colors: []seedColor{{"Space Gray", "#6e6e73"}, {"Silver", "#d6d6d6"}},
		Units:  1,
	},
	{
		Slug: "macbook-air-15-m2-2023", Name: "MacBook Air 15″ M2", Line: "MacBook", Brand: "Apple",
		Year: 2023, Chip: "Apple M2 · 8-core", RAM: "8GB", Storage: "512GB SSD",
		Screen: "15.3″ Liquid Retina", Battery: "Up to 18 hrs (92%+ health)",
		Blurb:      "All the screen of a Pro, none of the weight. The thinnest 15-inch laptop we stock — perfect for spreadsheets and split-screen work.",
		Highlights: []string{"15.3″ display at just 1.51kg", "Six-speaker sound system", "512GB storage out of the box"},
		Scores:     map[string]int{"everyday": 10, "creative": 7, "dev": 8, "gaming": 2},
		Portability: 9, BatteryScore: 10,
		Price: 118000, OldPrice: 145000, Badge: "Big screen, light body",
		Gradient: []string{"#f0dcc8", "#c09a6b"},
		Colors: []seedColor{{"Midnight", "#2e3642"}, {"Starlight", "#ece5dd"}},
		Units:  2,
	},
	{
		Slug: "macbook-pro-16-m1-max-2021", Name: "MacBook Pro 16″ M1 Max", Line: "MacBook", Brand: "Apple",
		Year: 2021, Chip: "Apple M1 Max · 10-core", RAM: "32GB", Storage: "1TB SSD",
		Screen: "16.2″ Liquid Retina XDR · 120Hz", Battery: "Up to 21 hrs (85%+ health)",
		Blurb:      "32GB of unified memory and a GPU that eats 8K timelines. For editors, 3D artists and anyone whose deadlines don't wait.",
		Highlights: []string{"32-core GPU, 32GB unified memory", "1TB SSD for full project archives", "Biggest, brightest XDR display in the lineup"},
		Scores:     map[string]int{"everyday": 6, "creative": 10, "dev": 10, "gaming": 5},
		Portability: 5, BatteryScore: 9,
		Price: 225000, OldPrice: 275000, Badge: "Studio power",
		Gradient: []string{"#dcd2e8", "#5d4a78"},
		Colors: []seedColor{{"Space Gray", "#6e6e73"}},
		Units:  1,
	},
	{
		Slug: "macbook-pro-16-m3-pro-2023", Name: "MacBook Pro 16″ M3 Pro", Line: "MacBook", Brand: "Apple",
		Year: 2023, Chip: "Apple M3 Pro · 12-core", RAM: "18GB", Storage: "512GB SSD",
		Screen: "16.2″ Liquid Retina XDR · 120Hz", Battery: "Up to 22 hrs (95%+ health)",
		Blurb:      "Space Black. 3-nanometer chip. The most advanced MacBook we import — barely used, fully verified.",
		Highlights: []string{"Latest M3 Pro architecture", "Space Black anodised finish", "95%+ battery health — near-new"},
		Scores:     map[string]int{"everyday": 7, "creative": 10, "dev": 10, "gaming": 6},
		Portability: 5, BatteryScore: 10,
		Price: 265000, OldPrice: 320000, Badge: "Newest arrival",
		Gradient: []string{"#3a3a3c", "#1c1c1e"},
		Colors: []seedColor{{"Space Black", "#2f2f31"}, {"Silver", "#d6d6d6"}},
		Units:  1,
	},
	{
		Slug: "hp-omen-16-rtx3060", Name: "HP Omen 16", Line: "Omen", Brand: "HP",
		Year: 2021, Chip: "Intel i7-11800H · RTX 3060", RAM: "16GB", Storage: "1TB SSD",
		Screen: "16.1″ FHD · 144Hz", Battery: "Up to 6 hrs gaming-class",
		Blurb:      "144Hz screen, RTX 3060, and a full terabyte of storage. The most game per shilling in our warehouse.",
		Highlights: []string{"RTX 3060 runs esports titles at 144fps", "1TB SSD fits your whole library", "Repasted and stress-tested before sale"},
		Scores:     map[string]int{"everyday": 7, "creative": 7, "dev": 8, "gaming": 9},
		Portability: 4, BatteryScore: 4,
		Price: 92000, OldPrice: 115000, Badge: "Gaming value king",
		Gradient: []string{"#f2c4c4", "#a33b3b"},
		Colors: []seedColor{{"Shadow Black", "#232323"}},
		Units:  3,
	},
	{
		Slug: "lenovo-legion-5-pro-rtx3070", Name: "Lenovo Legion 5 Pro", Line: "Legion", Brand: "Lenovo",
		Year: 2021, Chip: "Ryzen 7 5800H · RTX 3070", RAM: "16GB", Storage: "1TB SSD",
		Screen: "16″ QHD+ · 165Hz", Battery: "Up to 7 hrs gaming-class",
		Blurb:      "QHD at 165Hz with a 140W RTX 3070 — the Legion 5 Pro punches way above this price. A cult favourite for a reason.",
		Highlights: []string{"16:10 QHD+ 165Hz display, 500 nits", "Full-power 140W RTX 3070", "Excellent thermals, quiet mode for class"},
		Scores:     map[string]int{"everyday": 7, "creative": 8, "dev": 8, "gaming": 10},
		Portability: 4, BatteryScore: 5,
		Price: 105000, OldPrice: 130000,
		Gradient: []string{"#c5d3ec", "#3b5a9a"},
		Colors: []seedColor{{"Storm Grey", "#5b5f66"}, {"Stingray White", "#e8e8e6"}},
		Units:  2,
	},
	{
		Slug: "lenovo-legion-slim-7-rtx4060", Name: "Lenovo Legion Slim 7", Line: "Legion", Brand: "Lenovo",
		Year: 2023, Chip: "Ryzen 7 7840HS · RTX 4060", RAM: "16GB", Storage: "512GB SSD",
		Screen: "16″ 3.2K · 165Hz", Battery: "Up to 9 hrs (90%+ health)",
		Blurb:      "RTX 4060 power in a body you can actually carry to a café. For people who game at night and work all day.",
		Highlights: []string{"Under 2.1kg with an RTX 4060", "3.2K 165Hz display for work and play", "DLSS 3 frame generation support"},
		Scores:     map[string]int{"everyday": 8, "creative": 8, "dev": 9, "gaming": 9},
		Portability: 7, BatteryScore: 7,
		Price: 145000, OldPrice: 175000, Badge: "Thin & mighty",
		Gradient: []string{"#cfe8dd", "#3f7d5f"},
		Colors: []seedColor{{"Onyx Grey", "#3f4245"}},
		Units:  2,
	},
	{
		Slug: "hp-omen-17-rtx4070", Name: "HP Omen 17", Line: "Omen", Brand: "HP",
		Year: 2023, Chip: "Intel i9-13900HX · RTX 4070", RAM: "32GB", Storage: "1TB SSD",
		Screen: "17.3″ QHD · 165Hz", Battery: "Desktop-replacement class",
		Blurb:      "A 17-inch desktop replacement with an i9 and RTX 4070. Streams, renders and maxes settings without breaking a sweat.",
		Highlights: []string{"24-core i9-13900HX + RTX 4070", "32GB RAM — no upgrades needed", "QHD 165Hz on a big 17.3″ panel"},
		Scores:     map[string]int{"everyday": 6, "creative": 9, "dev": 9, "gaming": 10},
		Portability: 2, BatteryScore: 3,
		Price: 185000, OldPrice: 230000, Badge: "Max performance",
		Gradient: []string{"#e8d5c4", "#8a5a2b"},
		Colors: []seedColor{{"Shadow Black", "#232323"}},
		Units:  1,
	},
}

// seedIfEmpty populates the catalog and generates a placeholder image per
// variant so the archive works end-to-end before real photos are uploaded.
func seedIfEmpty(ctx context.Context, a *app) error {
	var count int
	if err := a.db.QueryRow(ctx, `SELECT count(*) FROM models`).Scan(&count); err != nil {
		return err
	}
	if count > 0 {
		return nil
	}
	log.Println("seeding catalog...")

	// Run the whole seed in one transaction so a failure part-way through
	// can never leave a half-seeded catalog behind.
	tx, err := a.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	for _, m := range seedCatalog {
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
		var modelID int64
		err := tx.QueryRow(ctx, `
INSERT INTO models (slug,name,line,brand,year,chip,ram,storage,screen,battery,blurb,
                    highlights,scores,portability,battery_score,gradient,price,old_price,badge)
VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
RETURNING id`,
			m.Slug, m.Name, m.Line, m.Brand, m.Year, m.Chip, m.RAM, m.Storage, m.Screen,
			m.Battery, m.Blurb, hl, sc, m.Portability, m.BatteryScore, gr, m.Price, oldPrice, badge).Scan(&modelID)
		if err != nil {
			return fmt.Errorf("seed model %s: %w", m.Slug, err)
		}

		for _, c := range m.Colors {
			var variantID int64
			err := tx.QueryRow(ctx,
				`INSERT INTO variants (model_id, color, color_hex) VALUES ($1,$2,$3) RETURNING id`,
				modelID, c.Name, c.Hex).Scan(&variantID)
			if err != nil {
				return fmt.Errorf("seed variant %s/%s: %w", m.Slug, c.Name, err)
			}

			rel := filepath.Join("variants", strconv.FormatInt(variantID, 10), "1.png")
			abs := filepath.Join(a.uploadDir, rel)
			if err := os.MkdirAll(filepath.Dir(abs), 0o755); err != nil {
				return err
			}
			if err := writePlaceholderPNG(abs, c.Hex); err != nil {
				return fmt.Errorf("placeholder %s: %w", rel, err)
			}
			if _, err := tx.Exec(ctx,
				`INSERT INTO variant_images (variant_id, path, sort_order) VALUES ($1,$2,0)`,
				variantID, filepath.ToSlash(rel)); err != nil {
				return err
			}

			for i := 0; i < m.Units; i++ {
				bh := 84 + (int(variantID)+i*3)%14
				if _, err := tx.Exec(ctx, `
INSERT INTO units (variant_id, serial, battery_health, grade)
VALUES ($1,$2,$3,$4)`,
					variantID, fmt.Sprintf("RIT-%d-%03d", variantID, i+1), bh, "A"); err != nil {
					return err
				}
			}
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return err
	}
	log.Println("seed complete")
	return nil
}

// writePlaceholderPNG draws a simple stylised laptop on a soft background in
// the variant's colour, so every variant has an image from day one.
func writePlaceholderPNG(path, hexColor string) error {
	const w, h = 800, 520
	body := parseHex(hexColor)
	img := image.NewRGBA(image.Rect(0, 0, w, h))

	// background: soft cream vertical gradient
	for y := 0; y < h; y++ {
		t := float64(y) / h
		bg := lerpColor(color.RGBA{250, 246, 240, 255}, color.RGBA{238, 230, 218, 255}, t)
		for x := 0; x < w; x++ {
			img.SetRGBA(x, y, bg)
		}
	}

	lid := image.Rect(200, 90, 600, 360)
	screen := image.Rect(215, 105, 585, 345)
	base := image.Rect(150, 360, 650, 390)

	dark := scaleColor(body, 0.55)
	for y := lid.Min.Y; y < lid.Max.Y; y++ {
		for x := lid.Min.X; x < lid.Max.X; x++ {
			img.SetRGBA(x, y, body)
		}
	}
	for y := screen.Min.Y; y < screen.Max.Y; y++ {
		t := float64(y-screen.Min.Y) / float64(screen.Dy())
		row := lerpColor(scaleColor(body, 1.25), scaleColor(body, 0.8), t)
		for x := screen.Min.X; x < screen.Max.X; x++ {
			img.SetRGBA(x, y, row)
		}
	}
	for y := base.Min.Y; y < base.Max.Y; y++ {
		for x := base.Min.X; x < base.Max.X; x++ {
			img.SetRGBA(x, y, dark)
		}
	}

	f, err := os.Create(path)
	if err != nil {
		return err
	}
	defer f.Close()
	return png.Encode(f, img)
}

func parseHex(s string) color.RGBA {
	c := color.RGBA{136, 136, 136, 255}
	if len(s) == 7 && s[0] == '#' {
		var r, g, b uint8
		if _, err := fmt.Sscanf(s[1:], "%02x%02x%02x", &r, &g, &b); err == nil {
			c = color.RGBA{r, g, b, 255}
		}
	}
	return c
}

func lerpColor(a, b color.RGBA, t float64) color.RGBA {
	l := func(x, y uint8) uint8 { return uint8(float64(x) + (float64(y)-float64(x))*t) }
	return color.RGBA{l(a.R, b.R), l(a.G, b.G), l(a.B, b.B), 255}
}

func scaleColor(c color.RGBA, f float64) color.RGBA {
	s := func(v uint8) uint8 {
		x := float64(v) * f
		if x > 255 {
			x = 255
		}
		return uint8(x)
	}
	return color.RGBA{s(c.R), s(c.G), s(c.B), 255}
}
