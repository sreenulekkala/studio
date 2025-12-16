import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import AdminDashboard from "./admin-dashboard";
import { getState } from "../actions";
import { Logo } from "@/components/logo";

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const initialState = await getState();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 bg-card/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
          <Logo />
          <Button asChild variant="outline">
            <Link href="/" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
          </Button>
        </div>
      </header>
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
            <h2 className="text-3xl font-bold font-headline tracking-tight">Admin Dashboard</h2>
            <p className="text-muted-foreground">
                Manage counters and view the customer queue in real-time.
            </p>
        </div>
        <AdminDashboard initialState={initialState} />
      </main>
    </div>
  );
}
