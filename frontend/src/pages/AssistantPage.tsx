import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Send, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { formatInr } from '@/lib/utils';
import { Badge, Button, Card } from '@/components/ui/primitives';

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
  mode?: 'llm' | 'deterministic_fallback';
  referencedProducts?: Array<{
    id: string;
    title: string;
    variant: string;
    lowestPrice: number | null;
    bestRetailer: string | null;
  }>;
}

const PROMPTS = [
  'Which platform has the cheapest iPhone?',
  'Compare MacBook Air M4 prices across stores.',
  'Is Sony WH-1000XM5 worth buying at its current price?',
  'Show me the cheapest Nothing Phone 3 option.',
];

export function AssistantPage() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      content:
        'Welcome to BuyWise AI Shopping Assistant. Ask me to compare deals, identify the lowest verified price, or analyze value across Amazon India, Flipkart, Myntra, Croma, Reliance Digital, and Tata CLiQ.',
    },
  ]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const next: ChatMsg[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(next);
    setInput('');
    setLoading(true);

    try {
      const res = await api.sendChat({
        message: trimmed,
        conversationId,
        history: next.map((m) => ({ role: m.role, content: m.content })),
      });
      setConversationId(res.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.reply,
          mode: res.mode,
          referencedProducts: res.referencedProducts,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            err instanceof Error
              ? `Error: ${err.message}`
              : 'AI service unavailable. Please try again later.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-brand-primary" />
            BuyWise AI Shopping Assistant
          </h1>
          <p className="text-sm text-ink-muted">
            Grounded strictly in retrieved BuyWise product listings — zero fabricated prices.
          </p>
        </div>
        <Badge tone="primary">Backend-Secured AI</Badge>
      </div>

      <Card className="flex h-[65dvh] flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={msg.role === 'user' ? 'flex justify-end' : 'flex flex-col items-start gap-2'}>
              <div
                className={
                  msg.role === 'user'
                    ? 'max-w-[82%] rounded-2xl rounded-br-sm bg-brand-primary px-4 py-3 text-sm text-white whitespace-pre-wrap'
                    : 'max-w-[88%] rounded-2xl rounded-bl-sm border border-surface-border bg-surface-elevated px-4 py-3 text-sm text-ink-primary whitespace-pre-wrap leading-relaxed'
                }
              >
                {msg.content}
              </div>

              {msg.referencedProducts && msg.referencedProducts.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {msg.referencedProducts.map((rp) => (
                    <Link
                      key={rp.id}
                      to={`/product/${encodeURIComponent(rp.id)}`}
                      className="rounded-xl border border-surface-border bg-surface-card px-3 py-1.5 text-xs hover:border-brand-primary/40 transition-colors"
                    >
                      <span className="font-semibold text-ink-primary">{rp.title}</span>{' '}
                      <span className="text-brand-primary font-bold">
                        {formatInr(rp.lowestPrice)}
                      </span>{' '}
                      <span className="text-ink-muted">({rp.bestRetailer})</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
              Checking retailer listings...
            </div>
          )}
        </div>

        <div className="border-t border-surface-border px-4 py-2.5 flex flex-wrap gap-1.5 bg-surface-elevated/40">
          {PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void send(q)}
              className="rounded-full border border-surface-border bg-surface-card px-3 py-1 text-xs text-ink-muted hover:border-brand-primary/40 hover:text-brand-primary"
            >
              {q}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="border-t border-surface-border p-3 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask BuyWise AI anything about deals, laptops, phones, or prices..."
            className="flex-1 rounded-xl border border-surface-border bg-surface-bg px-4 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-brand-primary focus:outline-none"
          />
          <Button type="submit" disabled={loading || !input.trim()}>
            <Send className="h-4 w-4" />
            Send
          </Button>
        </form>
      </Card>
    </div>
  );
}
