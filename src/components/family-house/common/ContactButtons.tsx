import { MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { telHref } from "@/lib/family-house/payloads";

// Call + WhatsApp shortcuts; renders nothing when there is no number
export default function ContactButtons({
  phone,
  whatsappLink,
  size = "sm",
}: {
  phone?: string | null;
  whatsappLink?: string | null;
  size?: "sm" | "icon";
}) {
  if (!phone && !whatsappLink) return null;
  return (
    <div className="flex gap-2">
      {phone && (
        <Button asChild variant="outline" size={size} aria-label="Call">
          <a href={telHref(phone)}>
            <Phone /> {size === "sm" && "Call"}
          </a>
        </Button>
      )}
      {whatsappLink && (
        <Button asChild variant="outline" size={size} aria-label="WhatsApp">
          <a href={whatsappLink} target="_blank" rel="noreferrer">
            <MessageCircle /> {size === "sm" && "WhatsApp"}
          </a>
        </Button>
      )}
    </div>
  );
}
