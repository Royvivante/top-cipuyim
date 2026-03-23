import { getCustomers } from "@/lib/actions/customers";
import { CustomersClient } from "./customers-client";

export default async function CustomersPage() {
  const customers = await getCustomers();

  return (
    <div className="space-y-6">
      <CustomersClient customers={customers} />
    </div>
  );
}
