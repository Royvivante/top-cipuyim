import { getCoupons } from "@/lib/actions/coupons";
import { CouponsClient } from "./coupons-client";

export default async function CouponsPage() {
  const coupons = await getCoupons();

  return (
    <div className="space-y-6">
      <CouponsClient coupons={coupons} />
    </div>
  );
}
