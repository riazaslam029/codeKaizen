import { SehatLanding } from "@/components/landing/sehat-landing";

/**
 * Signed-in users are routed directly to their role workspace by src/proxy.ts.
 * Visitors and contest judges see the Sehat Stock-styled editorial showcase landing page.
 */
export default function Home() {
  return <SehatLanding />;
}
