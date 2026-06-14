const points = [72, 66, 69, 62, 71, 78, 76, 83, 81, 88, 85, 92, 96, 91, 98, 104, 101, 108];

export function ChartPanel() {
  const polyline = points.map((point, index) => `${index * 38},${130 - point}`).join(' ');
  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <p className="eyebrow">Chart snapshot</p>
        <h2>Closed-bar setup preview</h2>
      </div>
      <svg viewBox="0 0 660 170" role="img" aria-label="Mock chart snapshot with entry, stop loss and take profit levels">
        <line x1="0" x2="660" y1="52" y2="52" className="tp" />
        <line x1="0" x2="660" y1="89" y2="89" className="entry" />
        <line x1="0" x2="660" y1="126" y2="126" className="sl" />
        <polyline points={polyline} fill="none" className="price-line" />
        <text x="565" y="47">TP</text>
        <text x="545" y="84">Entry</text>
        <text x="565" y="121">SL</text>
      </svg>
      <p className="muted">Snapshot storage model: candle window + overlay JSON, image rendered on demand.</p>
    </section>
  );
}
