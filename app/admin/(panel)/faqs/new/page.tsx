import { FaqForm } from "../faq-form";

export const metadata = { title: "שאלה חדשה" };

export default function NewFaqPage() {
  return <FaqForm mode="create" />;
}
