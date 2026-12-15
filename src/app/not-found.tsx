import Link from "next/link";
import type { Metadata } from "next";
import { PageShell, PageHead } from "@/components/layout/PageShell";

export const metadata: Metadata = { title: "Page not found", robots: { index: false }, alternates: { canonical: null } };

export default function NotFound() {
  return (
    <PageShell>
      <PageHead
        eyebrow="404 · review failed"
        title={<>This page didn&apos;t pass <em>review</em>.</>}
        lede={
          <>
            It doesn&apos;t exist — or it was cut. Try the <Link href="/">homepage</Link>, our <Link href="/work/">work</Link>, or{" "}
            <Link href="/contact/">tell us what you were looking for</Link>.
          </>
        }
      />
    </PageShell>
  );
}
