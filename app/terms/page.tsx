import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — Café POS India",
  description: "Terms for Indian cafés and restaurants using Café POS QR ordering, counter billing and profit reports.",
};

const SECTIONS: [string, string[]][] = [
  ["1. Agreement, eligibility and India-only service", [
    "These Terms govern use of Café POS (the “Service”), operated by [LEGAL ENTITY NAME], [REGISTERED ADDRESS, INDIA] (“we”, “us”, “our”). By creating an account or using the Service, the café/restaurant (“you”, “Customer”) agrees to these Terms and our Privacy Policy.",
    "The Service is offered for businesses operating in India and for users aged 18 or above who can contract under Indian law. If you use it for a business, you confirm you are authorised to bind that business. This is a launch template, not legal advice: replace every [PLACEHOLDER] and obtain Indian legal review before charging customers.",
  ]],
  ["2. What the Service is — and is not", [
    "Café POS is software for menu display, QR/table ordering, counter billing records, order-status management, manual aggregator-order entry, and sales/profit reporting. We do not prepare, sell or deliver food; the café is the seller of food and beverages and is responsible for quality, hygiene, allergens, pricing, fulfilment and guest service.",
    "V1 does not process payments. Cash, UPI and card payments happen through the café's own arrangements (for example, a UPI ID the café displays) and are only recorded in the Service. We never ask for card numbers, UPI PINs or banking passwords, and you must never enter them into the Service.",
  ]],
  ["3. Accounts and security", [
    "Keep login credentials confidential, use strong unique passwords, restrict staff access to what each person needs, and notify us promptly of unauthorised use. You are responsible for activity under your account, including menu prices, tax settings, outlet links and orders recorded by your staff. We may require verification and may suspend accounts reasonably suspected of fraud, abuse or security risk.",
  ]],
  ["4. Café legal responsibilities: FSSAI, GST, pricing and service charge", [
    "You are solely responsible for obtaining and displaying all licences and registrations required for your outlet, including FSSAI licence/registration, trade, fire, labour, music/public-performance and local permissions where applicable, and for complying with food-safety and labelling law.",
    "Menu accuracy is your responsibility: item names, prices, portions, veg/non-veg marks, allergen and nutrition/calorie information where FSSAI or other law requires display, availability, and whether prices are inclusive or exclusive of taxes. Do not publish misleading, expired or unavailable offers.",
    "GST and tax compliance is yours. Configure the correct tax percentage, determine whether GST registration and tax invoices/e-invoices apply to your outlet, issue compliant bills, collect and remit taxes, and maintain books. Service totals are arithmetic aids based on your settings, not tax advice or a substitute for your accountant. Subscription prices shown in the Service are in INR and, unless stated otherwise, exclusive of GST and other applicable taxes.",
    "Service charge: do not add a service charge automatically, by default, or as a condition disguised as tax, contrary to Central Consumer Protection Authority guidelines and applicable law. Any service charge must be voluntary, clearly disclosed before ordering/billing, and removable at the guest's request. Tips/gratuities must likewise be voluntary unless law clearly permits otherwise.",
    "Consumer protection: honour displayed prices and confirmed orders, provide clear bills and refund/return handling for your food and services, avoid unfair trade practices, and do not force guests to provide a mobile number as a condition of sale where that would violate applicable consumer law/guidelines.",
  ]],
  ["5. Aggregators: Swiggy, Zomato and others", [
    "The Service may let you add links to your own Swiggy/Zomato listings and manually record aggregator orders for reporting. That is not an API integration and does not create any partnership with an aggregator. Swiggy, Zomato, WhatsApp, Petpooja and other third-party names, logos and marks belong to their respective owners; Café POS is not affiliated with, endorsed by, or sponsored by them.",
    "Your aggregator listings, commissions, menu synchronisation, order acceptance, delivery, refunds, ratings and settlement remain governed by your separate agreement with each aggregator. You must only add links/listings you are authorised to use and must keep aggregator menus and prices accurate. Future API integration, if offered, will require the aggregator's or an authorised middleware provider's approval and may require additional terms/fees.",
  ]],
  ["6. Subscriptions, trials, billing, cancellation and refunds", [
    "Plans, features and prices are shown in the Service/website. V1 may display launch pricing without collecting payment; no paid subscription begins until you expressly purchase a plan through an authorised payment route we enable. Free/trial access may be limited, changed or withdrawn with reasonable notice.",
    "When paid plans launch: fees are payable in advance in INR by the methods we support; GST/taxes may be added; renewals, price changes and failed-payment handling will be disclosed before purchase. You may cancel renewal at any time through [CANCELLATION ROUTE/EMAIL]; cancellation stops future renewal but does not automatically refund the current period except as required by law or expressly stated in the plan/refund policy.",
    "Refund policy for subscriptions: [INSERT FINAL POLICY BEFORE CHARGING — e.g. duplicate/erroneous charges refunded to source; pro-rata or cooling-off terms if offered; timelines; how to request]. Nothing in these Terms limits refunds or remedies that cannot be excluded under Indian consumer law. Food/order refunds to guests are the café's responsibility, including for QR, counter and aggregator orders.",
  ]],
  ["7. Acceptable use", [
    "You must not use the Service unlawfully; infringe intellectual-property, privacy or consumer rights; publish false menus/prices or impersonate another outlet/brand; upload malware; scrape, probe or bypass security/rate limits; access another café's data; place prank/fraudulent orders; harass guests or staff; resell or white-label the Service without written permission; or use guest data for spam or purposes beyond fulfilling orders and lawful communications with consent.",
    "We may remove content, restrict features, or suspend/terminate accounts for material breach, legal risk, non-payment (when paid plans apply), or abuse, with notice where practicable. Serious security or fraud risk may require immediate suspension.",
  ]],
  ["8. Your content and intellectual property", [
    "You retain ownership of your café name, menu, prices, images and business data. You grant us a limited licence to host, display and process that content solely to operate and improve the Service, including showing your public QR menu and sharing links you enable. You confirm you have rights to all content you upload/paste, including menu text copied from elsewhere.",
    "The Service, software, design, logos (other than third-party marks) and documentation are our or our licensors' intellectual property. These Terms grant only a non-exclusive, non-transferable right to use the Service for your outlets during your subscription/trial. Feedback may be used by us without obligation or compensation.",
  ]],
  ["9. Availability, support, data and backups", [
    "We aim for reliable service but do not guarantee uninterrupted or error-free operation, internet connectivity at your outlet, printer/hardware compatibility, or third-party platform availability. Keep an offline/manual billing fallback for peak hours and outages. Features may change; material reductions to paid features will be notified reasonably in advance where practicable.",
    "Export and retain records you need for GST, accounting and legal purposes. We may delete data after account closure in accordance with the Privacy Policy and law. Support is provided through [SUPPORT EMAIL] during [SUPPORT HOURS IST]; emergency/24×7 support is included only if your plan expressly says so.",
  ]],
  ["10. Privacy and data protection", [
    "Our Privacy Policy explains processing under the DPDP Act, 2023. As between us and the café, the café is responsible for lawful collection of guest data through its menu/QR code, notices/consents it must give, staff access, and responding to guest requests. Do not collect sensitive personal data through order fields. Tell us promptly about personal-data breaches affecting Service data.",
  ]],
  ["11. Warranties and liability", [
    "The Service is provided “as is” and “as available” to the extent permitted by law. We disclaim implied warranties of merchantability, fitness for a particular purpose and non-infringement, except where exclusion is not permitted. Profit/sales figures are reports based on data entered/recorded; they are not guarantees of revenue, savings, aggregator ranking, or business outcomes.",
    "To the maximum extent permitted by Indian law, neither party is liable for indirect, incidental, special or consequential loss, loss of profit/revenue/goodwill, or loss caused by third-party platforms, payment providers, internet/power failure, or inaccurate data entered by the café. Our aggregate liability arising from the Service is capped at the fees you paid us for the Service in the [3/12] months before the claim (or ₹[AMOUNT] if you paid no fees), except for liability that cannot be limited by law, wilful misconduct, or infringement of intellectual-property rights. [COUNSEL TO CONFIRM CAP BEFORE LAUNCH.]",
  ]],
  ["12. Indemnity", [
    "You will indemnify us against claims, losses and reasonable costs arising from your food/services, menu/content, licences, taxes, guest/aggregator disputes, staff acts, breach of these Terms or law, and misuse of guest data — except to the extent caused by our wilful misconduct or breach.",
  ]],
  ["13. Suspension, termination and exit", [
    "You may stop using the Service and request account closure through [SUPPORT EMAIL]. We may suspend or terminate for material breach, unlawful use, security risk, or non-payment after notice/cure where required by law or plan terms. On termination, your right to use the Service ends; public menu links may be disabled. Clauses that by nature should survive (payment, IP, privacy, liability, indemnity, governing law) survive termination.",
  ]],
  ["14. Changes to Terms and pricing", [
    "We may update these Terms or plan pricing for legal, security or product reasons. Material changes will be notified through the Service or email with reasonable advance notice where required; continued use after the effective date constitutes acceptance to the extent permitted by law. If you do not agree, stop using the Service and cancel renewal before the change applies.",
  ]],
  ["15. Governing law, disputes and grievances", [
    "These Terms are governed by the laws of India. Courts at [CITY, STATE] shall have exclusive jurisdiction, subject to any non-excludable consumer forum rights. Before filing proceedings, both parties will attempt good-faith resolution through written notice to [SUPPORT EMAIL] for at least 30 days, except for urgent injunctive/security relief.",
    "Grievance Officer: [NAME], [DESIGNATION], [LEGAL ENTITY NAME], [ADDRESS, INDIA]. Email: [GRIEVANCE EMAIL]. Phone: [PHONE]. Include café name, registered email, order/plan details and the relief sought. Do not send passwords, card details or UPI PINs.",
  ]],
  ["16. General", [
    "If any provision is held unenforceable, the rest remains in effect. Failure to enforce a provision is not a waiver. You may not assign these Terms without our consent; we may assign in connection with a merger, acquisition or asset sale subject to law. These Terms and the Privacy Policy are the entire agreement for the Service unless a signed order form states otherwise. Notices may be sent to the registered email or shown in the Service.",
  ]],
];

export default function TermsPage() {
  return (
    <article className="card mx-auto max-w-3xl">
      <h1 className="text-3xl font-black tracking-tight">Terms of Service</h1>
      <p className="mt-2 text-sm font-semibold text-slate-500">Café POS — India · Last updated: 30 December 2026</p>
      <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-900">
        <strong>Launch template — not legal advice.</strong> Replace all [PLACEHOLDERS]
        (entity, address, support/grievance contacts, refund policy, liability cap,
        jurisdiction) and obtain Indian legal review before charging users.
      </p>
      {SECTIONS.map(([title, paras]) => (
        <section key={title}>
          <h2 className="mt-8 text-xl font-black">{title}</h2>
          {paras.map((p) => (
            <p key={p.slice(0, 48)} className="mt-2 leading-relaxed text-slate-600">{p}</p>
          ))}
        </section>
      ))}
    </article>
  );
}
