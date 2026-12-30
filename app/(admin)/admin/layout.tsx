import Link from "next/link";
import { redirect } from "next/navigation";
import { requireStaff } from "../../../lib/auth/guard";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const auth = await requireStaff();
  if (!auth.ok) redirect("/login");

    const links: [string, string][] = [
    ["Dashboard", "/admin"],
    ["Payments", "/admin/payments"],
    ["Orders", "/admin/orders"],
    ["Reservations", "/admin/reservations"],
  ];

  return (
    <div className="min-h-screen grid md:grid-cols-[220px_1fr]">
      <aside className="bg-forest text-cream p-6 hidden md:block">
        <Link href="/" className="font-display text-xl block mb-8">FTC Admin</Link>
        <nav className="space-y-2 text-sm">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="block py-2 hover:text-bamboo transition">{label}</Link>
          ))}
        </nav>
        <p className="mt-8 text-xs text-cream/60">
          Logged in as:<br />{auth.user.email}
        </p>
      </aside>
      <main className="p-6">{children}</main>
    </div>
  );
}