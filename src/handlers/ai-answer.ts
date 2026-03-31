import { askDeepSeek } from "../services/ai";
import { BotContext } from "../types/bot-types";
import { markdownToHtml } from "./../lib/formatMarkdown";

export async function AiAnswerHandler(
  ctx: BotContext,
  next: () => Promise<void>,
) {
  const message = ctx.message?.text;

  if (!ctx.session.waitingForAI) {
    return next();
  }

  if (!message) {
    return next();
  }

  ctx.session.waitingForAI = false;

  const thinkingMessage = await ctx.reply("I'm thinking...🤔");

  const safeDelete = () =>
    ctx.api.deleteMessage(ctx.chat!.id, thinkingMessage.message_id);

  try {
    const response = await askDeepSeek(message);
    await ctx.reply(markdownToHtml(response), { parse_mode: "HTML" });
  } catch (error) {
    console.error(error);
    await ctx.reply("Something went wrong. Please try again later.");
  } finally {
    await safeDelete();
  }
}
