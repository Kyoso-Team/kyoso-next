CREATE TYPE "staff_roles" AS ENUM('admin', 'playtester', 'replayer', 'referee', 'commentator', 'mappooler', 'streamer', 'gfx');--> statement-breakpoint
CREATE TYPE "tournament_date_type" AS ENUM('stage', 'screening', 'showmatch', 'holiday', 'other');--> statement-breakpoint
CREATE TYPE "tournament_stage_type" AS ENUM('qualifiers', 'groups', 'bracket');--> statement-breakpoint
CREATE TYPE "tournament_type" AS ENUM('teams', 'solo');--> statement-breakpoint
CREATE TYPE "win_condition" AS ENUM('scoreV1', 'accuracy', 'combo', 'scoreV2', 'misscount');--> statement-breakpoint
CREATE TABLE "account" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "account_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" integer NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "badge" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "badge_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"img_file_name" varchar NOT NULL,
	"description" text,
	"tournament_url" text,
	"is_bws_eligible" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "beatmaps" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "beatmaps_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"beatmap_id" integer UNIQUE,
	"beatmapset_id" integer,
	"artist" text NOT NULL,
	"artist_unicode" text NOT NULL,
	"title" text NOT NULL,
	"title_unicode" text NOT NULL,
	"difficulty" varchar NOT NULL,
	"cover_url" varchar,
	"cs" real DEFAULT 0 NOT NULL,
	"ar" real DEFAULT 0 NOT NULL,
	"od" real DEFAULT 0 NOT NULL,
	"hp" real DEFAULT 0 NOT NULL,
	"max_combo" integer NOT NULL,
	"bpm" real NOT NULL,
	"hit_length" integer NOT NULL,
	"checksum" varchar NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "country" (
	"code" char(2) PRIMARY KEY,
	"name" varchar NOT NULL
);
--> statement-breakpoint
CREATE TABLE "discord_user" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "discord_user_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"discord_id" bigint NOT NULL UNIQUE,
	"username" text NOT NULL,
	"user_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "osu_beatmap_file" (
	"beatmap_id" integer PRIMARY KEY,
	"file_contents" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "session_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"token" text NOT NULL UNIQUE,
	"user_id" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tournament_access" (
	"tournament_id" integer,
	"user_id" integer,
	"roles" "staff_roles"[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tournament_access_pkey" PRIMARY KEY("tournament_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "tournament_date" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tournament_date_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"tournament_id" integer NOT NULL,
	"label" varchar NOT NULL,
	"type" "tournament_date_type" NOT NULL,
	"start_date" timestamp with time zone NOT NULL,
	"end_date" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tournament_mappool" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tournament_mappool_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"round_id" integer NOT NULL,
	"mappool_slots" jsonb[] NOT NULL,
	"finalized_at" timestamp with time zone,
	"released_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "tournament_mappool_entry" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tournament_mappool_entry_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"tournament_mappool_id" integer NOT NULL,
	"beatmap_id" integer NOT NULL,
	"submitted_by_user_id" integer NOT NULL,
	"slot" varchar,
	"position" integer,
	"mod_bits" integer DEFAULT 0 NOT NULL,
	"is_fm" boolean DEFAULT false NOT NULL,
	"stat_overrides" jsonb,
	"note" varchar,
	"pooling_note" varchar,
	"win_condition" "win_condition" DEFAULT 'scoreV2'::"win_condition" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tournament_participant" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tournament_participant_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"tournament_id" integer NOT NULL,
	"user_id" integer NOT NULL,
	"osu_id" integer NOT NULL,
	"username" varchar NOT NULL,
	"country_code" char(2) NOT NULL,
	"tournament_team_id" integer,
	"osu_rank" integer,
	"eligible_badges_amount" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tournament_round" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tournament_round_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"tournament_id" integer NOT NULL,
	"name" text NOT NULL,
	"config" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tournament_staff_application" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tournament_staff_application_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"tournament_id" integer NOT NULL,
	"user_id" integer NOT NULL,
	"roles" "staff_roles"[] NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tournament_team" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tournament_team_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" varchar NOT NULL,
	"tournament_id" integer NOT NULL,
	"avatar" jsonb,
	"captain_user_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tournament" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tournament_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" varchar NOT NULL,
	"description" text,
	"slug" varchar(32) NOT NULL UNIQUE,
	"acronym" varchar(8),
	"type" "tournament_type",
	"rules" text,
	"logo" jsonb,
	"banner" jsonb,
	"min_team_size" integer,
	"max_team_size" integer,
	"is_open_rank" boolean DEFAULT false,
	"lower_rank_limit" integer,
	"upper_rank_limit" integer,
	"bws_settings" jsonb DEFAULT '{"x":0.9937,"y":2,"z":1,"type":"linear","year":null}',
	"player_registration_start" timestamp with time zone,
	"player_registration_end" timestamp with time zone,
	"staff_registration_start" timestamp with time zone,
	"staff_registration_end" timestamp with time zone,
	"links" jsonb DEFAULT '[]' NOT NULL,
	"host_user_id" integer NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "check_tournament_rank_gt" CHECK ("upper_rank_limit" < "lower_rank_limit"),
	CONSTRAINT "check_tournament_rank_limits" CHECK (((("upper_rank_limit" is null)) or (("lower_rank_limit" is not null))))
);
--> statement-breakpoint
CREATE TABLE "user_badge" (
	"user_id" integer,
	"badge_id" integer,
	"awarded_at" timestamp with time zone NOT NULL,
	CONSTRAINT "user_badge_pkey" PRIMARY KEY("user_id","badge_id")
);
--> statement-breakpoint
CREATE TABLE "user_rank" (
	"user_id" integer PRIMARY KEY,
	"osu_rank" integer,
	"taiko_rank" integer,
	"mania_rank" integer,
	"fruits_rank" integer,
	"last_updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "user_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"is_admin" boolean DEFAULT false NOT NULL,
	"osu_id" integer NOT NULL UNIQUE,
	"username" varchar NOT NULL,
	"email" text NOT NULL UNIQUE,
	"email_verified" boolean DEFAULT true NOT NULL,
	"image" text,
	"country_code" char(2) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "verification_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "account_user_id_index" ON "account" ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "badge_img_file_name_index" ON "badge" ("img_file_name");--> statement-breakpoint
CREATE INDEX "idx_beatmap_beatmapId" ON "beatmaps" ("beatmap_id") WHERE ("beatmap_id" is not null);--> statement-breakpoint
CREATE INDEX "idx_beatmap_checksum" ON "beatmaps" ("checksum");--> statement-breakpoint
CREATE INDEX "session_user_id_index" ON "session" ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "udx_tournament_id_tournament_date_label" ON "tournament_date" ("label","tournament_id");--> statement-breakpoint
CREATE INDEX "idx_tournament_start_date" ON "tournament_date" ("tournament_id","start_date");--> statement-breakpoint
CREATE UNIQUE INDEX "udx_tournament_mappool_entry_beatmap_id" ON "tournament_mappool_entry" ("tournament_mappool_id","beatmap_id");--> statement-breakpoint
CREATE UNIQUE INDEX "udx_tournament_mappool_entry_slot_position" ON "tournament_mappool_entry" ("tournament_mappool_id","slot","position");--> statement-breakpoint
CREATE UNIQUE INDEX "udx_tournament_participants_tournament_id_osu_id" ON "tournament_participant" ("tournament_id","osu_id");--> statement-breakpoint
CREATE UNIQUE INDEX "udx_tournament_participants_tournament_id_user_id" ON "tournament_participant" ("tournament_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "udx_tournament_round_qualifier" ON "tournament_round" ("tournament_id") WHERE config->>'type' = 'qualifier';--> statement-breakpoint
CREATE INDEX "idx_tournament_staff_application_user_id" ON "tournament_staff_application" ("tournament_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "udx_teams_tournament_id_team_name" ON "tournament_team" ("tournament_id","name");--> statement-breakpoint
CREATE UNIQUE INDEX "udx_tournament_team_id_tournament_id" ON "tournament_team" ("id","tournament_id");--> statement-breakpoint
CREATE INDEX "idx_tournament_deleted_at" ON "tournament" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_tournament_name" ON "tournament" ("name") WHERE ("deleted_at" is null);--> statement-breakpoint
CREATE INDEX "user_badge_user_id_index" ON "user_badge" ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_index" ON "verification" ("identifier");--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "discord_user" ADD CONSTRAINT "discord_user_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "osu_beatmap_file" ADD CONSTRAINT "osu_beatmap_file_beatmap_id_beatmaps_id_fkey" FOREIGN KEY ("beatmap_id") REFERENCES "beatmaps"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tournament_access" ADD CONSTRAINT "tournament_access_tournament_id_tournament_id_fkey" FOREIGN KEY ("tournament_id") REFERENCES "tournament"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tournament_access" ADD CONSTRAINT "tournament_access_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tournament_date" ADD CONSTRAINT "tournament_date_tournament_id_tournament_id_fkey" FOREIGN KEY ("tournament_id") REFERENCES "tournament"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tournament_mappool" ADD CONSTRAINT "tournament_mappool_round_id_tournament_round_id_fkey" FOREIGN KEY ("round_id") REFERENCES "tournament_round"("id");--> statement-breakpoint
ALTER TABLE "tournament_mappool_entry" ADD CONSTRAINT "tournament_mappool_entry_9K9pbtyYe53P_fkey" FOREIGN KEY ("tournament_mappool_id") REFERENCES "tournament_mappool"("id");--> statement-breakpoint
ALTER TABLE "tournament_mappool_entry" ADD CONSTRAINT "tournament_mappool_entry_beatmap_id_beatmaps_id_fkey" FOREIGN KEY ("beatmap_id") REFERENCES "beatmaps"("id");--> statement-breakpoint
ALTER TABLE "tournament_mappool_entry" ADD CONSTRAINT "tournament_mappool_entry_submitted_by_user_id_user_id_fkey" FOREIGN KEY ("submitted_by_user_id") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "tournament_participant" ADD CONSTRAINT "tournament_participant_tournament_id_tournament_id_fkey" FOREIGN KEY ("tournament_id") REFERENCES "tournament"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tournament_participant" ADD CONSTRAINT "tournament_participant_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tournament_participant" ADD CONSTRAINT "tournament_participant_country_code_country_code_fkey" FOREIGN KEY ("country_code") REFERENCES "country"("code");--> statement-breakpoint
ALTER TABLE "tournament_participant" ADD CONSTRAINT "tournament_participant_iroYwINADbIJ_fkey" FOREIGN KEY ("tournament_team_id") REFERENCES "tournament_team"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tournament_participant" ADD CONSTRAINT "tournament_participant_BADvt4wvSotb_fkey" FOREIGN KEY ("tournament_id","tournament_team_id") REFERENCES "tournament_team"("id","tournament_id");--> statement-breakpoint
ALTER TABLE "tournament_round" ADD CONSTRAINT "tournament_round_tournament_id_tournament_id_fkey" FOREIGN KEY ("tournament_id") REFERENCES "tournament"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tournament_staff_application" ADD CONSTRAINT "tournament_staff_application_tournament_id_tournament_id_fkey" FOREIGN KEY ("tournament_id") REFERENCES "tournament"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tournament_staff_application" ADD CONSTRAINT "tournament_staff_application_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tournament_team" ADD CONSTRAINT "tournament_team_tournament_id_tournament_id_fkey" FOREIGN KEY ("tournament_id") REFERENCES "tournament"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tournament_team" ADD CONSTRAINT "tournament_team_captain_user_id_user_id_fkey" FOREIGN KEY ("captain_user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tournament" ADD CONSTRAINT "tournament_host_user_id_user_id_fkey" FOREIGN KEY ("host_user_id") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "user_badge" ADD CONSTRAINT "user_badge_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "user_badge" ADD CONSTRAINT "user_badge_badge_id_badge_id_fkey" FOREIGN KEY ("badge_id") REFERENCES "badge"("id");--> statement-breakpoint
ALTER TABLE "user_rank" ADD CONSTRAINT "user_rank_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_country_code_country_code_fkey" FOREIGN KEY ("country_code") REFERENCES "country"("code") ON UPDATE CASCADE;