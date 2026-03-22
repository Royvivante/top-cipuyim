import { TestimonialForm } from "../testimonial-form";

export const metadata = { title: "המלצה חדשה" };

export default function NewTestimonialPage() {
  return <TestimonialForm mode="create" />;
}
