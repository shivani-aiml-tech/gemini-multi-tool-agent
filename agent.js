import { GoogleGenAI } from '@google/genai';
import { availableTools, toolDeclarations } from './tools.js';

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is missing. Add it to your .env or environment variables.');
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_INSTRUCTION =
  'You are a helpful assistant with access to tools for addition (sum), prime checking (prime), and live cryptocurrency prices (getCryptoPrice). ' +
  'ONLY call a tool when the user explicitly asks for that exact operation (for example, do NOT call sum for multiplication, subtraction, or division). ' +
  'Reply clearly and concisely in plain text without LaTeX or dollar-sign math formatting, using the same language the user uses.';

export function createAgentSession() {
  const history = [];

  async function sendMessage(userProblem) {
    history.push({
      role: 'user',
      parts: [{ text: userProblem }]
    });

    const toolsUsed = [];

    while (true) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: history,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: [{ functionDeclarations: toolDeclarations }]
          }
        });

        const functionCalls = response.functionCalls || [];

        if (functionCalls.length > 0) {
          const modelContent = response.candidates?.[0]?.content;
          if (modelContent) {
            history.push(modelContent);
          } else {
            history.push({
              role: 'model',
              parts: functionCalls.map((fc) => ({ functionCall: fc }))
            });
          }

          const responseParts = [];
          for (const call of functionCalls) {
            const { name, args, id } = call;
            if (!toolsUsed.includes(name)) {
              toolsUsed.push(name);
            }

            const funCall = availableTools[name];
            const result = !funCall
              ? { error: `Unknown tool "${name}"` }
              : await funCall(args || {});

            responseParts.push({
              functionResponse: {
                ...(id ? { id } : {}),
                name,
                response: { result }
              }
            });
          }

          history.push({
            role: 'user',
            parts: responseParts
          });
        } else {
          const modelContent = response.candidates?.[0]?.content;
          const replyText = response.text || '';

          if (modelContent) {
            history.push(modelContent);
          } else {
            history.push({
              role: 'model',
              parts: [{ text: replyText }]
            });
          }

          return { reply: replyText, toolsUsed };
        }
      } catch (error) {
        history.pop();
        throw error;
      }
    }
  }

  return { sendMessage };
}