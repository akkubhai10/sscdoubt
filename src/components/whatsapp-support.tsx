
import Link from 'next/link';
import { WhatsAppIcon } from './whatsapp-icon';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export function WhatsAppSupport() {
  const phoneNumber = "916200907738"; // Replace with your actual phone number
  const message = "Hello! I need some help with the SSC Masters app.";
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-lg transition-transform hover:scale-110"
          >
            <WhatsAppIcon className="h-8 w-8" />
            <span className="sr-only">Contact us on WhatsApp</span>
          </Link>
        </TooltipTrigger>
        <TooltipContent side="left" className="bg-green-600 text-white border-green-600">
          <p>Need help? Chat with us!</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
