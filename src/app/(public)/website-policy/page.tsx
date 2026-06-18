// src/app/(public)/website-policy/page.tsx
import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Website Policy | Mechatronics Club JU",
  description:
    "Contact us, terms & conditions, and cancellation & refund policy for Jadavpur University Mechatronics Club.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      {/* ── Hero ────────────────────────────────────── */}
      <section className="relative pt-32 pb-16 overflow-hidden">
        <div className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(#22d3ee 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            Privacy <span className="text-cyan-400">Policy</span>
          </h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
            Contact information, terms of use, and refund policies for
            Jadavpur University Mechatronics Club (JUMTC).
          </p>
          <p className="text-neutral-500 text-sm mt-4">
            Last updated: 22 February 2026
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-6 pb-24 space-y-16">
        {/* ─────────────────────────────────────────────
            1. CONTACT US
        ───────────────────────────────────────────── */}
        <section id="contact-us">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-8 w-1 bg-cyan-500 rounded-full" />
            <h2 className="text-2xl md:text-3xl font-bold">Contact Us</h2>
          </div>

          <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-6 md:p-8 space-y-4 text-neutral-300 leading-relaxed">
            <p className="text-neutral-500 text-sm">
              Last updated on 22-02-2026 13:22:20
            </p>

            <p>You may contact us using the information below:</p>

            <div className="grid sm:grid-cols-2 gap-6 pt-2">
              <div>
                <h3 className="text-white font-semibold mb-2">Merchant Legal Entity Name</h3>
                <p>SAPTARSHI MAITY</p>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-2">Registered Address</h3>
                <p>
                  Hydraulics Lab, Jadavpur University,
                  <br />
                  Kolkata, West Bengal,
                  <br />
                  PIN: 700032
                </p>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-2">Operational Address</h3>
                <p>
                  Hydraulics Lab, Jadavpur University,
                  <br />
                  Kolkata, West Bengal,
                  <br />
                  PIN: 700032
                </p>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-2">Telephone No</h3>
                <a
                  href="tel:8942027507"
                  className="text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  8942027507
                </a>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-2">E-Mail ID</h3>
                <a
                  href="mailto:saptarshimaity596@gmail.com"
                  className="text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  saptarshimaity596@gmail.com
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ─────────────────────────────────────────────
            2. TERMS & CONDITIONS
        ───────────────────────────────────────────── */}
        <section id="terms-and-conditions">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-8 w-1 bg-cyan-500 rounded-full" />
            <h2 className="text-2xl md:text-3xl font-bold">
              Terms &amp; Conditions
            </h2>
          </div>

          <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-6 md:p-8 space-y-5 text-neutral-300 leading-relaxed">
            <p className="text-neutral-500 text-sm">
              Last updated on 22-02-2026 13:22:58
            </p>

            <p>
              These Terms and Conditions, along with privacy policy or other terms
              (&quot;Terms&quot;) constitute a binding agreement by and between{" "}
              <span className="text-white font-medium">SAPTARSHI MAITY</span>,
              (&quot;Website Owner&quot; or &quot;we&quot; or &quot;us&quot; or
              &quot;our&quot;) and you (&quot;you&quot; or &quot;your&quot;) and
              relate to your use of our website, goods (as applicable) or services
              (as applicable) (collectively, &quot;Services&quot;).
            </p>

            <p>
              By using our website and availing the Services, you agree that you
              have read and accepted these Terms (including the Privacy Policy). We
              reserve the right to modify these Terms at any time and without
              assigning any reason. It is your responsibility to periodically
              review these Terms to stay informed of updates.
            </p>

            <p>
              The use of this website or availing of our Services is subject to
              the following terms of use:
            </p>

            <ul className="list-disc list-inside space-y-4 pl-2">
              <li>
                To access and use the Services, you agree to provide true, accurate
                and complete information to us during and after registration, and
                you shall be responsible for all acts done through the use of your
                registered account.
              </li>
              <li>
                Neither we nor any third parties provide any warranty or guarantee
                as to the accuracy, timeliness, performance, completeness or
                suitability of the information and materials offered on this
                website or through the Services, for any specific purpose. You
                acknowledge that such information and materials may contain
                inaccuracies or errors and we expressly exclude liability for any
                such inaccuracies or errors to the fullest extent permitted by law.
              </li>
              <li>
                Your use of our Services and the website is solely at your own risk
                and discretion. You are required to independently assess and ensure
                that the Services meet your requirements.
              </li>
              <li>
                The contents of the Website and the Services are proprietary to Us
                and you will not have any authority to claim any intellectual
                property rights, title, or interest in its contents.
              </li>
              <li>
                You acknowledge that unauthorized use of the Website or the
                Services may lead to action against you as per these Terms or
                applicable laws.
              </li>
              <li>
                You agree to pay us the charges associated with availing the
                Services.
              </li>
              <li>
                You agree not to use the website and/or Services for any purpose
                that is unlawful, illegal or forbidden by these Terms, or Indian or
                local laws that might apply to you.
              </li>
              <li>
                You agree and acknowledge that website and the Services may contain
                links to other third party websites. On accessing these links, you
                will be governed by the terms of use, privacy policy and such other
                policies of such third party websites.
              </li>
              <li>
                You understand that upon initiating a transaction for availing the
                Services you are entering into a legally binding and enforceable
                contract with us for the Services.
              </li>
              <li>
                You shall be entitled to claim a refund of the payment made by you
                in case we are not able to provide the Service. The timelines for
                such return and refund will be according to the specific Service
                you have availed or within the time period provided in our policies
                (as applicable). In case you do not raise a refund claim within the
                stipulated time, then this would make you ineligible for a refund.
              </li>
              <li>
                Notwithstanding anything contained in these Terms, the parties
                shall not be liable for any failure to perform an obligation under
                these Terms if performance is prevented or delayed by a force
                majeure event.
              </li>
              <li>
                These Terms and any dispute or claim relating to it, or its
                enforceability, shall be governed by and construed in accordance
                with the laws of India.
              </li>
              <li>
                All disputes arising out of or in connection with these Terms shall
                be subject to the exclusive jurisdiction of the courts in Kolkata,
                West Bengal.
              </li>
              <li>
                All concerns or communications relating to these Terms must be
                communicated to us using the contact information provided on this
                website.
              </li>
            </ul>
          </div>
        </section>

        {/* ─────────────────────────────────────────────
            3. CANCELLATION & REFUND POLICY
        ───────────────────────────────────────────── */}
        <section id="cancellation-and-refund">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-8 w-1 bg-cyan-500 rounded-full" />
            <h2 className="text-2xl md:text-3xl font-bold">
              Cancellation &amp; Refund Policy
            </h2>
          </div>

          <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-6 md:p-8 space-y-5 text-neutral-300 leading-relaxed">
            <p className="text-neutral-500 text-sm">
              Last updated on 22-02-2026 13:24:10
            </p>

            <p>
              <span className="text-white font-medium">SAPTARSHI MAITY</span>{" "}
              believes in helping its customers as far as possible, and has
              therefore a liberal cancellation policy. Under this policy:
            </p>

            <ul className="list-disc list-inside space-y-4 pl-2">
              <li>
                Cancellations will be considered only if the request is made
                immediately after placing the order. However, the cancellation
                request may not be entertained if the orders have been
                communicated to the vendors/merchants and they have initiated the
                process of shipping them.
              </li>
              <li>
                SAPTARSHI MAITY does not accept cancellation requests for
                perishable items like flowers, eatables etc. However,
                refund/replacement can be made if the customer establishes that
                the quality of product delivered is not good.
              </li>
              <li>
                In case of receipt of damaged or defective items please report the
                same to our Customer Service team. The request will, however, be
                entertained once the merchant has checked and determined the same
                at his own end. This should be reported within only same day of
                receipt of the products. In case you feel that the product
                received is not as shown on the site or as per your expectations,
                you must bring it to the notice of our customer service within
                only same day of receiving the product. The Customer Service Team
                after looking into your complaint will take an appropriate
                decision.
              </li>
              <li>
                In case of complaints regarding products that come with a warranty
                from manufacturers, please refer the issue to them. In case of any
                Refunds approved by SAPTARSHI MAITY, it&apos;ll take{" "}
                <strong className="text-white">1–2 days</strong> for the refund to
                be processed to the end customer.
              </li>
            </ul>
          </div>
        </section>

        {/* ─────────────────────────────────────────────
            4. PRIVACY & DATA
        ───────────────────────────────────────────── */}
        <section id="privacy">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-8 w-1 bg-cyan-500 rounded-full" />
            <h2 className="text-2xl md:text-3xl font-bold">
              Privacy &amp; Data
            </h2>
          </div>

          <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-6 md:p-8 space-y-4 text-neutral-300 leading-relaxed">
            <ul className="list-disc list-inside space-y-3 pl-2">
              <li>
                We collect only the information necessary to process
                registrations and facilitate communication (name, email, phone
                number, university details).
              </li>
              <li>
                Payment information is handled entirely by our third-party
                payment gateway. JUMTC does not store credit/debit card numbers
                or UPI details.
              </li>
              <li>
                We do not sell, trade, or rent your personal information to third
                parties.
              </li>
              <li>
                Participant data may be used for event-related communications
                (confirmations, updates, certificates). You may opt out of
                non-essential communications by emailing us.
              </li>
              <li>
                Photos and videos taken during events may be used on our website
                and social media pages for promotional purposes.
              </li>
            </ul>
          </div>
        </section>

        {/* ── Bottom CTA ─────────────────────────────── */}
        <div className="text-center pt-8 border-t border-neutral-800">
          <p className="text-neutral-400">
            Questions? Reach out at{" "}
            <a
              href="mailto:jumechatronicspr@gmail.com"
              className="text-cyan-400 hover:text-cyan-300 transition-colors font-medium"
            >
              jumechatronicspr@gmail.com
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
