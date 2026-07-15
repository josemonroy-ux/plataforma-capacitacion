import { useState } from 'react';

export default function CourseAccordion({ course, onToggleComplete, isUpdating }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleCheckboxChange = (e) => {
    e.stopPropagation();
    onToggleComplete(course.progress_id, !course.completed);
  };

  return (
    <div
      className={`glass-card overflow-hidden transition-all duration-300 bg-white border border-slate-200 ${
        course.completed ? 'border-l-4 border-l-emerald-500' : 'border-l-4 border-l-[var(--brand-blue)]'
      }`}
      style={{ animationDelay: `${course.course_id * 50}ms` }}
    >
      {/* Accordion Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-4 p-5 text-left group"
        id={`accordion-header-${course.progress_id}`}
        aria-expanded={isOpen}
      >
        {/* Custom Checkbox */}
        <label
          className="custom-checkbox flex-shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={course.completed}
            onChange={handleCheckboxChange}
            disabled={isUpdating}
            id={`checkbox-${course.progress_id}`}
          />
          <span className="checkmark" />
        </label>

        {/* Course Title */}
        <div className="flex-1 min-w-0">
          <h3
            className={`font-semibold text-base transition-all duration-300 ${
              course.completed
                ? 'text-slate-400 line-through decoration-emerald-500/50'
                : 'text-slate-800 group-hover:text-[var(--brand-blue)]'
            }`}
          >
            {course.title}
          </h3>
          {course.completed && course.completed_at && (
            <p className="text-xs text-emerald-600 mt-1">
              ✓ Completado el {new Date(course.completed_at).toLocaleDateString('es-MX', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </p>
          )}
        </div>

        {/* Status Badge */}
        <span
          className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold transition-all duration-300 ${
            course.completed
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-blue-50 text-[var(--brand-blue)] border border-blue-200'
          }`}
        >
          {course.completed ? 'Completado' : 'Pendiente'}
        </span>

        {/* Chevron */}
        <svg
          className={`w-5 h-5 text-slate-400 transition-transform duration-300 flex-shrink-0 group-hover:text-slate-600 ${
            isOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Accordion Content */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-5 pb-5 pt-0 border-t border-slate-100">
          <div className="pt-4">
            {/* Description */}
            {course.description && (
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                {course.description}
              </p>
            )}

            {/* Course Link */}
            {course.url && (
              <a
                href={course.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold
                           transition-all duration-200 group/link shadow-sm hover:shadow ${
                             course.course_type === 'evaluacion'
                               ? 'bg-amber-500 hover:bg-amber-600 text-white'
                               : 'bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-red)] text-white'
                           }`}
                id={`course-link-${course.progress_id}`}
              >
                {course.course_type === 'evaluacion' ? (
                  <svg
                    className="w-4 h-4 transition-transform duration-200 group-hover/link:scale-110"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-4 h-4 transition-transform duration-200 group-hover/link:translate-x-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                    />
                  </svg>
                )}
                {course.course_type === 'evaluacion' ? 'Iniciar Evaluación' : 'Iniciar Curso'}
                <svg
                  className="w-3 h-3 transition-transform duration-200 group-hover/link:translate-x-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      {isUpdating && (
        <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] flex items-center justify-center rounded-xl">
          <div className="w-5 h-5 border-2 border-[var(--brand-blue)] border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
