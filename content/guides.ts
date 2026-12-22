/**
 * The insurance guides: the /guides index, each guide's page and the sitemap
 * all read this list. `updated` is the day what a guide says last changed
 * (not a restyle); it feeds the page, its structured data and the sitemap.
 */

export type Guide = {
  slug: string;
  /** The guide's heading, and the text of links to it. */
  title: string;
  /** The page title in search results, before " | Wheelswise". */
  metaTitle: string;
  metaDescription: string;
  /** The card text on /guides. */
  summary: string;
  intro: string;
  /** Paragraphs in a body are separated by a blank line. */
  sections: { heading: string; body: string }[];
  /** YYYY-MM-DD */
  published: string;
  /** YYYY-MM-DD */
  updated: string;
  /** Slugs of guides to read next. */
  related: string[];
};

export const GUIDES: Guide[] = [
  {
    slug: "comprehensive-vs-third-party",
    title: "Comprehensive vs third-party insurance: which should you choose?",
    metaTitle: "Comprehensive vs Third Party Insurance in Kenya",
    metaDescription:
      "Not sure whether to choose comprehensive or third party (TPO) motor insurance in Kenya? This guide explains the differences, costs, and which cover suits your needs.",
    summary:
      "Understand the key differences between comprehensive and third party only (TPO) motor insurance in Kenya, and learn which option is right for your vehicle and budget.",
    intro:
      "Choosing between comprehensive and third party only (TPO) insurance is one of the most important decisions for any Kenyan motorist. The right choice depends on your vehicle's value, your budget, and your personal risk appetite.",
    sections: [
      {
        heading: "What is comprehensive insurance?",
        body: "Comprehensive motor insurance is the broadest level of cover available in Kenya. It protects your own vehicle against damage from accidents, fire, theft, and natural disasters, in addition to covering your liability to third parties.\n\nIf your car is involved in an accident, whether you are at fault or not, comprehensive insurance can cover the cost of repairs to your own vehicle. This makes it the preferred choice for newer, higher-value vehicles where repair costs would be significant.",
      },
      {
        heading: "What is third party only (TPO) insurance?",
        body: "Third party only (TPO) insurance is the cheapest cover that meets Kenyan law. The Insurance (Motor Vehicle Third Party Risks) Act (Cap. 405) requires every vehicle on the road to be insured against death or injury it causes to other people; TPO covers that, and damage to other people's property too.\n\nTPO does not cover any damage to your own vehicle. If your car is stolen or damaged in an accident where you are at fault, you bear the full repair or replacement cost. However, it is significantly cheaper than comprehensive cover.",
      },
      {
        heading: "Key differences at a glance",
        body: "The fundamental difference is coverage scope:\n\nOwn vehicle damage in accident: Comprehensive covers this, TPO does not.\n\nFire damage to your vehicle: Comprehensive covers this, TPO does not.\n\nTheft of your vehicle: Comprehensive covers this, TPO does not.\n\nThird-party bodily injury: Both comprehensive and TPO cover this.\n\nThird-party property damage: Both comprehensive and TPO cover this.\n\nLegal compliance in Kenya: Both meet the legal requirement.\n\nPremium cost: Comprehensive premiums are higher; TPO premiums are lower.",
      },
      {
        heading: "When should you choose comprehensive?",
        body: "Comprehensive insurance is recommended when:\n\nYour vehicle is less than 5 to 7 years old.\n\nYour vehicle's market value exceeds KES 500,000.\n\nYour vehicle is financed: most lenders require comprehensive cover.\n\nYou operate in high-risk areas with elevated theft rates.\n\nYou cannot afford to self-fund major repairs or replacement.",
      },
      {
        heading: "When is TPO sufficient?",
        body: "Third party only insurance may be the right choice when:\n\nYour vehicle is older (typically 8+ years) with a lower market value.\n\nThe annual premium for comprehensive cover approaches the vehicle's value.\n\nYou have savings to cover potential repair costs.\n\nYou are on a tight budget and need legal compliance at minimum cost.",
      },
      {
        heading: "How to decide",
        body: "A rule of thumb: if a year of comprehensive cover costs more than about 10% of what the car would sell for today, TPO may make more economic sense.\n\nHowever, always consider your personal financial resilience. If you cannot afford to replace your vehicle out of pocket in the event of theft or total loss, comprehensive cover provides crucial financial protection.",
      },
    ],
    published: "2026-03-15",
    updated: "2026-12-22",
    related: [
      "third-party-insurance-cost",
      "what-is-an-excess",
      "how-to-buy-insurance-online",
    ],
  },
  {
    slug: "how-motor-insurance-works",
    title: "How motor insurance works in Kenya",
    metaTitle: "How Motor Insurance Works in Kenya",
    metaDescription:
      "A complete beginner's guide to motor insurance in Kenya. Understand how policies work, what premiums are, how claims are processed, and what cover you need by law.",
    summary:
      "A complete beginner's guide to motor insurance. Understand premiums, policies, excesses, claims, and what cover you need by law.",
    intro:
      "Motor insurance can seem complex, but understanding its fundamentals helps you make better coverage decisions. This guide explains how motor insurance works in Kenya, from buying a policy to making a claim.",
    sections: [
      {
        heading: "What is motor insurance?",
        body: "Motor insurance is a contract between you (the policyholder) and an insurance company (the underwriter). You pay a premium, a fixed amount, and in return the insurer agrees to cover certain financial losses you may suffer as a result of owning or operating your vehicle.\n\nIn Kenya, motor vehicle insurance is regulated by the Insurance Regulatory Authority (IRA), which licenses all underwriters and intermediaries operating in the market.",
      },
      {
        heading: "Who does what",
        body: "Understanding who does what in motor insurance:\n\nPolicyholder: you, the vehicle owner who buys the insurance.\n\nUnderwriter: the licensed insurance company that takes on the financial risk.\n\nInsurance intermediary: a licensed agent or digital platform (like Wheelswise) that connects you with underwriters.\n\nIRA: the Insurance Regulatory Authority of Kenya, the government body that licenses and supervises insurers and intermediaries.",
      },
      {
        heading: "What is a premium?",
        body: "A premium is the amount you pay for your insurance cover. Motor insurance premiums in Kenya are calculated based on several factors:\n\nThe type of cover (comprehensive is higher than TPO).\n\nYour vehicle's value (higher value means a higher premium for comprehensive cover).\n\nMotor type (private, commercial, PSV, motorbike).\n\nVehicle age and make/model.\n\nAny additional benefits selected.\n\nPremiums are typically paid annually, though some underwriters offer installment options.",
      },
      {
        heading: "What is an excess (deductible)?",
        body: "An excess is your contribution towards a claim before the insurer pays the remainder. For example, if your policy has a KES 7,500 excess and you make a KES 50,000 claim, you pay KES 7,500 and the insurer covers KES 42,500.\n\nExcesses are standard in comprehensive policies. They reduce the insurer's exposure to small claims and help keep premiums lower.",
      },
      {
        heading: "How does a claim work?",
        body: "When you suffer an insured loss:\n\n1. Notify your underwriter immediately. Delay can affect your claim.\n\n2. Do not admit liability at the scene of an accident.\n\n3. Gather evidence: photos, witness contacts, a police abstract.\n\n4. Submit a formal claim to the underwriter with supporting documents.\n\n5. The underwriter assesses the claim and determines the payout.\n\n6. Payment is made directly to you or a repair facility.",
      },
      {
        heading: "What is an insurance certificate?",
        body: "Your insurance certificate is the official document proving you have valid motor insurance cover. It includes your policy number, vehicle registration, cover period, and the name of your underwriter.\n\nKenyan certificates are digital. Insurers issue them through DMVIC, a system run by the Association of Kenya Insurers (AKI), and anyone can check one by dialling *352#. On Wheelswise, your certificate is issued as soon as your payment is confirmed.",
      },
    ],
    published: "2026-03-15",
    updated: "2026-12-22",
    related: [
      "motor-insurance-claim",
      "what-is-an-excess",
      "insurance-certificate-explained",
    ],
  },
  {
    slug: "what-is-an-excess",
    title: "What is an insurance excess? A guide for Kenyan motorists",
    metaTitle: "Insurance Excess Explained for Kenyan Drivers",
    metaDescription:
      "How the excess (deductible) on a Kenyan motor policy works, how it changes what a claim pays, and how to choose the right level for your policy.",
    summary:
      "Learn how insurance excesses (deductibles) work in Kenya, how they affect your claims, and how to choose the right level for your policy.",
    intro:
      "An insurance excess (also called a deductible) is one of the most misunderstood parts of motor insurance. Knowing how excesses work helps you choose the right policy and avoid surprises when you make a claim.",
    sections: [
      {
        heading: "What is an insurance excess?",
        body: "An excess is the fixed amount or percentage of a claim that you agree to pay yourself before your insurer pays the remainder. It is your share of the risk under a comprehensive motor insurance policy.\n\nFor example: if your claim is for KES 80,000 and your policy excess is KES 7,500, you pay KES 7,500 and your insurer covers the remaining KES 72,500.",
      },
      {
        heading: "Types of excess in Kenya",
        body: "Kenyan motor insurance policies typically use a percentage-based excess with a minimum floor amount:\n\nStandard excess: often written as '5% minimum KES 7,500', meaning 5% of the claim value, with a minimum payment of KES 7,500 regardless of claim size.\n\nBasic excess: a flat amount that applies to all claims.\n\nCompulsory excess: a mandatory excess set by the underwriter, usually non-negotiable.\n\nVoluntary excess: an additional excess you can choose to accept in exchange for a lower premium.",
      },
      {
        heading: "How does an excess affect your premium?",
        body: "A higher excess generally means a lower premium, and vice versa. By agreeing to bear more of the risk yourself, you reduce the insurer's exposure, and it passes some of the saving to you as a lower annual premium.\n\nThis makes voluntary excess a useful tool if you are confident in your driving and want to reduce your annual insurance cost.",
      },
      {
        heading: "What is excess protector?",
        body: "Excess protector (or excess waiver) is an optional add-on offered by many underwriters. When you make an own-damage claim, it pays the standard excess for you, so that part of the claim costs you nothing.\n\nRead what it leaves out. Many policies charge other excesses that excess protector does not cover, such as a theft excess or an extra excess for young or inexperienced drivers.\n\nOn Wheelswise, some underwriter plans include excess protector as an optional benefit you can add before checkout.",
      },
      {
        heading: "When does the excess not apply?",
        body: "Excesses typically apply to own-damage claims (damage to your vehicle). Third-party liability claims, where the insurer is paying another person for injury or property damage you caused, usually do not have a deductible. The insurer covers the full third-party claim on your behalf.",
      },
    ],
    published: "2026-03-15",
    updated: "2026-12-22",
    related: [
      "motor-insurance-claim",
      "comprehensive-vs-third-party",
      "motor-insurance-for-new-drivers",
    ],
  },
  {
    slug: "how-to-buy-insurance-online",
    title: "How to buy motor insurance online in Kenya",
    metaTitle: "How to Buy Motor Insurance Online in Kenya",
    metaDescription:
      "A step-by-step guide to buying motor insurance online in Kenya. Compare quotes, choose a plan, enter your vehicle details, and pay via M-Pesa in under 5 minutes.",
    summary:
      "A step-by-step guide to getting your motor insurance entirely online, from choosing your cover to paying via M-Pesa and downloading your certificate.",
    intro:
      "You can buy motor insurance in Kenya without visiting an agent's office. This step-by-step guide covers getting a quote, comparing plans and downloading your certificate.",
    sections: [
      {
        heading: "Step 1: Choose your cover type",
        body: "Your first decision is the type of cover you need: Comprehensive or Third Party Only (TPO).\n\nComprehensive cover protects your vehicle and covers third-party liability. TPO is Kenya's legal minimum: it covers third-party injuries and property damage only.\n\nIf your vehicle is relatively new or high-value, comprehensive is typically the better choice.",
      },
      {
        heading: "Step 2: Select your motor type",
        body: "Different motor types attract different insurance rates. You will choose between:\n\nPrivate vehicles (cars for personal use).\n\nCommercial vehicles (pick-ups, lorries, delivery vans).\n\nPublic Service Vehicles, or PSVs (matatus, taxis, buses).\n\nMotorbikes (boda bodas and other two-wheelers).\n\nChoose the category that accurately reflects how your vehicle is used, as this affects your premium and whether a claim will be paid.",
      },
      {
        heading: "Step 3: Enter your vehicle value",
        body: "For comprehensive cover, you enter your vehicle's current market value. This is used to calculate your premium, which is generally a percentage of the vehicle's value.\n\nFor TPO, the vehicle value matters less since the policy does not cover own-vehicle damage. Some plans also ask for seating capacity or tonnage for commercial vehicles and PSVs.",
      },
      {
        heading: "Step 4: Compare plans from underwriters",
        body: "Wheelswise shows plans from several IRA-licensed underwriters side by side, with the annual premium, excess, cover period and optional add-ons for each.\n\nReview the plans carefully, paying attention to the excess level and any included benefits like excess protector or emergency roadside assistance.",
      },
      {
        heading: "Step 5: Enter your vehicle details",
        body: "You will need your vehicle's registration number, chassis number, make, model, and year of manufacture. Wheelswise has a vehicle lookup that can fill in most of these details: enter your registration number and it retrieves the rest.\n\nIf your vehicle is not found in the registry, you can enter the details manually.",
      },
      {
        heading: "Step 6: Pay via M-Pesa and get your certificate",
        body: "Before you pay, Wheelswise checks whether the car already has cover on DMVIC, so you don't end up paying for two policies on one car.\n\nYou then pay via M-Pesa STK Push: the payment prompt goes straight to your phone. Enter your M-Pesa PIN to confirm. Once the payment is verified, your insurance certificate is generated and ready to download from your dashboard.",
      },
    ],
    published: "2026-03-15",
    updated: "2026-12-22",
    related: [
      "comprehensive-vs-third-party",
      "insurance-certificate-explained",
      "check-motor-insurance-certificate",
    ],
  },
  {
    slug: "motor-insurance-for-new-drivers",
    title: "Motor insurance for new drivers in Kenya",
    metaTitle: "Motor Insurance for New Drivers in Kenya",
    metaDescription:
      "New driver in Kenya? What first-time drivers need to know about motor insurance: cover types, what affects the premium and the excess, and how to get insured.",
    summary:
      "What a first-time driver needs to know about motor insurance in Kenya: cover types, costs, and practical tips for getting insured.",
    intro:
      "Getting your first motor insurance policy as a new driver in Kenya can feel overwhelming. This guide covers what a first-time driver needs to know, from choosing the right cover to understanding what affects the price.",
    sections: [
      {
        heading: "Is motor insurance mandatory for new drivers in Kenya?",
        body: "Yes. Every motor vehicle used on a road in Kenya must be insured at least against third-party risks, whether the driver is new or experienced. Using a vehicle without that cover is an offence under section 4 of the Insurance (Motor Vehicle Third Party Risks) Act (Cap. 405): the court can fine or jail the person responsible and disqualify them from holding a driving licence.",
      },
      {
        heading: "What type of insurance should a new driver get?",
        body: "As a new driver, your choice depends on your vehicle:\n\nIf you drive a newer or financed vehicle, comprehensive cover is strongly recommended. New drivers have more minor accidents than experienced ones, and comprehensive cover protects you from significant repair costs.\n\nIf you drive an older, lower-value vehicle, TPO may be sufficient and is more affordable, though you will bear all costs for damage to your own vehicle.",
      },
      {
        heading: "What affects insurance costs for new drivers?",
        body: "Kenyan motor premiums are set mostly by the vehicle, not the driver, so a new driver usually pays the same premium as anyone else for the same car and plan. What sets your premium:\n\nYour vehicle's age and market value.\n\nMotor type (private, commercial, PSV, motorbike).\n\nYour chosen underwriter and plan.\n\nOptional add-ons (excess protector, etc.).\n\nWhere inexperience can cost you is the excess. Many comprehensive policies charge an extra excess when the driver is young or has held a licence for a short time, so read the plan's excess terms before you buy.",
      },
      {
        heading: "Tips for new drivers getting insured",
        body: "Practical advice for first-time insurance buyers:\n\nCompare several underwriters: premiums vary for the same vehicle.\n\nConsider excess protector if you are worried about accident costs.\n\nMake sure the vehicle details on your policy are accurate. Errors can invalidate your cover.\n\nKeep a copy of your insurance certificate on your phone.\n\nNote your underwriter's claims contact number before you need it.",
      },
      {
        heading: "How to get insured as a new driver on Wheelswise",
        body: "Getting your first motor insurance policy takes under 5 minutes:\n\n1. Visit Wheelswise and click 'Get a Quote'.\n\n2. Select your cover type and motor category.\n\n3. Browse plans from multiple underwriters.\n\n4. Enter your vehicle and personal details.\n\n5. Create your account and pay via M-Pesa.\n\n6. Download your insurance certificate immediately.\n\nNo agents, no office visits, no paperwork.",
      },
    ],
    published: "2026-03-15",
    updated: "2026-12-22",
    related: [
      "what-is-an-excess",
      "comprehensive-vs-third-party",
      "how-to-buy-insurance-online",
    ],
  },
  {
    slug: "insurance-certificate-explained",
    title: "Understanding your motor insurance certificate",
    metaTitle: "Motor Insurance Certificates in Kenya Explained",
    metaDescription:
      "What is a motor insurance certificate in Kenya? Learn what your insurance certificate contains, why it matters, how to download it, and what to do if you lose it.",
    summary:
      "What your motor insurance certificate is, what it contains, why it matters, and how to download or replace it.",
    intro:
      "Your motor insurance certificate is the document that proves your vehicle is insured. This guide explains what it is, what information it contains, and how to get and manage yours.",
    sections: [
      {
        heading: "What is a motor insurance certificate?",
        body: "A motor insurance certificate (also called a certificate of insurance) is an official document issued by your underwriter confirming that your vehicle has valid insurance cover. It is your legal proof that you meet Kenya's motor insurance requirement.\n\nKenyan certificates are now issued digitally through DMVIC, the certificate system run by the Association of Kenya Insurers (AKI), and each one can be checked against that record.",
      },
      {
        heading: "What information does it contain?",
        body: "Your insurance certificate includes:\n\nPolicy number: your unique policy identifier.\n\nCertificate number: the certificate's own reference.\n\nVehicle registration number.\n\nVehicle make and model.\n\nChassis/VIN number.\n\nPolicyholder name and ID number.\n\nType of cover (Comprehensive or TPO).\n\nCover period (start date and end date).\n\nName of the underwriter.\n\nDate of issue.",
      },
      {
        heading: "Is the certificate the same as the policy document?",
        body: "No. The insurance certificate is a summary document proving cover exists. The full policy document (policy wording) contains all the detailed terms and conditions, exclusions, and claims procedures.\n\nKeep both. You show the certificate when asked for proof of insurance, and you need the policy document when you make a claim.",
      },
      {
        heading: "When do you receive your certificate?",
        body: "On Wheelswise, your insurance certificate is generated as soon as your payment is confirmed. You can download it from your dashboard under the Policies tab, so you don't wait for a paper document to be couriered.",
      },
      {
        heading: "What happens if you lose your certificate?",
        body: "If you lose your certificate, log into your Wheelswise dashboard and navigate to the Policies tab. Your certificate is available for re-download at any time during the cover period. If you experience any issues, contact our support team.",
      },
    ],
    published: "2026-03-15",
    updated: "2026-12-22",
    related: [
      "check-motor-insurance-certificate",
      "how-to-buy-insurance-online",
      "how-motor-insurance-works",
    ],
  },
];

GUIDES.push(
  {
    slug: "third-party-insurance-cost",
    title: "How much is third-party insurance in Kenya?",
    metaTitle: "How Much Is Third Party Insurance in Kenya?",
    metaDescription:
      "What decides the price of third party only motor insurance in Kenya, the levies added to every premium, and how to get the exact figure for your vehicle.",
    summary:
      "What sets the price of third party only cover for a car, a commercial vehicle or a motorbike, and the levies added on top.",
    intro:
      "Third party only cover is the cheapest motor insurance you can legally drive on. Its price doesn't follow your vehicle's value the way comprehensive cover does. Underwriters charge a set premium for each class of vehicle, so a ten-year-old saloon and a new one cost about the same to insure this way.",
    sections: [
      {
        heading: "What sets the price",
        body: "There is no official price list. Each insurer files its own rates under the Insurance Act, which is why two quotes for the same vehicle can differ.\n\nThe premium depends on what kind of vehicle it is and how it is used, not on what it is worth.\n\nPrivate cars: one premium for a car used for personal and domestic trips.\n\nCommercial vehicles: the premium rises with the tonnage, and with whether the vehicle carries its owner's goods or other people's.\n\nMotorbikes: their own class, priced separately from cars. A boda boda carrying paying passengers needs public service vehicle cover, which is priced differently from a bike for private use.",
      },
      {
        heading: "Levies on top of the premium",
        body: "Two levies are charged on every premium: a training levy of 0.2% and a Policyholders' Compensation Fund levy of 0.25%. The policy also carries KES 40 stamp duty. Quotes usually show these on top of the premium, so on a KES 10,000 premium they add KES 85: KES 20, KES 25 and KES 40.",
      },
      {
        heading: "What the price doesn't buy",
        body: "Third party only cover pays other people when you cause an accident. It pays nothing towards your own vehicle, whether it is damaged in a crash, stolen or burnt.\n\nIf you couldn't afford to repair or replace the vehicle yourself, get a comprehensive quote as well and compare the two before you decide.",
      },
      {
        heading: "Getting your exact price",
        body: "The quickest way to know what you'll pay is a quote. Choose third party only on Wheelswise, pick the vehicle class, and the plans show each underwriter's price. You pay with M-Pesa and the certificate is ready to download once the payment goes through.\n\nWheelswise sells third party only cover for private cars, commercial vehicles and motorbikes. PSVs are insured on comprehensive plans.",
      },
    ],
    published: "2026-12-22",
    updated: "2026-12-22",
    related: [
      "comprehensive-vs-third-party",
      "how-to-buy-insurance-online",
      "check-motor-insurance-certificate",
    ],
  },
  {
    slug: "motor-insurance-claim",
    title: "How to make a motor insurance claim in Kenya",
    metaTitle: "How to Make a Motor Insurance Claim in Kenya",
    metaDescription:
      "What to do after an accident or theft in Kenya: reporting to the police and your insurer, the documents a claim needs, the assessor's visit and the excess.",
    summary:
      "What to do at the scene, the documents an insurer asks for, and what happens between the assessor's visit and the repair.",
    intro:
      "A claim moves fastest when the insurer hears about it early and gets the right documents. This guide takes you through a claim in the order it happens, after an accident or a theft.",
    sections: [
      {
        heading: "At the scene",
        body: "Make the scene safe and get help for anyone who is hurt. Then:\n\nPhotograph every vehicle involved, the number plates, the road and the damage.\n\nWrite down the other drivers' names, phone numbers and insurers, and the names and numbers of any witnesses.\n\nDon't admit fault, offer money or agree to pay for anyone's repairs. Your insurer decides liability, and a promise made at the roadside can count against your claim.",
      },
      {
        heading: "Report it to the police",
        body: "Report the accident or theft at the nearest police station and note the OB (Occurrence Book) number you are given. Insurers need the police abstract issued against that report for any accident or theft claim, and the standard private car policy asks you to report a theft to the police immediately.",
      },
      {
        heading: "Tell your insurer straight away",
        body: "Call the underwriter on the claims number in your policy documents as soon as you can. Policies set a deadline for reporting a claim, and a late report can be refused.\n\nIf you bought the policy on Wheelswise, the claim is still handled by the underwriter, and Med-Gen can help you deal with them.",
      },
      {
        heading: "Documents insurers usually ask for",
        body: "A completed claim form from the underwriter.\n\nThe police abstract.\n\nA copy of your ID and of the driver's licence.\n\nProof that you own the vehicle, such as a copy of the logbook.\n\nProof of the amount you are claiming: photos of the damage and a repair estimate.\n\nThe underwriter may ask for more, depending on what happened.",
      },
      {
        heading: "The assessor and the repair",
        body: "For damage to your own vehicle, the insurer sends an assessor to inspect it and agree the cost of repair. The work is usually done at a garage the insurer approves. You pay your excess to the garage and the insurer pays the rest.",
      },
      {
        heading: "If someone claims against you",
        body: "If another driver or an injured person writes to you, or you are served with court papers, send them to your insurer at once and don't reply yourself. Under a third-party or comprehensive policy, the insurer deals with claims made against you.",
      },
      {
        heading: "How long the insurer has",
        body: "The Insurance Regulatory Authority's claims guidelines require an insurer to acknowledge your documents within two working days of receiving them.\n\nOnce it has everything it needs, section 203 of the Insurance Act gives the insurer 90 days from the date you reported the claim to pay it. If a claim stalls past that, contact the underwriter in writing, and contact us if you bought the policy on Wheelswise.",
      },
    ],
    published: "2026-12-22",
    updated: "2026-12-22",
    related: [
      "what-is-an-excess",
      "how-motor-insurance-works",
      "check-motor-insurance-certificate",
    ],
  },
  {
    slug: "check-motor-insurance-certificate",
    title: "How to check whether a motor insurance certificate is valid",
    metaTitle: "Check If a Motor Insurance Certificate Is Valid",
    metaDescription:
      "How to confirm a Kenyan motor insurance certificate through DMVIC, why it's worth checking before you buy a used car or hire a vehicle, and what to do with a fake.",
    summary:
      "Confirm a certificate through DMVIC before you buy a used car, hire a vehicle or rely on another driver's cover.",
    intro:
      "A certificate on a windscreen or a PDF on a phone proves nothing by itself. Kenyan motor certificates are issued through DMVIC (Digital Motor Vehicle Insurance Certificate), the certificate system run by the Association of Kenya Insurers (AKI), so the record behind a certificate can be checked.",
    sections: [
      {
        heading: "Three ways to check",
        body: "By USSD: dial *352# on any phone and follow the prompts. You enter the vehicle's registration or chassis number and the certificate number.\n\nWith the Bima Yangu app: AKI's app for Android and iPhone scans the QR code printed on the certificate and tells you whether it is genuine, expired, invalid or not yet started.\n\nOn the DMVIC portal: verify.dmvic.com searches the certificate database after you log in with a one-time code. A search there is paid.",
      },
      {
        heading: "If a certificate doesn't check out",
        body: "Don't rely on it. Ask the insurer named on the certificate to confirm the cover in writing. A forged certificate is a crime, so report it to the police.\n\nIf it is your own certificate and it doesn't show up, contact the underwriter, or contact us if you bought it on Wheelswise.",
      },
      {
        heading: "When it's worth checking",
        body: "Before you buy a used car, check that the cover the seller mentions exists and who it is with.\n\nBefore you hire a car, a matatu or a truck, check that it is insured for the job.\n\nAfter an accident, check the other driver's cover before you rely on it.\n\nAfter you buy a policy, check that your own certificate shows up.",
      },
      {
        heading: "Before you buy cover on Wheelswise",
        body: "When you buy cover, Wheelswise checks DMVIC for cover already on the car. If it finds some, you see which insurer covers the car and until when, so you don't pay for a second policy on a car that is already insured. You can book the new cover from the first day the car is free, up to 14 days ahead.",
      },
    ],
    published: "2026-12-22",
    updated: "2026-12-22",
    related: [
      "insurance-certificate-explained",
      "how-to-buy-insurance-online",
      "motor-insurance-claim",
    ],
  },
);

export function guideBySlug(slug: string) {
  return GUIDES.find((guide) => guide.slug === slug);
}
