interface InfoRowProps {
  label: React.ReactNode;
  value?: React.ReactNode;
}

export function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex items-start flex-col py-2 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="break-words font-medium">{value ?? '—'}</span>
    </div>
  );
}
