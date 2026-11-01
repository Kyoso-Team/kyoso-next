import { defineMutationOptions } from "@pinia/colada";
import type { MappoolSlot, UpdateMappoolEntry } from "~~/shared/validation/tournament/mappools";

import { $fetch } from "#build/fetch";
import { MAPPOOLS_QUERY_KEYS, type MappoolResponse } from "~/queries/mappools";

export type ConfigureMappoolInput = {
  roundId: number;
  mappoolSlots: MappoolSlot[];
};

export type UpdateMappoolInput = {
  poolId: number;
  roundId: number;
  data: {
    mappoolSlots: MappoolSlot[];
  };
};

export const configureMappoolMutation = defineMutationOptions(() => {
  const queryCache = useQueryCache();
  const route = useRoute("tournaments-slug");

  return {
    mutation: ({ roundId: _roundId, ...body }: ConfigureMappoolInput) =>
      $fetch(`/api/tournaments/${route.params.slug}/mappools`, {
        method: "POST",
        body,
      }),
    onSuccess: async (_, input) => {
      await queryCache.invalidateQueries({
        key: MAPPOOLS_QUERY_KEYS.suggestionsByRound(route.params.slug, input.roundId),
      });
    },
  };
});

export const updateMappoolMutation = defineMutationOptions(() => {
  const queryCache = useQueryCache();
  const route = useRoute("tournaments-slug");

  return {
    mutation: ({ roundId: _roundId, poolId, data }: UpdateMappoolInput) =>
      $fetch(`/api/tournaments/${route.params.slug}/mappools/${poolId}`, {
        method: "PATCH",
        body: data,
      }),
    onSuccess: async (_, input) => {
      await queryCache.invalidateQueries({
        key: MAPPOOLS_QUERY_KEYS.suggestionsByRound(route.params.slug, input.roundId),
      });
    },
  };
});

export type FinalizeMappoolInput = {
  roundId: number;
  mappoolId: number;
};

export const finalizeMappoolMutation = defineMutationOptions(() => {
  const queryCache = useQueryCache();
  const route = useRoute("tournaments-slug");

  return {
    mutation: ({ roundId: _roundId, mappoolId }: FinalizeMappoolInput) =>
      $fetch(`/api/tournaments/${route.params.slug}/mappools/${mappoolId}/finalize`, {
        method: "POST",
      }),
    onSuccess: async (_, input) => {
      await queryCache.invalidateQueries({
        key: MAPPOOLS_QUERY_KEYS.suggestionsByRound(route.params.slug, input.roundId),
      });
    },
  };
});

export type AddMappoolSuggestionInput = {
  beatmapId: number;
  roundId: number;
  tournamentMappoolId: number;
  slot?: string;
  position?: number;
};

export const addMappoolSuggestionMutation = defineMutationOptions(() => {
  const queryCache = useQueryCache();
  const route = useRoute("tournaments-slug");

  return {
    mutation: ({ roundId: _roundId, ...body }: AddMappoolSuggestionInput) =>
      $fetch(`/api/tournaments/${route.params.slug}/mappools/suggestions`, {
        method: "POST",
        body,
      }),
    onSuccess: async (_, input) => {
      await queryCache.invalidateQueries({
        key: MAPPOOLS_QUERY_KEYS.suggestionsByRound(route.params.slug, input.roundId),
      });
    },
  };
});

export const useUpdateMappoolSuggestion = defineMutation(() => {
  const queryCache = useQueryCache();
  const route = useRoute("tournaments-slug");

  const { mutate } = useMutation({
    mutation: (input: { roundId: number; suggestionId: number; body: UpdateMappoolEntry }) =>
      $fetch(`/api/tournaments/${route.params.slug}/mappools/suggestions/${input.suggestionId}`, {
        method: "PATCH",
        body: input.body,
      }),
    onSuccess: async (data, input) => {
      if (data.affectedIds.length > 1) {
        void queryCache.invalidateQueries({
          key: MAPPOOLS_QUERY_KEYS.suggestionsByRound(route.params.slug, input.roundId),
        });
      } else {
        queryCache.setQueryData(
          MAPPOOLS_QUERY_KEYS.suggestionsByRound(route.params.slug, input.roundId),
          (current: unknown) => {
            if (!current) return current;
            const pool = current as MappoolResponse;
            return {
              ...pool,
              entries: pool.entries.map((entry) =>
                entry.id === input.suggestionId ? { ...entry, ...data.entry } : entry,
              ),
            };
          },
        );
      }
    },
  });

  return {
    update: (input: { roundId: number; suggestionId: number; body: UpdateMappoolEntry }) =>
      mutate(input),
  };
});

export const useRemoveMappoolSuggestion = defineMutation(() => {
  const queryCache = useQueryCache();
  const route = useRoute("tournaments-slug");

  const { mutate } = useMutation({
    mutation: (input: { suggestionId: number; roundId: number }) =>
      $fetch(`/api/tournaments/${route.params.slug}/mappools/suggestions/${input.suggestionId}`, {
        method: "DELETE",
      }),
    onSuccess: async (_, input) => {
      await queryCache.invalidateQueries({
        key: MAPPOOLS_QUERY_KEYS.suggestionsByRound(route.params.slug, input.roundId),
      });
    },
  });

  return {
    remove: mutate,
  };
});
