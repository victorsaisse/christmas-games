import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // One row. Everything on screen is driven from here.
  game: defineTable({
    questionIndex: v.number(),
    revealed: v.boolean(),
  }),

  // One row per phone. The token lives in the phone's localStorage,
  // so a refresh or dropped wifi puts the player right back in.
  players: defineTable({
    token: v.string(),
    name: v.string(),
    score: v.number(),
    lastSeen: v.number(),
  }).index("by_token", ["token"]),

  answers: defineTable({
    playerId: v.id("players"),
    questionIndex: v.number(),
    choice: v.string(),
  })
    .index("by_question", ["questionIndex"])
    .index("by_player_question", ["playerId", "questionIndex"]),
});
