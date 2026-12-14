import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ContactPageView from "@/components/contact/ContactPageView";

export const metadata = {
  title: "Contact Us - Top Supplements Online",
  description:
    "Get in touch with Top Supplements Online for formulation inquiries, batch COAs, technical microsite support, and clinical partnerships.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <Navbar />
      <main className="flex-1 w-full">
        <ContactPageView />
      </main>
      <Footer />
    </div>
  );
}
