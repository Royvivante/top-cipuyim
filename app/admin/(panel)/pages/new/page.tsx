import { PageForm } from "../page-form";

export const metadata = { title: "דף חדש" };

export default function AdminNewPage() {
  return <PageForm mode="create" />;
}
