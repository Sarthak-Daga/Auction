import { getCaptains } from "@/lib/server/captains";
import CaptainController from "./CaptainController";

export const dynamic = "force-dynamic";

export default function CaptainsControllerPage() {
  return <CaptainController captains={getCaptains()} />;
}
