/**
 * EligibilityPanel — parses free-text eligibility criteria into inclusion/exclusion bullet lists.
 */
export default function EligibilityPanel({ text }) {
  if (!text) {
    return (
      <div className="glass-card p-5">
        <h3 className="text-sm font-medium text-[var(--text-primary)] mb-3">Eligibility Criteria</h3>
        <p className="text-sm text-[var(--text-muted)]">No eligibility criteria available</p>
      </div>
    );
  }

  const { inclusion, exclusion } = parseEligibility(text);

  return (
    <div className="glass-card p-5 animate-fade-in">
      <h3 className="text-sm font-medium text-[var(--text-primary)] mb-4">Eligibility Criteria</h3>

      {inclusion.length > 0 && (
        <div className="mb-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#1D9E75] mb-2">
            ✓ Inclusion Criteria
          </h4>
          <ul className="space-y-1.5">
            {inclusion.map((item, i) => (
              <li key={i} className="text-sm text-[var(--text-secondary)] flex gap-2">
                <span className="text-[#1D9E75] shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {exclusion.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#E24B4A] mb-2">
            ✕ Exclusion Criteria
          </h4>
          <ul className="space-y-1.5">
            {exclusion.map((item, i) => (
              <li key={i} className="text-sm text-[var(--text-secondary)] flex gap-2">
                <span className="text-[#E24B4A] shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/**
 * Parse eligibility text into inclusion and exclusion arrays.
 */
function parseEligibility(text) {
  const inclusion = [];
  const exclusion = [];
  let currentSection = 'inclusion';

  const lines = text.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);

  for (const line of lines) {
    const lower = line.toLowerCase();

    if (lower.includes('inclusion criteria') || lower.includes('inclusion:')) {
      currentSection = 'inclusion';
      continue;
    }
    if (lower.includes('exclusion criteria') || lower.includes('exclusion:')) {
      currentSection = 'exclusion';
      continue;
    }

    // Strip bullet markers
    const cleaned = line.replace(/^[-•*\d.)\s]+/, '').trim();
    if (cleaned.length < 3) continue;

    if (currentSection === 'inclusion') {
      inclusion.push(cleaned);
    } else {
      exclusion.push(cleaned);
    }
  }

  return { inclusion, exclusion };
}
