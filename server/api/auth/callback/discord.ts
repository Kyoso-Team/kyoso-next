import { createError } from "evlog";
import { getQuery, redirect } from "nitro/h3";
import { useKV } from "nitro/kv";
import { $fetch } from "ofetch";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { discordUsers } from "~~/server/database/schema";
import { pick } from "~~/server/utils/database";
import { defineProtectedEventHandler } from "~~/server/utils/handlers/auth.handler";
import { redisStateKey } from "~~/server/utils/oauth";
import { oauthCallbackQuerySchema } from "~~/server/utils/validation/common";

export default defineProtectedEventHandler(async (event, { session }) => {
  const { code, state } = v.parse(oauthCallbackQuerySchema, getQuery(event));

  const stateKey = redisStateKey("discord", state);

  const redisStorage = useKV("redis");

  const isValidState = await redisStorage.getItem(stateKey);

  if (!isValidState) {
    throw createError({
      status: 401,
      message: "Invalid state",
    });
  }

  await redisStorage.removeItem(stateKey);

  const token = await discordOAuth.validateAuthorizationCode(code, null);

  const response = await $fetch<{ id: string; username: string }>(
    "https://discord.com/api/users/@me",
    {
      headers: {
        Authorization: `Bearer ${token.accessToken()}`,
      },
    },
  ).catch((e: Error) => {
    throw createError({
      status: 500,
      message: "Failed to fetch discord user data",
      why: e.message,
      cause: e,
    });
  });

  const { id, username } = response;

  await db
    .insert(discordUsers)
    .values({
      discordId: id,
      username,
      userId: Number(session.user.id),
    })
    .returning(pick(discordUsers, { id: true, username: true }))
    .then((user) => user[0]!);

  await refreshSessionCookieCache(event);

  return redirect("/profile", 302);
});
