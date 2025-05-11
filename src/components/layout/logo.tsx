import { Scale } from 'lucide-react';
import Link from 'next/link';

export function Logo({ collapsed }: { collapsed?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2 px-3 py-2 text-primary">
      <Scale className="h-7 w-7 text-primary" />
      {!collapsed && <span className="text-xl font-semibold">NyayaMitra</span>}
    </Link>
  );
}
