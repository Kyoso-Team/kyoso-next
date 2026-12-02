DROP INDEX IF EXISTS udx_tournament_mappool_entry_slot_position;
ALTER TABLE tournament_mappool_entry
  ADD CONSTRAINT udx_tournament_mappool_entry_slot_position
  UNIQUE (tournament_mappool_id, slot, position)
  DEFERRABLE INITIALLY IMMEDIATE;
