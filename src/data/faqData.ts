export interface StorefrontFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const STOREFRONT_FAQS: StorefrontFaqItem[] = [
  {
    id: 'faq-power-voltage',
    question: 'Are HaoSail machines configured for Kenya 230V single-phase and 400V three-phase 50Hz power?',
    answer:
      'Yes. Light workshop machines run on standard Kenya 230V 50Hz single-phase power, while heavy cabinet panel saws, wide-belt sanders, spray booths, and 4-post lifts ship calibrated for 400V three-phase 50Hz supply with contactor thermal overload protection.',
  },
  {
    id: 'faq-etims-sacco',
    question: 'Do you issue KRA eTIMS tax invoices and proforma packs for SACCO or bank asset finance?',
    answer:
      'Yes. All catalog prices are 16% VAT inclusive, and every online quote and order generates an official KRA eTIMS-ready proforma invoice (with itemized 16% VAT breakdown), machinery technical spec sheet, and Commercial Asset-Finance Pack addressed to your company, SACCO, or Kenyan bank.',
  },
  {
    id: 'faq-lipa-pole-pole',
    question: 'How does Lipa Pole Pole flexible workshop financing work?',
    answer:
      'Machines and orders from KSh 400,000 and above qualify for Lipa Pole Pole installment checkout: lock your unit with a 70% deposit via M-Pesa Paybill 408282 or Bank RTGS, then clear the 30% balance over 6 to 24 months or flexible weekly cycles.',
  },
  {
    id: 'faq-delivery-counties',
    question: 'How fast is freight delivery across Nairobi and other Kenyan counties?',
    answer:
      'Orders above KSh 200,000 qualify for free direct Nairobi delivery. Heavy machinery and crated equipment ship to 47 Kenyan counties including Kiambu, Nakuru, Mombasa, Kisumu, Eldoret, and Nyeri with either tailgate offloading or county depot pickup.',
  },
  {
    id: 'faq-yard-inspection',
    question: 'Can we inspect or video-test a machine running before paying the balance?',
    answer:
      'Yes. Buyers can visit our Nairobi Industrial Area yard or Mombasa Changamwe depot for a live power-on test, or book a live WhatsApp Video Yard Test showing serial numbers, spindle runout, and hydraulic pressure holds before dispatch.',
  },
  {
    id: 'faq-warranty-parts',
    question: 'What warranty, commissioning, and spare parts support is included?',
    answer:
      'All machinery carries 2 to 5 years factory warranty depending on division, backed by Nairobi spares stock (blades, TIG torches, hydraulic seals, pressure gauges) plus optional on-site commissioning, floor anchoring, and operator safety training.',
  },
];
