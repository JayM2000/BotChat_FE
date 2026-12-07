import { SignUp } from "@clerk/nextjs";
import Link from "next/link";

export default function SignUpPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  if (!configured) {
    return (
      <div className="max-w-md border rounded-xl p-6 space-y-3 text-sm">
        <h1 className="text-lg font-semibold">Clerk Not Configured Yet</h1>
        <p className="text-muted-foreground">
          Add <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> and{" "}
          <code>CLERK_SECRET_KEY</code> to <code>frontend/.env.local</code>{" "}
          and restart the dev server to show the Clerk Sign-Up widget.
        </p>
        <Link href="/" className="inline-block underline">
          Back to Workspace
        </Link>
      </div>
    );
  }

  return <SignUp />;
}
