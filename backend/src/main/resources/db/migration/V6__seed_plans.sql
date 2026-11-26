-- kiranaAI Phase 6: seed the paid subscription plans. Prices are indicative and
-- can be adjusted; billing collection is handled outside this schema.

INSERT INTO plan (id, code, name, price_amount, currency, billing_interval, active,
                  created_at, updated_at, version)
VALUES
    (gen_random_uuid(), 'BASIC', 'Basic', 499.0000, 'NPR', 'MONTHLY', TRUE, now(), now(), 0),
    (gen_random_uuid(), 'PRO', 'Pro', 1499.0000, 'NPR', 'MONTHLY', TRUE, now(), now(), 0);
