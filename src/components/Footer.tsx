// src/components/Footer.tsx
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

// --- Icon Imports ---
import InstagramIcon from '@mui/icons-material/Instagram';
import YouTubeIcon from '@mui/icons-material/YouTube';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import EmailIcon from '@mui/icons-material/Email';
import PlaceIcon from '@mui/icons-material/Place';

const socialItems = [
  {
    key: "instagram",
    href: "https://www.instagram.com/mechatronics_club_ju/",
    Icon: InstagramIcon,
    label: "Instagram",
  },
  {
    key: "youtube",
    href: "https://www.youtube.com/@jumtc-jadavpuruniversity",
    Icon: YouTubeIcon,
    label: "YouTube",
  },
  {
    key: "linkedin",
    href: "https://www.linkedin.com/company/mechatronics-club-ju/",
    Icon: LinkedInIcon,
    label: "LinkedIn",
  },
  {
    key: "email",
    href: "mailto:jumechatronicspr@gmail.com",
    Icon: EmailIcon,
    label: "Email",
  },
];

const Footer = () => (
  <footer className="bg-neutral-950 border-t border-neutral-900 pt-20 pb-10">
    <div className="max-w-7xl mx-auto px-6">
      <div className="grid md:grid-cols-3 gap-12 mb-16">
        {/* Logo and Description */}
        <div className="col-span-1">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center">
              <Image
                src="/images/logo.jpeg"
                alt="JUMTC Logo"
                width={32}
                height={32}
                className="object-cover"
              />
            </div>
            <span className="text-xl font-bold text-white">
              JUMTC
            </span>
          </div>
          <p className="text-neutral-400 leading-relaxed mb-6">
            Jadavpur University Mechatronics Club is a student-run body dedicated to fostering a culture of robotics and automation innovation within the campus and beyond.
          </p>

          {/* Social Icons */}
          <div className="flex gap-4">
            {socialItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                target={item.key === "email" ? "_self" : "_blank"}
                rel="noopener noreferrer"
                style={{ textDecoration: 'none' }}
                aria-label={`Visit our ${item.label}`}
              >
                <div className="w-10 h-10 rounded-full bg-neutral-900 flex items-center justify-center text-neutral-400 hover:bg-cyan-500 hover:text-white transition-all cursor-pointer">
                  <item.Icon className="w-5 h-5" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Contact Info with Larger Map */}
        <div className="col-span-2">
          <h4 className="text-white font-bold mb-6">Contact</h4>
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-neutral-900 flex items-center justify-center flex-shrink-0">
                <PlaceIcon className="w-5 h-5 text-cyan-400" />
              </div>
              <span className="text-neutral-400 leading-tight mt-2">
                Jadavpur University,<br />Kolkata, West Bengal
              </span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-neutral-900 flex items-center justify-center flex-shrink-0">
                <EmailIcon className="w-5 h-5 text-cyan-400" />
              </div>
              <a
                href="mailto:jumechatronicspr@gmail.com"
                className="text-neutral-400 hover:text-cyan-400 transition-colors mt-2 break-all"
              >
                jumechatronicspr@gmail.com
              </a>
            </div>
          </div>


          {/* Map */}
          <div className="relative w-full h-64 rounded-xl overflow-hidden border border-neutral-800">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3686.1630807290035!2d88.37026561153705!3d22.498063735611648!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a0271006713ad8f%3A0x226772b8cdaebc51!2sJadavpur%20University%20Mechatronics%20Club!5e0!3m2!1sen!2sin!4v1767094333791!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full"
            />
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-neutral-900 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-neutral-500 text-sm">
          © 2025 Jadavpur University Mechatronics Club. All rights reserved.
        </p>
        <div className="flex items-center gap-4">
          <Link
            href="/website-policy"
            className="text-neutral-500 hover:text-cyan-400 text-sm transition-colors"
          >
            Website Policy
          </Link>
          <p className="text-neutral-600 text-sm flex items-center gap-1">
            Built with <span className="text-red-500">♥</span> by JUMTC Web Team
          </p>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;