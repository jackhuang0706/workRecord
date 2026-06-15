import type { CourseTab, Semester } from '../types'
import { countUpcoming } from '../types'

interface SemesterViewProps {
  semester: Semester
  onUpdateName: (name: string) => void
  onAddCourse: () => void
  onOpenCourse: (courseId: string, tab: CourseTab) => void
  onDeleteCourse: (courseId: string) => void
}

export default function SemesterView({
  semester,
  onUpdateName,
  onAddCourse,
  onOpenCourse,
  onDeleteCourse,
}: SemesterViewProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="border-b border-neutral-100 bg-white px-8 py-6">
        <p className="text-xs text-neutral-400">首頁 / 學期</p>
        <input
          type="text"
          value={semester.name}
          onChange={(e) => onUpdateName(e.target.value)}
          placeholder="學期名稱（例：114-1）"
          className="mt-1 w-full max-w-md bg-transparent text-xl font-semibold tracking-tight text-neutral-900 outline-none placeholder:text-neutral-300"
        />
        <p className="mt-1 text-sm text-neutral-400">
          {semester.courses.length} 門課程
        </p>
      </header>

      <div className="flex-1 overflow-y-auto px-8 py-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-medium text-neutral-700">課程列表</h2>
          <button
            type="button"
            onClick={onAddCourse}
            className="rounded-lg border border-neutral-200 px-3 py-1.5 text-sm text-neutral-600 transition hover:bg-neutral-50"
          >
            新增課程
          </button>
        </div>

        {semester.courses.length === 0 ? (
          <p className="text-sm text-neutral-400">尚無課程，點擊上方按鈕新增</p>
        ) : (
          <ul className="space-y-3">
            {semester.courses.map((course) => {
              const pending = countUpcoming(course)

              return (
                <li
                  key={course.id}
                  className="rounded-xl border border-neutral-200 bg-white p-5"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: course.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-medium text-neutral-900">{course.name}</h3>
                      <p className="mt-0.5 text-xs text-neutral-400">
                        {course.assignments.length} 作業 · {course.exams.length} 考試
                        · {course.dailyEntries.length} 進度紀錄
                        {pending > 0 && ` · ${pending} 項待辦`}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <NavChip
                          label="作業"
                          onClick={() => onOpenCourse(course.id, 'assignments')}
                        />
                        <NavChip
                          label="考試"
                          onClick={() => onOpenCourse(course.id, 'exams')}
                        />
                        <NavChip
                          label="每日進度"
                          onClick={() => onOpenCourse(course.id, 'progress')}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`確定刪除「${course.name}」？`)) {
                          onDeleteCourse(course.id)
                        }
                      }}
                      className="shrink-0 text-xs text-neutral-300 transition hover:text-red-400"
                    >
                      刪除
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

function NavChip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-md bg-neutral-100 px-2.5 py-1 text-xs text-neutral-600 transition hover:bg-neutral-200"
    >
      {label}
    </button>
  )
}
