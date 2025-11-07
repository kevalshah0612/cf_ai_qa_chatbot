import { Hono } from 'hono';
import { cors } from 'hono/cors';

interface Env {
  AI: Ai;
  DB: D1Database;
  CHAT_HISTORY_LIMIT: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const app = new Hono<{ Bindings: Env }>();
app.use('/*', cors());

app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.post('/api/chat', async (c) => {
  const env = c.env;
  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body." }, 400);
  }
  const { message, userId } = body;
  if (!message || !userId) return c.json({ error: 'Missing message or userId' }, 400);

  try {
    await env.DB.prepare('SELECT 1 FROM chat_history LIMIT 1').all().catch(async () => {
      await env.DB.prepare(`CREATE TABLE IF NOT EXISTS chat_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
        message TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )`).run();
    });

    const historyResult = await env.DB.prepare(
      `SELECT role, message FROM chat_history
       WHERE user_id = ?
       ORDER BY timestamp DESC
       LIMIT ?`
    ).bind(userId, parseInt(env.CHAT_HISTORY_LIMIT || '50')).all();

    const messages: Message[] = (historyResult.results as any[] ?? [])
      .reverse()
      .map((row: any) => ({ role: row.role, content: row.message }));

    messages.push({ role: 'user', content: message });

    let assistantMessage: string;
    try {
      const response: any = await env.AI.run('@cf/meta/llama-3.1-8b-instruct' as any, {
        messages,
      });

      assistantMessage = response?.response || 'I could not generate a response.';
      
    } catch (aiError) {
      console.error('AI Error:', aiError);
      assistantMessage = "AI backend error: " +
        (typeof aiError === 'object' && aiError && 'message' in aiError
          ? String((aiError as { message?: string }).message)
          : String(aiError));
    }

    await env.DB.prepare(
      'INSERT INTO chat_history (user_id, role, message) VALUES (?, ?, ?)'
    ).bind(userId, 'user', message).run();

    await env.DB.prepare(
      'INSERT INTO chat_history (user_id, role, message) VALUES (?, ?, ?)'
    ).bind(userId, 'assistant', assistantMessage).run();

    return c.json({ message: assistantMessage, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error('Server Error:', error);
    return c.json({
      error: 'Server Error - debug: ' +
        (typeof error === 'object' && error && 'message' in error
          ? String((error as { message?: string }).message)
          : String(error)),
      details: typeof error === 'object' ? JSON.stringify(error) : String(error)
    }, 500);
  }
});

app.get('/api/history/:userId', async (c) => {
  const { userId } = c.req.param();
  try {
    const result = await c.env.DB.prepare(
      `SELECT role, message, timestamp FROM chat_history
       WHERE user_id = ?
       ORDER BY timestamp DESC
       LIMIT 20`
    ).bind(userId).all();
    return c.json({ history: (result.results ?? []).reverse() });
  } catch (error) {
    return c.json({
      error: "Server error fetching history: " +
        (typeof error === 'object' && error && 'message' in error
          ? String((error as { message?: string }).message)
          : String(error))
    }, 500);
  }
});

app.delete('/api/history/:userId', async (c) => {
  const { userId } = c.req.param();
  try {
    await c.env.DB.prepare(
      'DELETE FROM chat_history WHERE user_id = ?'
    ).bind(userId).run();
    return c.json({ success: true, message: 'History cleared' });
  } catch (error) {
    return c.json({
      error: "Failed to clear history: " +
        (typeof error === 'object' && error && 'message' in error
          ? String((error as { message?: string }).message)
          : String(error))
    }, 500);
  }
});

export default app;
