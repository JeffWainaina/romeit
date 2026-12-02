package main

import "context"

const schema = `
CREATE TABLE IF NOT EXISTS models (
  id           BIGSERIAL PRIMARY KEY,
  slug         TEXT UNIQUE NOT NULL,
  name         TEXT NOT NULL,
  line         TEXT NOT NULL DEFAULT '',
  brand        TEXT NOT NULL DEFAULT '',
  year         INT  NOT NULL DEFAULT 0,
  chip         TEXT NOT NULL DEFAULT '',
  ram          TEXT NOT NULL DEFAULT '',
  storage      TEXT NOT NULL DEFAULT '',
  screen       TEXT NOT NULL DEFAULT '',
  battery      TEXT NOT NULL DEFAULT '',
  blurb        TEXT NOT NULL DEFAULT '',
  highlights   JSONB NOT NULL DEFAULT '[]',
  scores       JSONB NOT NULL DEFAULT '{}',
  portability  INT NOT NULL DEFAULT 5,
  battery_score INT NOT NULL DEFAULT 5,
  gradient     JSONB NOT NULL DEFAULT '["#d4d4d4","#7a7a7a"]',
  price        BIGINT NOT NULL,
  old_price    BIGINT,
  badge        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS variants (
  id         BIGSERIAL PRIMARY KEY,
  model_id   BIGINT NOT NULL REFERENCES models(id) ON DELETE CASCADE,
  color      TEXT NOT NULL,
  color_hex  TEXT NOT NULL DEFAULT '#888888',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (model_id, color)
);

CREATE TABLE IF NOT EXISTS variant_images (
  id         BIGSERIAL PRIMARY KEY,
  variant_id BIGINT NOT NULL REFERENCES variants(id) ON DELETE CASCADE,
  path       TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS units (
  id             BIGSERIAL PRIMARY KEY,
  variant_id     BIGINT NOT NULL REFERENCES variants(id) ON DELETE CASCADE,
  serial         TEXT NOT NULL DEFAULT '',
  battery_health INT,
  grade          TEXT NOT NULL DEFAULT 'A',
  status         TEXT NOT NULL DEFAULT 'in_stock',  -- in_stock | reserved | sold
  notes          TEXT NOT NULL DEFAULT '',
  received_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  sold_at        TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_units_variant_status ON units (variant_id, status);
CREATE INDEX IF NOT EXISTS idx_variants_model ON variants (model_id);
`

func migrate(ctx context.Context, a *app) error {
	_, err := a.db.Exec(ctx, schema)
	return err
}
