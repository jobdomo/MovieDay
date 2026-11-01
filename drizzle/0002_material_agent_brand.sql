ALTER TABLE "watched_movies" ADD COLUMN "favorite_slot" integer;--> statement-breakpoint
CREATE UNIQUE INDEX "user_favorite_slot_unique" ON "watched_movies" USING btree ("user_id","favorite_slot");