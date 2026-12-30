import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — Café POS India",
  description: "How Café POS collects, uses, shares and protects personal data in India, including rights under the DPDP Act, 2023.",
};

const SECTIONS: [string, string[]][] = [
  ["1. Who we are and scope", [
    "This Privacy Policy applies to Café POS (the “Service”), a software-as-a-service point-of-sale, QR-menu and ordering tool offered to cafés and restaurants in India. The Service is operated by [LEGAL ENTITY NAME], [REGISTERED ADDRESS, INDIA] (“we”, “us”, “our”).",
    "For café-owner account data, we generally act as a Data Fiduciary under India's Digital Personal Data Protection Act, 2023 (“DPDP Act”). For guest/order data that a café collects through its QR menu, the café is generally the Data Fiduciary and we process that data on the café's instructions as its service provider/Data Processor. Cafés must have their own lawful basis/consent for guest data they collect.",
    "This is a launch template, not legal advice. Replace every [PLACEHOLDER], confirm sub-processors and retention periods, and have Indian counsel review this policy before charging customers or collecting real personal data at scale.",
  ]],
  ["2. Personal data we collect", [
    "Owner/staff account data: name, email address, password (handled by our authentication provider; we do not store plain-text passwords), café/outlet name, menu link (slug), UPI ID if the café chooses to display it, Swiggy/Zomato listing links if provided, tax percentage and menu items/prices.",
    "Order data: items, quantities, prices, tax, total, table number, optional guest name, order source (QR, counter, Swiggy, Zomato or manual), payment status and payment method recorded by the café (cash/UPI/card). We do not collect card numbers, UPI PINs, bank credentials or payment instrument details; payments happen outside the Service and are only recorded in it.",
    "Technical data: IP address, device/browser type, log and security data, and Cloudflare Turnstile bot-check signals on sign-up/login forms. We do not require guests to provide a phone number to view a menu or place a QR order.",
    "Support/communications data: messages you send us and records of grievances or data-rights requests.",
  ]],
  ["3. Why we use personal data", [
    "To create and secure accounts; provide POS, QR ordering, counter billing, order management and sales/profit reports; display a café's public menu and optional aggregator links; prevent fraud, abuse and bot sign-ups; provide support; comply with Indian law (including tax, consumer-protection and lawful government requests); and improve reliability and features.",
    "We process personal data on the basis of consent where required, performance of our contract with the café, compliance with law, and other lawful uses permitted under the DPDP Act. We do not sell personal data and we do not use café order data to run competing food-delivery marketplaces.",
  ]],
  ["4. Cookies and similar technologies", [
    "We use strictly necessary cookies/local storage for authentication sessions, security, and remembering the café/outlet a signed-in owner selected. Cloudflare Turnstile may set or read identifiers needed to distinguish humans from bots. We do not use advertising cookies in v1. If analytics or marketing cookies are added later, this policy and any required consent mechanism will be updated first. Blocking necessary cookies may prevent login or ordering from working.",
  ]],
  ["5. Sharing and sub-processors", [
    "We share data only as needed with service providers who host or secure the Service, currently including Supabase (database/authentication), Vercel (hosting), Cloudflare (Turnstile bot protection), and an external QR-code image service that receives the public menu URL to render a QR code. WhatsApp sharing and Swiggy/Zomato buttons are links: if a user taps them, the destination platform's own privacy policy applies.",
    "Swiggy, Zomato, WhatsApp, Petpooja and other third-party names are trademarks of their respective owners. Café POS is not affiliated with, endorsed by, or sponsored by them. Aggregator orders entered manually or linked from the Service remain subject to the café's separate agreement with that aggregator.",
    "We may disclose data if required by Indian law, court/tribunal order or lawful authority request, or to protect rights, safety and security. In a merger, acquisition or asset sale, data may transfer subject to this policy and applicable law, with notice where required.",
  ]],
  ["6. Security", [
    "We use access controls and row-level security so owners can access only their own café data, encrypted transport (HTTPS), hashed authentication credentials through our auth provider, bot protection, and least-privilege operational access. No system is perfectly secure. Owners must use strong unique passwords, limit staff access, and tell us promptly about suspected unauthorised access. Do not enter card numbers, UPI PINs, passwords or other secrets into menu, order or customer-name fields.",
  ]],
  ["7. Retention and deletion", [
    "We retain account and café data while the account is active and for a reasonable period afterwards to comply with tax/accounting, dispute and legal obligations, then delete or anonymise it. Order records may need longer retention where the café or we have statutory record-keeping duties. Backups are overwritten on a rolling cycle. Cafés are responsible for exporting records they must keep before closing an account. [CONFIRM AND INSERT EXACT RETENTION PERIODS BEFORE LAUNCH.]",
  ]],
  ["8. Your DPDP Act rights", [
    "Subject to the DPDP Act and verification of identity, you may request: a summary of personal data we process about you and processing activities; correction/completion/updating of inaccurate data; erasure when data is no longer needed or consent is withdrawn (subject to legal retention); withdrawal of consent (which does not affect prior lawful processing); grievance redressal; and nomination of another person to exercise rights in the event of death or incapacity, as provided by law.",
    "Guests who ordered from a café should normally contact that café first for order-data requests; we will assist the café where we process data for it. To exercise rights with us, contact [SUPPORT EMAIL] or the Grievance Officer below. We will respond within the period required by applicable law. If you are not satisfied, you may complain to the Data Protection Board of India as provided under the DPDP Act.",
  ]],
  ["9. Children and age", [
    "Owner accounts are for persons aged 18 or above who can contract under Indian law. We do not knowingly create owner accounts for children. Cafés must not use the Service to collect children's personal data except as permitted by law and with verifiable parental/guardian consent where required.",
  ]],
  ["10. Cross-border processing", [
    "Our hosting, database and security providers may process data on servers outside India. We will use contractual and technical safeguards appropriate to the Service and comply with DPDP Act restrictions on transfers notified by the Government of India. [CONFIRM CURRENT DATA REGIONS BEFORE LAUNCH.]",
  ]],
  ["11. Data breach", [
    "If we become aware of a personal-data breach, we will investigate, mitigate, and notify the Data Protection Board of India and affected Data Principals/cafés as and when required by the DPDP Act and other applicable Indian law.",
  ]],
  ["12. Changes to this policy", [
    "We may update this policy for legal, security or product changes. Material changes will be notified through the Service, by email, or by updating the date below before they take effect where required by law. Continued use after the effective date constitutes acceptance to the extent permitted by law.",
  ]],
  ["13. Grievance Officer and contact", [
    "Grievance Officer (DPDP Act and IT Rules): [NAME], [DESIGNATION], [LEGAL ENTITY NAME], [ADDRESS, INDIA]. Email: [GRIEVANCE EMAIL]. Phone: [PHONE]. Support email: [SUPPORT EMAIL]. Please include your café name, registered email and a clear description of the request or grievance. Do not send passwords, card details or UPI PINs.",
  ]],
];

export default function PrivacyPage() {
  return (
    <article className="card mx-auto max-w-3xl">
      <h1 className="text-3xl font-black tracking-tight">Privacy Policy</h1>
      <p className="mt-2 text-sm font-semibold text-slate-500">Café POS — India · Last updated: 30 December 2026</p>
      <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-900">
        <strong>Launch template — not legal advice.</strong> Replace all [PLACEHOLDERS]
        and obtain Indian legal review before charging users or collecting real
        personal data at scale.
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
