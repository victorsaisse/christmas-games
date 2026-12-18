import { v } from "convex/values";
import { mutation, query, type MutationCtx } from "./_generated/server";
import { QUESTIONS } from "./questions";

async function getOrCreateGame(ctx: MutationCtx) {
  const game = await ctx.db.query("game").first();
  if (game) return game;
  const id = await ctx.db.insert("game", { questionIndex: 0, revealed: false });
  return (await ctx.db.get(id))!;
}

// ---------- reads (live on every screen) ----------

export const state = query({
  args: {},
  handler: async (ctx) => {
    const game = (await ctx.db.query("game").first()) ?? { questionIndex: 0, revealed: false };
    const q = QUESTIONS[game.questionIndex] ?? null;
    const players = await ctx.db.query("players").collect();
    const answers = await ctx.db
      .query("answers")
      .withIndex("by_question", (a) => a.eq("questionIndex", game.questionIndex))
      .collect();
    return {
      questionIndex: game.questionIndex,
      total: QUESTIONS.length,
      revealed: game.revealed,
      question: q && { text: q.text, choices: q.choices, answer: game.revealed ? q.answer : null },
      players: players
        .map((p) => ({
          id: p._id,
          name: p.name,
          score: p.score,
          online: Date.now() - p.lastSeen < 30_000,
          answered: answers.some((a) => a.playerId === p._id),
        }))
        .sort((a, b) => b.score - a.score),
    };
  },
});

export const me = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const player = await ctx.db
      .query("players")
      .withIndex("by_token", (q) => q.eq("token", token))
      .unique();
    if (!player) return null;
    const game = await ctx.db.query("game").first();
    const answer = await ctx.db
      .query("answers")
      .withIndex("by_player_question", (q) =>
        q.eq("playerId", player._id).eq("questionIndex", game?.questionIndex ?? 0),
      )
      .unique();
    return { name: player.name, score: player.score, choice: answer?.choice ?? null };
  },
});

// ---------- phone ----------

export const join = mutation({
  args: { token: v.string(), name: v.string() },
  handler: async (ctx, { token, name }) => {
    const clean = name.trim().slice(0, 30);
    if (!clean) throw new Error("Type your name");
    const existing = await ctx.db
      .query("players")
      .withIndex("by_token", (q) => q.eq("token", token))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { name: clean, lastSeen: Date.now() });
      return;
    }
    await ctx.db.insert("players", { token, name: clean, score: 0, lastSeen: Date.now() });
  },
});

// Phones call this every ~10s so the TV can show who is online.
export const heartbeat = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const p = await ctx.db
      .query("players")
      .withIndex("by_token", (q) => q.eq("token", token))
      .unique();
    if (p) await ctx.db.patch(p._id, { lastSeen: Date.now() });
  },
});

export const answer = mutation({
  args: { token: v.string(), choice: v.string() },
  handler: async (ctx, { token, choice }) => {
    const game = await getOrCreateGame(ctx);
    if (game.revealed) return;
    const p = await ctx.db
      .query("players")
      .withIndex("by_token", (q) => q.eq("token", token))
      .unique();
    if (!p) throw new Error("Join first");
    const prev = await ctx.db
      .query("answers")
      .withIndex("by_player_question", (q) =>
        q.eq("playerId", p._id).eq("questionIndex", game.questionIndex),
      )
      .unique();
    if (prev) await ctx.db.patch(prev._id, { choice });
    else await ctx.db.insert("answers", { playerId: p._id, questionIndex: game.questionIndex, choice });
  },
});

// ---------- host ----------

export const reveal = mutation({
  args: {},
  handler: async (ctx) => {
    const game = await getOrCreateGame(ctx);
    if (game.revealed) return;
    const q = QUESTIONS[game.questionIndex];
    if (!q) return;
    const answers = await ctx.db
      .query("answers")
      .withIndex("by_question", (a) => a.eq("questionIndex", game.questionIndex))
      .collect();
    for (const a of answers) {
      if (a.choice !== q.answer) continue;
      const p = await ctx.db.get(a.playerId);
      if (p) await ctx.db.patch(p._id, { score: p.score + 1 });
    }
    await ctx.db.patch(game._id, { revealed: true });
  },
});

export const next = mutation({
  args: {},
  handler: async (ctx) => {
    const game = await getOrCreateGame(ctx);
    await ctx.db.patch(game._id, {
      questionIndex: Math.min(game.questionIndex + 1, QUESTIONS.length),
      revealed: false,
    });
  },
});

export const reset = mutation({
  args: {},
  handler: async (ctx) => {
    for (const t of ["game", "players", "answers"] as const) {
      for (const row of await ctx.db.query(t).collect()) await ctx.db.delete(row._id);
    }
  },
});
