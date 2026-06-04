export function formatAdmissionCycleLabel(
  cycleLabel: string,
  admissionYear: number,
) {
  return cycleLabel
    .replace(new RegExp(`^${admissionYear}(?:年)?\\s*`), "")
    .trim();
}

export function formatAdmissionIntakeLabel(intakeTerm: string | null) {
  return intakeTerm?.trim() ?? "";
}
