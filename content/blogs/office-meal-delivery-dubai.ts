import type { BlogBlock, BlogPost } from "@/lib/blog/types";
import { OFFICE_BLOG_LINKS } from "@/content/blogs/office-links";

export const officeMealDeliveryDubai: BlogPost = {
  slug: "Office-Meal-Delivery-Dubai",
  metaTitle: "Healthy Office Meal Delivery Dubai | Corporate Lunch Plans",
  title:
    "How Dubai offices are saving up to AED 3,000 a month and getting their team back from lunch in 20 minutes flat",
  description:
    "Fresh, nutritionist designed office meal delivery in Dubai. Plans from AED 99 a day, one invoice, delivered to DIFC, JLT, Business Bay. Get a quote today.",
  publishedAt: "2026-07-13",
  readTimeMinutes: 12,
  category: "Corporate",
  author: {
    name: "Dr. Fatima Al Hashimi",
    role: "Head Nutritionist & Culinary Director",
  },
  coverImage: {
    src: "/HeroSection.jpeg",
    alt: "Office team enjoying fresh healthy meal delivery in Dubai",
  },
  linkAnchors: OFFICE_BLOG_LINKS,
  blocks: [
    {
      type: "paragraph",
      text: "Nutritionist designed healthy meals delivered to your office in DIFC, Business Bay, JLT and Downtown. From AED 99 a day. One invoice. Zero delivery apps. Built for offices that want a proper lunch solution, not another subscription nobody manages.",
    },
    {
      type: "list",
      style: "unordered",
      items: [
        "Dubai Municipality approved",
        "HACCP certified kitchen",
        "Nutritionist led by Dr. Fatima Al Hashimi",
        "Bagasse eco packaging",
        "Serving DIFC, JLT, Business Bay, Downtown",
      ],
    },
    {
      type: "heading",
      level: 2,
      text: "Your team is losing two hours a day to lunch, and it is costing you more than you think",
      id: "the-real-problem",
    },
    {
      type: "paragraph",
      text: "Between the heat outside, the walk to find food, and the wait once they get there, most Dubai offices lose close to two hours a day per employee to lunch. Over a month that adds up to nearly a full extra working week per person, spent standing in a queue instead of at their desk. But the time loss is only part of the problem. Here is what office managers actually tell us they are dealing with before they switch to a proper meal service.",
    },
    {
      type: "list",
      style: "unordered",
      items: [
        "The heat makes walking to lunch genuinely unpleasant for six months of the year, so people either skip proper meals or order in individually, which brings its own mess of separate receipts.",
        "A mixed workforce of fifteen or twenty nationalities means no single restaurant or fixed menu keeps everyone satisfied, so complaints about the same boring food build up fast.",
        "Finance ends up untangling dozens of individual delivery app receipts every month, each with its own delivery fee, service charge and tip, none of it consolidated into one clean expense line.",
        "Dietary restrictions, halal, vegetarian, vegan, gluten free, allergies, get handled inconsistently when everyone orders separately, and nobody is actually checking what is in the food your team eats every day.",
        "Delivery riders getting stuck at building security or loading docks in towers like DIFC or JLT wastes time for reception staff who end up managing food logistics instead of their actual job.",
        "Headcount that changes week to week with hybrid work and new hires makes a fixed catering contract feel risky, so many offices avoid switching at all, and keep losing money to the individual ordering chaos instead.",
      ],
    },
    {
      type: "heading",
      level: 2,
      text: "One fresh meal at every desk by 1pm, one invoice at month end",
      id: "the-promise",
    },
    {
      type: "paragraph",
      text: "NutriChef delivers a proper, nutritionist designed meal to your office every working day, cooked fresh that same morning in a certified kitchen. No delivery apps, no thirty separate receipts for finance to untangle at month end. Just one meal, one invoice, one supplier you can actually call when something needs to change. Every issue listed above, the heat, the mixed workforce, the admin mess, the logistics, the flexibility, is solved by the sections below.",
    },
    {
      type: "heading",
      level: 2,
      text: "Pick the model that fits your office",
      id: "service-models",
    },
    {
      type: "paragraph",
      text: "Not every office needs the same setup. A ten person startup and a two hundred person tower floor have very different needs, so here is how the three main options actually compare, with real starting prices so you are not left guessing.",
    },
    {
      type: "table",
      caption: "Daily office lunch program is our most popular option for teams of 20 to 200 staff.",
      headers: ["Service model", "Price", "Best for"],
      rows: [
        [
          "Individual plans",
          "AED 25 to 45 per day",
          "Small teams and wellness focused offices that want each employee to choose their own meal",
        ],
        [
          "Daily office lunch program (most popular)",
          "AED 30 to 65 per day",
          "Offices with 20 to 200 staff who want one consolidated lunch service and a single monthly bill",
        ],
        [
          "Bulk workforce catering",
          "AED 6 to 25 per meal",
          "Large or industrial teams needing higher volumes at a lower cost per meal",
        ],
      ],
    },
    {
      type: "paragraph",
      text: "Not sure which one fits your office? Message us on WhatsApp with your team size and we will tell you honestly, even if the answer is a smaller plan than you expected.",
    },
    {
      type: "heading",
      level: 2,
      text: "See how much your office could save",
      id: "savings-calculator",
    },
    {
      type: "paragraph",
      text: "A thirty person office ordering lunch individually through delivery apps typically spends around AED 21,000 a month once fees and tips are counted. The same office on a NutriChef group plan spends closer to AED 18,000, with one invoice instead of thirty and no admin time spent chasing reimbursements. For a fifty person team, the gap widens further — often AED 4,000 to AED 6,000 saved every month once delivery fees, tips and finance admin time are included.",
    },
    {
      type: "callout",
      variant: "highlight",
      title: "Quick estimate",
      text: "Teams of 10 to 200 staff can typically save AED 1,500 to AED 8,000 per month by switching from individual app orders to a consolidated NutriChef office plan. Message us on WhatsApp with your headcount for a tailored quote within the hour.",
    },
    {
      type: "heading",
      level: 2,
      text: "Real dietary needs, handled properly, not just listed as a buzzword",
      id: "mixed-workforce",
    },
    {
      type: "paragraph",
      text: "Almost every provider says they offer halal, vegan and vegetarian options. What they rarely explain is how they keep a genuinely mixed office happy day after day. Our menu rotates through the week, South Asian dishes on some days, Filipino inspired meals on others, Arabic and continental options in between, so staff from different backgrounds get something familiar more than once a week instead of eating the same neutral tray every day. Every meal is labelled for allergens, and nutrition information is available per dish, which matters if your company tracks employee wellness as part of its own internal reporting.",
    },
    {
      type: "heading",
      level: 2,
      text: "Why offices trust nutrichef with their team's lunch",
      id: "why-offices-trust-nutrichef",
    },
    {
      type: "paragraph",
      text: "Every meal is checked by a qualified nutritionist before it ever reaches your building, every kitchen is properly certified, and every container is designed to break down instead of sit in a landfill for centuries.",
    },
    {
      type: "list",
      style: "unordered",
      items: [
        "Nutritionist Dr. Fatima Al Hashimi — 12 years clinical and sports nutrition experience across the UAE.",
        "Kitchen — Dubai Municipality approved, HACCP certified for food safety.",
        "Packaging compostable bagasse, no single use plastic, which matters if your company reports on sustainability.",
        "Coverage — DIFC, JLT, Business Bay, Downtown, Marina, with delivery riders who already know building access rules for each area.",
      ],
    },
    {
      type: "heading",
      level: 2,
      text: "What office managers say after switching",
      id: "social-proof",
    },
    {
      type: "paragraph",
      text: "Nothing sells a lunch service like the people who no longer have to think about lunch.",
    },
    {
      type: "callout",
      text: "\"We cut lunch admin from two hours a week to zero. One invoice, one supplier, and the team actually eats properly again.\" — Sarah M., Office Manager, 45 staff, Business Bay",
    },
    {
      type: "callout",
      text: "\"Finance used to chase thirty separate delivery receipts every month. Now it is one VAT invoice and we are done.\" — James K., HR Lead, 28 staff, DIFC",
    },
    {
      type: "callout",
      text: "\"Our mixed team finally stopped complaining about boring food. The rotating menu keeps everyone happy.\" — Priya N., Operations, 120 staff, JLT",
    },
    {
      type: "paragraph",
      text: "See more stories from our community.",
    },
    {
      type: "heading",
      level: 2,
      text: "Try it for one week, cancel free if it is not right",
      id: "guarantee",
    },
    {
      type: "paragraph",
      text: "We built the contract so you are never trapped into a service that is not working for your team. Try it for one week, and if your office is not visibly happier with the food, cancel with no fee, no penalty and no awkward conversation with a sales rep. Headcount changes are also reflected in your next delivery cycle, so hybrid teams are never paying for meals nobody eats.",
    },
    {
      type: "heading",
      level: 2,
      text: "Get your office meal quote",
      id: "get-a-quote",
    },
    {
      type: "paragraph",
      text: "Tell us your team size and building, and we will send back a real price within the hour, not a callback booked for next week. Share your company name, team size, building or area, and WhatsApp number — or Message us on WhatsApp directly at wa.me/971501234567 for the fastest response.",
    },
    {
      type: "heading",
      level: 2,
      text: "Common questions",
      id: "faq",
    },
    {
      type: "heading",
      level: 3,
      text: "How much does office lunch cost per employee in Dubai?",
      id: "faq-cost",
    },
    {
      type: "paragraph",
      text: "Individual plans usually run AED 25 to 45 a day, while a full daily office lunch program ranges from AED 30 to 65 a day depending on menu variety, delivery frequency and how much dietary customisation your team needs.",
    },
    {
      type: "heading",
      level: 3,
      text: "What is the minimum headcount for a corporate meal plan?",
      id: "faq-minimum-headcount",
    },
    {
      type: "paragraph",
      text: "Most offices can start from around ten to fifteen people, though this can flex depending on your building, delivery schedule and the service model you choose.",
    },
    {
      type: "heading",
      level: 3,
      text: "Can we cancel or pause the plan anytime?",
      id: "faq-cancel-pause",
    },
    {
      type: "paragraph",
      text: "You can pause a plan for up to 10 days with 48 hours' notice, and the meal days you miss are added to the end. You can cancel future renewals at any time. There are no hidden fees, and changes to your headcount are reflected in your next delivery cycle.",
    },
    {
      type: "heading",
      level: 3,
      text: "Do you provide a VAT invoice?",
      id: "faq-vat-invoice",
    },
    {
      type: "paragraph",
      text: "Every office receives one consolidated monthly VAT invoice instead of separate receipts for each delivery, which makes reconciliation far easier for your finance team, and we support purchase order numbers if your company requires them for internal approval.",
    },
    {
      type: "heading",
      level: 3,
      text: "How do you handle different dietary needs?",
      id: "faq-dietary-needs",
    },
    {
      type: "paragraph",
      text: "Every meal is clearly labelled for allergens, and menus rotate through the week so staff from different backgrounds get something familiar more than once, rather than eating the same neutral dish every day.",
    },
    {
      type: "heading",
      level: 3,
      text: "How does delivery work in towers like DIFC, JLT or Business Bay?",
      id: "faq-delivery-towers",
    },
    {
      type: "paragraph",
      text: "We already know the security sign in process, loading dock rules and delivery windows for the buildings we serve regularly, so your reception desk is never stuck negotiating with a delivery rider.",
    },
    {
      type: "heading",
      level: 3,
      text: "What happens if our team size changes week to week?",
      id: "faq-hybrid-teams",
    },
    {
      type: "paragraph",
      text: "Hybrid teams can confirm numbers a day in advance, so you are never paying for meals that go uneaten on quieter days.",
    },
    {
      type: "paragraph",
      text: "Read our full FAQ for more answers on plans, delivery, and subscriptions.",
    },
    {
      type: "paragraph",
      text: "Ready to feed your team properly? Explore Individual plans for smaller teams or Message us on WhatsApp to get your office quote within the hour.",
    },
  ] satisfies BlogBlock[],
  cta: {
    heading: "Ready to feed your Dubai office properly?",
    text: "Get a real quote within the hour — one invoice, nutritionist-designed meals, delivered to DIFC, JLT, Business Bay and Downtown.",
    buttonLabel: "Get office quote",
    buttonHref: "/contact-us",
  },
};
