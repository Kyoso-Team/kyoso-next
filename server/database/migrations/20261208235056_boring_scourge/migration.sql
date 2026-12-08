CREATE TYPE "invite_status" AS ENUM('pending', 'accepted', 'declined', 'revoked');--> statement-breakpoint
CREATE TABLE "tournament_staff_invites" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tournament_staff_invites_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"tournament_id" integer NOT NULL,
	"roles" "staff_roles"[] NOT NULL,
	"status" "invite_status" DEFAULT 'pending'::"invite_status" NOT NULL,
	"sent_by_user_id" integer NOT NULL,
	"sent_to_user_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "invite_sent_by_not_equals_sent_to" CHECK (not ("sent_by_user_id" = "sent_to_user_id"))
);
--> statement-breakpoint
CREATE INDEX "tournament_staff_invites_sent_to_user_id_index" ON "tournament_staff_invites" ("sent_to_user_id");--> statement-breakpoint
ALTER TABLE "tournament_staff_invites" ADD CONSTRAINT "tournament_staff_invites_tournament_id_tournament_id_fkey" FOREIGN KEY ("tournament_id") REFERENCES "tournament"("id");--> statement-breakpoint
ALTER TABLE "tournament_staff_invites" ADD CONSTRAINT "tournament_staff_invites_sent_by_user_id_user_id_fkey" FOREIGN KEY ("sent_by_user_id") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "tournament_staff_invites" ADD CONSTRAINT "tournament_staff_invites_sent_to_user_id_user_id_fkey" FOREIGN KEY ("sent_to_user_id") REFERENCES "user"("id");