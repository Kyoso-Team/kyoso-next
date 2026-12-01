import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { nanoid } from "nanoid";
import { useRuntimeConfig } from "nitro/runtime-config";
import * as v from "valibot";

import { defineProtectedEventHandler } from "../utils/handlers/auth.handler";
import { validateTournamentAccess } from "../utils/handlers/tournament-access.handler";
import { s3Client } from "../utils/s3";

const schema = v.object({
  slug: v.string(),
  filename: v.string(),
  contentType: v.string(),
  assetType: v.picklist(["banner", "logo"]),
});

export default defineProtectedEventHandler(async (event, { session }) => {
  const body = v.parse(schema, await event.req.json());

  const ext = body.contentType.split("/").at(-1);

  if (!ext) throw new Error("Invalid content type");

  const tournament = await validateTournamentAccess(session, body.slug);

  const key = `${tournament.slug}/${body.assetType}/${nanoid()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: useRuntimeConfig().s3.bucket,
    Key: key,
    ContentType: body.contentType,
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn: 300 });

  return { url, key };
});
