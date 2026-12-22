import { Bike, Bus, Car, Truck, type LucideIcon } from "lucide-react";

/**
 * The vehicle classes Wheelswise insures, one page each under
 * /motor-insurance/<slug>. `covers` must match what the purchase flow sells:
 * third party only is offered for private, commercial and motorbike, and the
 * motor-type step lists every class for comprehensive.
 */

type Cover = "COMPREHENSIVE" | "THIRD_PARTY";

export type VehicleCover = {
  slug: string;
  /** As in breadcrumbs and cards: "Private Cars". */
  name: string;
  /** In running text: "private cars". */
  plural: string;
  icon: LucideIcon;
  /** The everyday examples the purchase flow shows for the class. */
  examples: string;
  /** The text of links to the page. */
  linkLabel: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  covers: Cover[];
  /** What each cover sold for the class does, after "Cover name: ". */
  coverNotes: Partial<Record<Cover, string>>;
  sections: { heading: string; paragraphs: string[] }[];
  quoteNeeds: string[];
  /** Guides to read next, by slug. */
  guides: string[];
  ctaHeading: string;
};

export const VEHICLE_COVERS: VehicleCover[] = [
  {
    slug: "private-car",
    name: "Private Cars",
    plural: "private cars",
    icon: Car,
    examples: "Saloons, SUVs, hatchbacks and other cars for personal use",
    linkLabel: "Private car insurance",
    metaTitle: "Private Car Insurance in Kenya",
    metaDescription:
      "Comprehensive or third-party cover for a car you use privately in Kenya: what sets the premium, why the value you declare matters, and what to have ready.",
    h1: "Private car insurance in Kenya",
    intro:
      "A private car policy covers a saloon, SUV or hatchback that carries you, your family and your things, including the drive to work. On Wheelswise you can buy comprehensive or third party only cover for it, compare underwriters and pay with M-Pesa.",
    covers: ["COMPREHENSIVE", "THIRD_PARTY"],
    coverNotes: {
      COMPREHENSIVE:
        "pays for repairs to your own car after an accident, fire or theft, as well as claims from other people. The premium is a percentage of the car's value.",
      THIRD_PARTY:
        "the legal minimum. It pays other people's claims after an accident you cause, and nothing towards your own car.",
    },
    sections: [
      {
        heading: "What counts as private use",
        paragraphs: [
          "Insurers treat a car as private when it is used for social and domestic trips and for getting to and from work. A private policy does not cover the car while it is used for hire or reward.",
          "That matters if you drive for Uber, Bolt or Little, even part time. A car that carries paying passengers needs cover for them, which on Wheelswise means a PSV policy, and an insurer can turn down a claim made while a privately insured car was out working.",
        ],
      },
      {
        heading: "The value you declare",
        paragraphs: [
          "A comprehensive premium is a percentage of the value you insure the car for, so that figure matters. Use what the car would fetch if you sold it today, not what you paid for it.",
          "Overstating the value raises the premium without raising what you can claim: after a theft or a write-off, insurers pay the car's market value at the time, up to the sum insured. Understating it can cut what a claim pays. Some insurers ask for a valuation report from an approved valuer before or soon after cover starts.",
        ],
      },
      {
        heading: "Add-ons worth a look",
        paragraphs: [
          "Underwriters offer optional benefits on top of comprehensive cover, and Wheelswise lists them with their prices before you pay. Excess protector pays the standard excess on an own-damage claim. Political violence and terrorism cover extends the policy to damage from those events, which a standard policy excludes.",
        ],
      },
      {
        heading: "Inspection for older cars",
        paragraphs: [
          "The Traffic (Motor Vehicle Inspection) Rules, 2026, in force since 1 July 2026, require a yearly NTSA inspection for any vehicle more than four years old, private cars included. In June 2026 NTSA said it would announce later when it starts enforcing this for private cars.",
          "The Wheelswise car calendar keeps your car's inspection date next to its insurance and service dates.",
        ],
      },
    ],
    quoteNeeds: [
      "The registration number. Wheelswise looks up most of the car's details from it.",
      "For comprehensive cover, what the car is worth today",
      "Your national ID or passport number and KRA PIN",
      "An M-Pesa line to pay from",
    ],
    guides: [
      "comprehensive-vs-third-party",
      "what-is-an-excess",
      "third-party-insurance-cost",
    ],
    ctaHeading: "Insure your car",
  },
  {
    slug: "commercial-vehicle",
    name: "Commercial Vehicles",
    plural: "commercial vehicles",
    icon: Truck,
    examples: "Trucks, vans, pickups and other vehicles that carry goods",
    linkLabel: "Commercial vehicle insurance",
    metaTitle: "Commercial Vehicle Insurance in Kenya",
    metaDescription:
      "Cover for pickups, vans, lorries and trucks that carry goods in Kenya: how tonnage and use affect the premium, what the policy leaves out, and how to buy online.",
    h1: "Commercial vehicle insurance in Kenya",
    intro:
      "Pickups, vans, lorries and trucks that carry goods are insured as commercial vehicles. Wheelswise sells comprehensive and third party only cover for them, priced by each underwriter for the vehicle's tonnage and use.",
    covers: ["COMPREHENSIVE", "THIRD_PARTY"],
    coverNotes: {
      COMPREHENSIVE:
        "covers damage to the vehicle itself, fire and theft, as well as claims from other road users.",
      THIRD_PARTY:
        "covers claims from other people after an accident the vehicle causes, and nothing for the vehicle.",
    },
    sections: [
      {
        heading: "Tonnage and use set the price",
        paragraphs: [
          "Underwriters rate a commercial vehicle on how much it can carry, so the quote asks for its tonnage. They also want to know whose goods it carries. A pickup moving its owner's stock (own goods) is rated differently from a lorry hired out to carry other people's goods (general cartage).",
          "Choose the plan that matches what the vehicle actually does. If it is insured for one use and crashes while doing another, the insurer can refuse the claim.",
        ],
      },
      {
        heading: "What the motor policy leaves out",
        paragraphs: [
          "A commercial motor policy covers the vehicle and your liability to other people. It does not cover the load. Goods damaged or stolen on the road are claimed under a separate goods in transit policy, which Wheelswise doesn't sell.",
        ],
      },
      {
        heading: "Yearly inspection",
        paragraphs: [
          "Under the Traffic (Motor Vehicle Inspection) Rules, 2026, every commercial vehicle must pass an NTSA inspection once a year, whatever its age. For a vehicle over 3,048 kg tare weight, the annual licence also needs an inspection certificate issued in the 30 days before you apply.",
          "The Wheelswise car calendar keeps the inspection date next to the insurance and service dates, so the renewal doesn't catch you out.",
        ],
      },
    ],
    quoteNeeds: [
      "The registration number",
      "The vehicle's tonnage",
      "For comprehensive cover, what the vehicle is worth today",
      "Your national ID or passport number and KRA PIN",
    ],
    guides: [
      "comprehensive-vs-third-party",
      "motor-insurance-claim",
      "third-party-insurance-cost",
    ],
    ctaHeading: "Insure your commercial vehicle",
  },
  {
    slug: "psv",
    name: "PSVs",
    plural: "PSVs",
    icon: Bus,
    examples:
      "Matatus, buses, taxis and other vehicles that carry paying passengers",
    linkLabel: "PSV insurance",
    metaTitle: "PSV Insurance in Kenya: Matatus, Buses & Taxis",
    metaDescription:
      "Insurance for matatus, buses, taxis and ride-hailing cars in Kenya: why a PSV policy must cover its passengers, how seats affect the premium, and how to buy online.",
    h1: "PSV insurance for matatus, buses and taxis",
    intro:
      "A vehicle that carries paying passengers is a public service vehicle, whether it is a 14-seater matatu, a bus or a car taking Uber and Bolt trips. On Wheelswise, PSVs are insured on comprehensive plans, priced by each underwriter for the number of seats.",
    covers: ["COMPREHENSIVE"],
    coverNotes: {
      COMPREHENSIVE:
        "covers damage to the vehicle, fire and theft, and claims from passengers and other road users.",
    },
    sections: [
      {
        heading: "The passengers must be covered",
        paragraphs: [
          "The Insurance (Motor Vehicle Third Party Risks) Act (Cap. 405) lets an ordinary motor policy leave out the people riding in the vehicle, except where they are carried for hire or reward. A PSV policy therefore has to cover its passengers: if one is hurt, the claim is paid from it.",
          "That is why the quote asks for the seating capacity. Each seat is a person the insurer may have to pay.",
        ],
      },
      {
        heading: "Ride-hailing cars",
        paragraphs: [
          "A car taking Uber, Bolt or Little trips carries paying passengers, so a private policy is the wrong one: it excludes use for hire or reward. Kenya's 2022 ride-hailing regulations also require every car on an app to have valid insurance before it offers rides.",
        ],
      },
      {
        heading: "Badges and inspection",
        paragraphs: [
          "PSV drivers and conductors need an NTSA PSV badge, which is issued to people holding a valid certificate of good conduct. Under the Traffic (Motor Vehicle Inspection) Rules, 2026, every PSV must also pass an NTSA inspection once a year, whatever its age.",
          "The Wheelswise car calendar keeps the vehicle's insurance and inspection dates, and your badge's expiry, on one list.",
        ],
      },
    ],
    quoteNeeds: [
      "The registration number",
      "The seating capacity",
      "What the vehicle is worth today",
      "Your national ID or passport number and KRA PIN",
    ],
    guides: [
      "motor-insurance-claim",
      "check-motor-insurance-certificate",
      "what-is-an-excess",
    ],
    ctaHeading: "Insure your PSV",
  },
  {
    slug: "motorbike",
    name: "Motorbikes",
    plural: "motorbikes",
    icon: Bike,
    examples: "Motorcycles, boda bodas and other two-wheelers",
    linkLabel: "Motorbike insurance",
    metaTitle: "Motorbike & Boda Boda Insurance in Kenya",
    metaDescription:
      "Third-party or comprehensive cover for motorbikes and boda bodas in Kenya: what carrying passengers means for your policy, and how to buy online with M-Pesa.",
    h1: "Motorbike and boda boda insurance",
    intro:
      "Every motorbike on a Kenyan road needs at least third-party cover, whether it is a boda boda carrying passengers all day or a bike for your own trips. Wheelswise sells third party only and comprehensive cover for motorbikes.",
    covers: ["COMPREHENSIVE", "THIRD_PARTY"],
    coverNotes: {
      THIRD_PARTY:
        "the legal minimum. It pays other people's claims after an accident you cause.",
      COMPREHENSIVE: "adds damage to the bike itself, fire and theft.",
    },
    sections: [
      {
        heading: "Carrying passengers",
        paragraphs: [
          "The NTSA (Operation of Motorcycles) Regulations, 2015 treat a boda boda that carries paying passengers as a motorcycle taxi, and require it to have third party public service vehicle insurance. A bike used only for your own trips needs third-party cover at the least.",
          "When you choose a plan, pick one that matches how the bike is used. The same regulations allow one passenger at a time, wearing a helmet and a reflective jacket.",
        ],
      },
      {
        heading: "If the bike is your income",
        paragraphs: [
          "Third-party cover pays nothing towards the bike itself. If it is stolen or written off, replacing it is on you. For a boda boda that earns your living, comprehensive cover pays out the bike's value instead.",
        ],
      },
    ],
    quoteNeeds: [
      "The registration number",
      "For comprehensive cover, what the bike is worth today",
      "Your national ID or passport number and KRA PIN",
    ],
    guides: [
      "third-party-insurance-cost",
      "comprehensive-vs-third-party",
      "check-motor-insurance-certificate",
    ],
    ctaHeading: "Insure your motorbike",
  },
];

export function vehicleCover(slug: string) {
  return VEHICLE_COVERS.find((vehicle) => vehicle.slug === slug);
}
