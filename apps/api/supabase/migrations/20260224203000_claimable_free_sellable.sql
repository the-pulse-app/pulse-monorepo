ALTER TABLE "sellables"
ADD COLUMN "is_claimable_free" BOOLEAN NOT NULL DEFAULT false;

CREATE UNIQUE INDEX "sellables_one_claimable_free_per_activity"
ON "sellables" ("activity_id")
WHERE "is_claimable_free" = true;
