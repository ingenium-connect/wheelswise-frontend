type Props = {
  step?: number;
  totalSteps?: number;
  title: string;
  subtitle?: string;
};

export default function FlowStepHeader({
  step,
  totalSteps,
  title,
  subtitle,
}: Props) {
  const progress =
    step && totalSteps ? Math.round((step / totalSteps) * 100) : null;

  return (
    <div className="px-4 md:px-8 pt-6 pb-2 bg-[#f0f6f9]">
      <div className="bg-[#1e3a5f] rounded-xl px-6 md:px-10 py-8">
        {step && totalSteps ? (
          <div className="flex items-center gap-3 mb-3">
            <span className="text-sm text-white/80 shrink-0">
              Step {step} of {totalSteps}
            </span>
            <div className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white/80 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : null}
        <h1 className="text-2xl md:text-3xl font-bold text-white">{title}</h1>
        {subtitle && <p className="text-white/70 text-sm mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}
