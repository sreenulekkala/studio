import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Shield } from "lucide-react";
import { Logo } from "@/components/logo";

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-8 bg-background">
      <div className="flex flex-col items-center text-center mb-12">
        <Logo />
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          Your smart checkout companion. Skip the long waits and get notified when it's your turn.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <Card className="hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="items-center text-center">
            <div className="p-4 bg-primary/10 rounded-full mb-4">
              <User className="w-10 h-10 text-primary" />
            </div>
            <CardTitle className="font-headline text-2xl">For Customers</CardTitle>
            <CardDescription>
              Ready to check out? Join the queue and we'll call you.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button asChild size="lg" className="w-full">
              <Link href="/customer">Go to Customer Area</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="items-center text-center">
            <div className="p-4 bg-accent/20 rounded-full mb-4">
              <Shield className="w-10 h-10 text-accent-foreground" />
            </div>
            <CardTitle className="font-headline text-2xl">For Admins</CardTitle>
            <CardDescription>
              Manage the checkout counters and serve your customers efficiently.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button asChild size="lg" variant="secondary" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
              <Link href="/admin">Go to Admin Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
       <footer className="mt-16 text-center text-muted-foreground text-sm">
        <p>Copyright &copy; {new Date().getFullYear()} QueueUp. All rights reserved.</p>
      </footer>
    </main>
  );
}
