import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { AiError, getAiProvider } from '@/services/ai';
import { persistStorage, STORAGE_KEYS } from '@/services/storage';
import { reportError, toErrorMessage } from '@/utils/errors';

import { buildContextJson, loadAssistantData } from './context';
import { answerLocally } from './local-answers';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  /** local = calculated on the phone, ai = model answer, error = failure notice. */
  source?: 'local' | 'ai' | 'error';
  createdAt: string;
}

interface AssistantState {
  messages: ChatMessage[];
  pending: boolean;
  send: (question: string) => Promise<void>;
  clear: () => void;
}

const MAX_MESSAGES = 60;
let seq = 0;
const message = (role: ChatMessage['role'], text: string, source?: ChatMessage['source']): ChatMessage => ({
  id: `${Date.now()}-${seq++}`,
  role,
  text,
  source,
  createdAt: new Date().toISOString(),
});

const NO_AI_REPLY =
  'Open questions like meal ideas need AI. Add your Gemini API key in Profile → AI settings.\n\nWithout AI I can still answer from your diary, for example:\n• How much protein have I consumed today?\n• How many calories can I consume today?\n• How many calories are in 150g rice?';

export const useAssistantStore = create<AssistantState>()(
  persist(
    (set, get) => ({
      messages: [],
      pending: false,
      clear: () => set({ messages: [] }),
      send: async (raw) => {
        const question = raw.trim();
        if (!question || get().pending) return;
        const history = get().messages.filter((m) => m.source !== 'error').slice(-8);
        const push = (m: ChatMessage) => set((s) => ({ messages: [...s.messages, m].slice(-MAX_MESSAGES) }));
        push(message('user', question));
        set({ pending: true });
        try {
          const data = await loadAssistantData();
          if (!data) throw new Error('Set up your profile first.');
          const local = answerLocally(question, data);
          if (local) {
            push(message('assistant', local, 'local'));
            return;
          }
          const provider = await getAiProvider();
          const answer = await provider.chat({
            context: buildContextJson(data),
            history: history.map((m) => ({ role: m.role, text: m.text })),
            question,
          });
          push(message('assistant', answer, 'ai'));
        } catch (error) {
          if (error instanceof AiError && error.code === 'not_configured') {
            push(message('assistant', NO_AI_REPLY, 'local'));
          } else {
            reportError(error, 'Assistant');
            push(message('assistant', toErrorMessage(error), 'error'));
          }
        } finally {
          set({ pending: false });
        }
      },
    }),
    {
      name: STORAGE_KEYS.assistant,
      storage: persistStorage,
      version: 1,
      partialize: ({ messages }) => ({ messages }),
    },
  ),
);
