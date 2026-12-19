/**
 * Decorative ambient background: three blurred radial blobs drifting on
 * transform/opacity only (GPU-composited, no layout work per frame).
 * Pure CSS, no animation library. Static under prefers-reduced-motion.
 */
export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="ambient-bg">
      <div className="blob blob-a" />
      <div className="blob blob-b" />
      <div className="blob blob-c" />
    </div>
  );
}
