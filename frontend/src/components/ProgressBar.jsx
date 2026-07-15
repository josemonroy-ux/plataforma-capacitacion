import { useState, useEffect, useRef } from 'react';

export default function ProgressBar({ percentage, total, completed }) {
  const [displayPercentage, setDisplayPercentage] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const prevPercentageRef = useRef(0);

  // Animate the percentage counter
  useEffect(() => {
    const start = prevPercentageRef.current;
    const end = percentage;
    const duration = 800;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (end - start) * eased;

      setDisplayPercentage(Math.round(current));

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        prevPercentageRef.current = end;
        if (end >= 100) {
          setIsComplete(true);
          setTimeout(() => setIsComplete(false), 2000);
        }
      }
    };

    requestAnimationFrame(animate);
  }, [percentage]);

  const getMotivationalText = () => {
    if (percentage >= 100) return '🎉 ¡Felicidades! Has completado toda tu capacitación';
    if (percentage >= 75) return '🔥 ¡Casi lo logras! Solo un poco más';
    if (percentage >= 50) return '💪 ¡Vas a la mitad! Sigue así';
    if (percentage >= 25) return '🚀 ¡Buen comienzo! Continúa avanzando';
    return '✨ ¡Comienza tu camino de aprendizaje!';
  };

  const getGradient = () => {
    if (percentage >= 100) return 'linear-gradient(90deg, #10b981, #059669)';
    if (percentage >= 75) return 'linear-gradient(90deg, var(--brand-blue), var(--brand-purple), var(--brand-orange))';
    if (percentage >= 50) return 'linear-gradient(90deg, var(--brand-blue), var(--brand-purple))';
    return 'linear-gradient(90deg, var(--brand-blue), var(--brand-blue))';
  };

  return (
    <div className={`glass p-6 mb-8 bg-white border border-slate-200/80 shadow-md ${isComplete ? 'animate-celebration' : ''}`}>
      {/* Header Row */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Tu Progreso</h2>
          <p className="text-sm text-slate-500 mt-1">{getMotivationalText()}</p>
        </div>
        <div className="text-right">
          <span
            className="text-4xl font-extrabold bg-clip-text text-transparent"
            style={{ backgroundImage: getGradient() }}
          >
            {displayPercentage}%
          </span>
          <p className="text-xs text-slate-400 mt-1 font-semibold">
            {completed} de {total} cursos
          </p>
        </div>
      </div>

      {/* Progress Track */}
      <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden">
        {/* Filled Bar */}
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${Math.max(displayPercentage, 2)}%`,
            background: getGradient(),
            boxShadow: percentage > 0 ? '0 1px 10px rgba(29, 42, 135, 0.15)' : 'none',
          }}
        >
          {/* Shimmer overlay */}
          {percentage > 0 && percentage < 100 && (
            <div className="absolute inset-0 progress-shimmer rounded-full" />
          )}
        </div>

        {/* Milestone Markers */}
        {[25, 50, 75].map((milestone) => (
          <div
            key={milestone}
            className="absolute top-1/2 -translate-y-1/2 w-1.5 h-3 rounded-full transition-colors duration-300"
            style={{
              left: `${milestone}%`,
              background: percentage >= milestone ? 'rgba(255,255,255,0.6)' : 'rgba(15,23,42,0.1)',
            }}
          />
        ))}
      </div>

      {/* Milestone Labels */}
      <div className="flex justify-between mt-2 px-1">
        {[
          { pct: 0, label: 'Inicio' },
          { pct: 25, label: '25%' },
          { pct: 50, label: 'Mitad' },
          { pct: 75, label: '75%' },
          { pct: 100, label: '🏆' },
        ].map((m) => (
          <span
            key={m.pct}
            className={`text-xs font-semibold transition-colors duration-300 ${
              percentage >= m.pct ? 'text-[var(--brand-blue)]' : 'text-slate-400'
            }`}
          >
            {m.label}
          </span>
        ))}
      </div>

      {/* Confetti particles on 100% */}
      {isComplete && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                left: `${10 + Math.random() * 80}%`,
                top: `${10 + Math.random() * 80}%`,
                background: ['#1d2a87', '#631671', '#f25f22', '#e34b31', '#38ef7d'][i % 5],
                animation: `confettiBurst ${0.5 + Math.random() * 0.5}s ease-out ${Math.random() * 0.3}s forwards`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
