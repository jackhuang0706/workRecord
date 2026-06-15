import type { Semester } from '../types'
import { countUpcoming } from '../types'

interface HomeViewProps {
  semesters: Semester[]
  onAddSemester: () => void
  onOpenSemester: (id: string) => void
}

export default function HomeView({
  semesters,
  onAddSemester,
  onOpenSemester,
}: HomeViewProps) {
  return (
    <div className="flex h-full flex-col overflow-y-auto px-8 py-10">
      <header className="mb-10">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
          首頁
        </h1>
        <p className="mt-2 max-w-lg text-sm text-neutral-500">
          以學期為單位管理課程，每門課程可分別紀錄作業、考試與每日進度。
        </p>
      </header>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-medium text-neutral-700">所有學期</h2>
        <button
          type="button"
          onClick={onAddSemester}
          className="rounded-lg bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-neutral-700"
        >
          新增學期
        </button>
      </div>

      {semesters.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-neutral-200 py-16 text-center">
          <p className="text-sm text-neutral-400">尚無學期，點擊上方按鈕開始</p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {semesters.map((semester) => {
            const courseCount = semester.courses.length
            const pending = semester.courses.reduce(
              (sum, c) => sum + countUpcoming(c),
              0,
            )

            return (
              <li key={semester.id}>
                <button
                  type="button"
                  onClick={() => onOpenSemester(semester.id)}
                  className="flex w-full flex-col rounded-xl border border-neutral-200 bg-white p-5 text-left transition hover:border-neutral-300 hover:shadow-sm"
                >
                  <span className="text-base font-medium text-neutral-900">
                    {semester.name}
                  </span>
                  <span className="mt-2 text-xs text-neutral-400">
                    {courseCount} 門課程
                    {pending > 0 && ` · ${pending} 項待辦`}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
