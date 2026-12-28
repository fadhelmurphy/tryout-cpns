export type Subtest = 'TWK' | 'TIU' | 'TKP' | 'SKB'
export type Key = 'A' | 'B' | 'C' | 'D' | 'E'
export type Question = {
  id: string; subtest: Subtest; topic: string; question: string; svg?: string
  options: { key: Key; text: string; score: number }[]; answer: Key; ref?: string; sumber?: string
  explanation: { concept: string; steps: string[]; perOption: Record<Key, string>; shortcut: string; trap: string }
}
export type Pack = { date: string; type: 'harian' | 'simulasi' | 'skb'; questions: Question[] }
export type Answers = Record<string, Key>
