export function SpaceBackdrop() {
  return (
    <div className="space-backdrop" aria-hidden="true">
      <div className="space-nebula" />
      {Array.from({ length: 100 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${((i * 7919 + 1049) % 10000) / 100}%`,
            top: `${((i * 3571 + 2081) % 10000) / 100}%`,
            width: `${i % 13 === 0 ? 2.5 : i % 3 === 0 ? 1.6 : 1}px`,
            height: `${i % 13 === 0 ? 2.5 : i % 3 === 0 ? 1.6 : 1}px`,
            opacity: 0.16 + (i % 7) * 0.085,
          }}
        />
      ))}
    </div>
  );
}
