export default function PrivacyNotice() {
  return (
    <aside className="rounded-lg border border-ink-200 bg-ink-50 p-5 text-sm text-ink-900">
      <h3 className="font-semibold">How your documents are handled</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-800">
        <li>This is a prototype. Upload synthetic sample documents only, never a real Aadhaar or PAN card.</li>
        <li>Documents are stored privately and are opened only by authorised FinBridge reviewers.</li>
        <li>
          Our AI review assistant never receives your documents, name or ID numbers. It only sees the results of
          automated checks.
        </li>
      </ul>
    </aside>
  )
}
