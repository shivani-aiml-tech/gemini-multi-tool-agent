import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import readlineSync from 'readline-sync';
import { availableTools, toolDeclarations } from './tools.js';

if (!process.env.GEMINI_API_KEY) {
  console.error('Error: GEMINI_API_KEY is missing. Add it to your .env file.');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const History = [];

async function runAgent(userProblem) {
  History.push({
    role: 'user',
    parts: [{ text: userProblem }]
  });

  while (true) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: History,
        config: {
          systemInstruction:
            'You are a helpful assistant with access to tools for math (sum, prime) and live cryptocurrency prices. Use tools whenever accurate or live data is needed. Reply clearly and concisely in the same language the user uses.',
          tools: [{ functionDeclarations: toolDeclarations }]
        }
      });

      const functionCalls = response.functionCalls || [];

      if (functionCalls.length > 0) {
        const modelContent = response.candidates?.[0]?.content;
        if (modelContent) {
          History.push(modelContent);
        } else {
          History.push({
            role: 'model',
            parts: functionCalls.map((fc) => ({ functionCall: fc }))
          });
        }

        const responseParts = [];
        for (const call of functionCalls) {
          const { name, args, id } = call;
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

        History.push({
          role: 'user',
          parts: responseParts
        });
      } else {
        const modelContent = response.candidates?.[0]?.content;
        const replyText = response.text || '';

        if (modelContent) {
          History.push(modelContent);
        } else {
          History.push({
            role: 'model',
            parts: [{ text: replyText }]
          });
        }

        console.log('\n' + replyText + '\n');
        break;
      }
    } catch (error) {
      console.error('\nError during agent execution:', error.message || error);
      History.pop();
      break;
    }
  }
}

async function main() {
  console.log('AI Agent ready. Type "exit" or "quit" to stop.\n');

  while (true) {
    const userProblem = readlineSync.question('Ask me anything: ');
    const trimmed = userProblem.trim();

    if (!trimmed) continue;
    if (trimmed.toLowerCase() === 'exit' || trimmed.toLowerCase() === 'quit') {
      console.log('Goodbye!');
      break;
    }

    await runAgent(trimmed);
  }
}

main();