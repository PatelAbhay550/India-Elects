import { buildMetadata } from "@/app/lib/metadata";

export const metadata = buildMetadata({
  title: "Contact Us | India Elects",
  description:
    "Get in touch with India Elects for election data inquiries, corrections, feedback, and support.",
  path: "/ContactUs",
});

export default function ContactLayout({ children }) {
  return children;
}
