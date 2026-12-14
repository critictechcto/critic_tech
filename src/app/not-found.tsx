import Link from "next/link";
import { PageShell, PageHead } from "@/components/layout/PageShell";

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
