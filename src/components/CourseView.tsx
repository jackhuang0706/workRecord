import type { Assignment, Course, CourseTab, Exam } from '../types'
import { createId, formatDate, daysUntil, urgencyLabel } from '../types'
import JournalView from './JournalView'

interface CourseViewProps {
  semesterName: string
  course: Course
  tab: CourseTab
  selectedDate: string
  onTabChange: (tab: CourseTab) => void
  onSelectDate: (date: string) => void
  onUpdate: (patch: Partial<Course>) => void
  onGoSemester: () => void
}

const TAB_LABELS: Record<CourseTab, string> = {
  assignments: '作業',
  exams: '考試',
  progress: '每日進度',
}

export default function CourseView({
  semesterName,
  course,
  tab,
  selectedDate,
  onTabChange,
  onSelectDate,
  onUpdate,
  onGoSemester,
}: CourseViewProps) {
  function addExam() {
    const exam: Exam = {
      id: createId(),
      title: '',
      date: '',
      note: '',
    }
    onUpdate({ exams: [...course.exams, exam] })
  }

  function updateExam(id: string, patch: Partial<Exam>) {
    onUpdate({
      exams: course.exams.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    })
  }

  function deleteExam(id: string) {
    onUpdate({ exams: course.exams.filter((e) => e.id !== id) })
  }

  function addAssignment() {
    const assignment: Assignment = {
      id: createId(),
      title: '',
      dueDate: '',
      done: false,
      note: '',
    }
    onUpdate({ assignments: [...course.assignments, assignment] })
  }

  function updateAssignment(id: string, patch: Partial<Assignment>) {
    onUpdate({
      assignments: course.assignments.map((a) =>
        a.id === id ? { ...a, ...patch } : a,
      ),
    })
  }

  function deleteAssignment(id: string) {
    onUpdate({ assignments: course.assignments.filter((a) => a.id !== id) })
  }

  const sortedExams = [...course.exams].sort((a, b) =>
    (a.date || '9999').localeCompare(b.date || '9999'),
  )
  const sortedAssignments = [...course.assignments].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    return (a.dueDate || '9999').localeCompare(b.dueDate || '9999')
  })

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="border-b border-neutral-100 bg-white px-8 py-6">
        <nav className="text-xs text-neutral-400">
          <button
            type="button"
            onClick={onGoSemester}
            className="transition hover:text-neutral-600"
          >
            首頁 / {semesterName}
          </button>
          <span> / {course.name}</span>
        </nav>

        <div className="mt-2 flex items-start gap-3">
          <span
            className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
            style={{ backgroundColor: course.color }}
          />
          <input
            type="text"
            value={course.name}
            onChange={(e) => onUpdate({ name: e.target.value })}
            placeholder="課程名稱"
            className="w-full bg-transparent text-xl font-semibold tracking-tight text-neutral-900 outline-none placeholder:text-neutral-300"
          />
        </div>

        <div className="mt-5 flex gap-1">
          {(Object.entries(TAB_LABELS) as [CourseTab, string][]).map(
            ([key, label]) => (
              <TabButton
                key={key}
                active={tab === key}
                count={
                  key === 'assignments'
                    ? course.assignments.length
                    : key === 'exams'
                      ? course.exams.length
                      : course.dailyEntries.length
                }
                onClick={() => onTabChange(key)}
              >
                {label}
              </TabButton>
            ),
          )}
        </div>
      </header>

      <div className="flex-1 overflow-hidden">
        {tab === 'progress' ? (
          <JournalView
            entries={course.dailyEntries}
            selectedDate={selectedDate}
            onSelectDate={onSelectDate}
            onUpdate={(entries) => onUpdate({ dailyEntries: entries })}
          />
        ) : (
          <div className="h-full overflow-y-auto px-8 py-6">
            {tab === 'exams' ? (
              <section>
                {sortedExams.length === 0 ? (
                  <EmptyHint text="尚無考試紀錄" />
                ) : (
                  <ul className="space-y-3">
                    {sortedExams.map((exam) => (
                      <ExamCard
                        key={exam.id}
                        exam={exam}
                        onUpdate={(patch) => updateExam(exam.id, patch)}
                        onDelete={() => deleteExam(exam.id)}
                      />
                    ))}
                  </ul>
                )}
                <AddButton onClick={addExam}>新增考試</AddButton>
              </section>
            ) : (
              <section>
                {sortedAssignments.length === 0 ? (
                  <EmptyHint text="尚無作業紀錄" />
                ) : (
                  <ul className="space-y-3">
                    {sortedAssignments.map((assignment) => (
                      <AssignmentCard
                        key={assignment.id}
                        assignment={assignment}
                        onUpdate={(patch) => updateAssignment(assignment.id, patch)}
                        onDelete={() => deleteAssignment(assignment.id)}
                      />
                    ))}
                  </ul>
                )}
                <AddButton onClick={addAssignment}>新增作業</AddButton>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function TabButton({
  active,
  count,
  onClick,
  children,
}: {
  active: boolean
  count: number
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-3 py-1.5 text-sm transition ${
        active
          ? 'bg-neutral-900 font-medium text-white'
          : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700'
      }`}
    >
      {children}
      {count > 0 && (
        <span
          className={`ml-1.5 text-xs ${active ? 'text-neutral-400' : 'text-neutral-300'}`}
        >
          {count}
        </span>
      )}
    </button>
  )
}

function ExamCard({
  exam,
  onUpdate,
  onDelete,
}: {
  exam: Exam
  onUpdate: (patch: Partial<Exam>) => void
  onDelete: () => void
}) {
  const days = daysUntil(exam.date)
  const urgency = urgencyLabel(days)

  return (
    <li className="rounded-lg border border-neutral-200 bg-white p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <input
            type="text"
            value={exam.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="考試名稱（例：期中考）"
            className="w-full bg-transparent text-sm font-medium text-neutral-900 outline-none placeholder:text-neutral-300"
          />
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="date"
              value={exam.date}
              onChange={(e) => onUpdate({ date: e.target.value })}
              className="rounded border border-neutral-200 px-2 py-1 text-xs text-neutral-600 outline-none focus:border-neutral-400"
            />
            {exam.date && (
              <span className="text-xs text-neutral-400">{formatDate(exam.date)}</span>
            )}
            {urgency && <UrgencyBadge days={days} label={urgency} />}
          </div>
          <textarea
            value={exam.note}
            onChange={(e) => onUpdate({ note: e.target.value })}
            placeholder="備註..."
            rows={2}
            className="w-full bg-transparent text-xs text-neutral-600 outline-none placeholder:text-neutral-300"
          />
        </div>
        <DeleteButton onClick={onDelete} />
      </div>
    </li>
  )
}

function AssignmentCard({
  assignment,
  onUpdate,
  onDelete,
}: {
  assignment: Assignment
  onUpdate: (patch: Partial<Assignment>) => void
  onDelete: () => void
}) {
  const days = daysUntil(assignment.dueDate)
  const urgency = urgencyLabel(days)

  return (
    <li
      className={`rounded-lg border bg-white p-4 transition ${
        assignment.done ? 'border-neutral-100 opacity-60' : 'border-neutral-200'
      }`}
    >
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={assignment.done}
          onChange={(e) => onUpdate({ done: e.target.checked })}
          className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-neutral-300 accent-neutral-900"
        />
        <div className="min-w-0 flex-1 space-y-2">
          <input
            type="text"
            value={assignment.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="作業名稱"
            className={`w-full bg-transparent text-sm font-medium outline-none placeholder:text-neutral-300 ${
              assignment.done ? 'text-neutral-400 line-through' : 'text-neutral-900'
            }`}
          />
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="date"
              value={assignment.dueDate}
              onChange={(e) => onUpdate({ dueDate: e.target.value })}
              className="rounded border border-neutral-200 px-2 py-1 text-xs text-neutral-600 outline-none focus:border-neutral-400"
            />
            {assignment.dueDate && (
              <span className="text-xs text-neutral-400">
                {formatDate(assignment.dueDate)}
              </span>
            )}
            {!assignment.done && urgency && (
              <UrgencyBadge days={days} label={urgency} />
            )}
          </div>
          <textarea
            value={assignment.note}
            onChange={(e) => onUpdate({ note: e.target.value })}
            placeholder="備註..."
            rows={2}
            className="w-full bg-transparent text-xs text-neutral-600 outline-none placeholder:text-neutral-300"
          />
        </div>
        <DeleteButton onClick={onDelete} />
      </div>
    </li>
  )
}

function UrgencyBadge({ days, label }: { days: number | null; label: string }) {
  const style =
    days !== null && days < 0
      ? 'bg-red-50 text-red-600'
      : days === 0
        ? 'bg-orange-50 text-orange-600'
        : days !== null && days <= 3
          ? 'bg-amber-50 text-amber-600'
          : 'bg-neutral-100 text-neutral-500'

  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>
      {label}
    </span>
  )
}

function DeleteButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 rounded p-1 text-xs text-neutral-300 transition hover:text-red-400"
      title="刪除"
    >
      ✕
    </button>
  )
}

function EmptyHint({ text }: { text: string }) {
  return <p className="mb-4 text-sm text-neutral-400">{text}</p>
}

function AddButton({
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
      className="mt-4 flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-neutral-200 py-2.5 text-sm text-neutral-400 transition hover:border-neutral-300 hover:text-neutral-600"
    >
      + {children}
    </button>
  )
}
