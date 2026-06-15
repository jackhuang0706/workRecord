import { useMemo } from 'react'
import type { DailyEntry } from '../types'
import { createId, formatDate, today, addDays } from '../types'

interface JournalViewProps {
  entries: DailyEntry[]
  selectedDate: string
  onSelectDate: (date: string) => void
  onUpdate: (entries: DailyEntry[]) => void
}

export default function JournalView({
  entries,
  selectedDate,
  onSelectDate,
  onUpdate,
}: JournalViewProps) {
  const currentEntry = useMemo(
    () => entries.find((e) => e.date === selectedDate),
    [entries, selectedDate],
  )

  const sortedEntries = useMemo(
    () => [...entries].sort((a, b) => b.date.localeCompare(a.date)),
    [entries],
  )

  function updateContent(content: string) {
    if (currentEntry) {
      onUpdate(
        entries.map((e) => (e.date === selectedDate ? { ...e, content } : e)),
      )
    } else if (content.trim()) {
      onUpdate([
        ...entries,
        { id: createId(), date: selectedDate, content },
      ])
    }
  }

  function deleteEntry(date: string) {
    onUpdate(entries.filter((e) => e.date !== date))
  }

  function goToDate(offset: number) {
    onSelectDate(addDays(selectedDate, offset))
  }

  const isToday = selectedDate === today()

  return (
    <div className="flex h-full">
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="border-b border-neutral-100 bg-white px-8 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-neutral-900">
                每日進度紀錄
              </h2>
              <p className="mt-0.5 text-sm text-neutral-400">
                {formatDate(selectedDate)}
                {isToday && (
                  <span className="ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-600">
                    今天
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <NavButton onClick={() => goToDate(-1)}>←</NavButton>
              {!isToday && (
                <button
                  type="button"
                  onClick={() => onSelectDate(today())}
                  className="rounded-md px-2 py-1 text-xs text-neutral-500 transition hover:bg-neutral-100"
                >
                  今天
                </button>
              )}
              <NavButton onClick={() => goToDate(1)}>→</NavButton>
            </div>
          </div>
        </header>

        <div className="flex flex-1 flex-col px-8 py-6">
          <textarea
            value={currentEntry?.content ?? ''}
            onChange={(e) => updateContent(e.target.value)}
            placeholder="記錄這門課今天的學習進度、心得或待辦..."
            className="min-h-[300px] flex-1 w-full rounded-lg border border-neutral-200 bg-white p-4 text-sm leading-relaxed text-neutral-800 outline-none transition placeholder:text-neutral-300 focus:border-neutral-400"
          />
          {currentEntry && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (confirm('確定刪除此日紀錄？')) deleteEntry(selectedDate)
                }}
                className="text-xs text-neutral-400 transition hover:text-red-500"
              >
                刪除這天的紀錄
              </button>
            </div>
          )}
        </div>
      </div>

      <aside className="w-56 shrink-0 overflow-y-auto border-l border-neutral-100 bg-neutral-50/50 px-3 py-5">
        <p className="mb-3 px-2 text-xs font-medium uppercase tracking-wider text-neutral-400">
          歷史紀錄
        </p>
        {sortedEntries.length === 0 ? (
          <p className="px-2 text-xs text-neutral-400">尚無紀錄</p>
        ) : (
          <ul className="space-y-0.5">
            {sortedEntries.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => onSelectDate(entry.date)}
                  className={`w-full rounded-md px-2 py-2 text-left transition ${
                    entry.date === selectedDate
                      ? 'bg-white shadow-sm'
                      : 'hover:bg-white/80'
                  }`}
                >
                  <span className="block text-xs font-medium text-neutral-700">
                    {entry.date === today() ? '今天' : formatDate(entry.date)}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-neutral-400">
                    {entry.content.slice(0, 40) || '（空白）'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  )
}

function NavButton({
  onClick,
  children,
}: {
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 transition hover:bg-neutral-100"
    >
      {children}
    </button>
  )
}
