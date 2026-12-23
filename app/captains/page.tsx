import { getCaptains } from "@/lib/server/captains";
import CaptainDisplay from "./CaptainDisplay";

export const dynamic = "force-dynamic";

// DISPLAY SCREEN: shows whichever captain the controller picks.
export default function CaptainsDisplayPage() {
  return <CaptainDisplay captains={getCaptains()} />;
}
