"use client";

export function uniqueId(prefix: string, existing: string[]) {
  let n = 1;
  let id = `${prefix}-${n}`;
  while (existing.includes(id)) {
    n += 1;
    id = `${prefix}-${n}`;
  }
  return id;
}

export function moveItem<T>(items: T[], index: number, delta: -1 | 1): T[] {
  const target = index + delta;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function confirmRemove(label: string) {
  return window.confirm(
    `Hapus “${label}”? Perubahan belum tersimpan sampai Anda klik Simpan.`,
  );
}

const actionClass =
  "rounded-lg border border-ink/15 px-2.5 py-1 text-xs font-medium text-ink hover:bg-ink/5 disabled:opacity-40";

export function ListItemToolbar({
  label,
  index,
  total,
  onMoveUp,
  onMoveDown,
  onRemove,
}: {
  label: string;
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}) {
  function handleRemove() {
    if (!confirmRemove(label)) return;
    onRemove();
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/8 pb-3">
      <span className="text-xs font-medium text-stone">
        Item {index + 1} / {total}
      </span>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={actionClass}
          disabled={index === 0}
          onClick={onMoveUp}
        >
          Naik
        </button>
        <button
          type="button"
          className={actionClass}
          disabled={index >= total - 1}
          onClick={onMoveDown}
        >
          Turun
        </button>
        <button
          type="button"
          className={`${actionClass} border-red-200 text-red-800 hover:bg-red-50`}
          onClick={handleRemove}
        >
          Hapus
        </button>
      </div>
    </div>
  );
}

export function AddListItemButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-xl border border-dashed border-primary/35 bg-primary-soft/30 py-3 text-sm font-medium text-primary hover:bg-primary-soft/60"
    >
      + {label}
    </button>
  );
}