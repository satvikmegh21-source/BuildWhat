const MOTIFS = [
  { label: 'Dropped webhooks', color: '#c4f041' },
  { label: 'Prompt regressions', color: '#bee7f5' },
  { label: 'Net-60 cash crunches', color: '#f3bd77' },
  { label: 'Return fraud leaks', color: '#fa8e66' },
  { label: 'Manual audit screenshots', color: '#aac2aa' },
  { label: 'Unbilled AI token spikes', color: '#e0f661' },
  { label: 'Dead affiliate links', color: '#9ec3d5' },
  { label: 'Time-zone standup fatigue', color: '#f5d0c5' },
];

export function LoopRibbon() {
  return (
    <div
      aria-label="Recurring validated pain-point motifs"
      className="marquee-container overflow-hidden border-b border-black/12 bg-white py-3.5"
    >
      <div className="marquee-track items-center gap-8 pr-8">
        {[...MOTIFS, ...MOTIFS].map((motif, idx) => (
          <span
            key={`${motif.label}-${idx}`}
            aria-hidden={idx >= MOTIFS.length}
            className="inline-flex shrink-0 items-center gap-2.5 text-[13px] font-medium tracking-[-0.01em] text-black/80"
          >
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-[2px] border border-black/30"
              style={{ backgroundColor: motif.color }}
            />
            <span>{motif.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
