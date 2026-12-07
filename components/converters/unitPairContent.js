// components/converters/unitPairContent.js
//
// AdSense "Low Value Content" audit fix (Dec 2026, round 2): the 12
// curated unit-converter pages (lib/unitSlugs.js's FEATURED_UNIT_PAIRS)
// previously had just two generic sentences and a formula line — no
// FAQ, no worked examples, no explanation of why anyone actually needs
// this specific conversion. This file gives each of the 12 pairs real,
// specific practical context (who converts this and why) plus two
// genuine FAQs. The numeric worked-example table itself is computed
// on the page from the same convertUnit() the live widget uses (see
// app/converters/unit/[slug]/page.jsx), not duplicated here, so the
// two can never disagree.

const UNIT_PAIR_CONTENT = {
  "sqft-to-marla": {
    context:
      "Marla is a traditional land-measurement unit still used throughout Pakistan and northern India for residential plot sizes — property listings, housing authority allotments, and construction permits are routinely quoted in marla rather than square feet. This conversion is checked mainly by home buyers and sellers translating a plot size between the square-footage figure often used in marketing material and the marla figure used on the actual legal paperwork.",
    faqs: [
      {
        question: "Is a marla the same size everywhere?",
        answer:
          "Mostly, yes — the modern standard used across Pakistan and most of India is 1 marla = 272.25 square feet, and that's what this converter uses. A small number of older regional and pre-standardization deeds use slightly different historical definitions, so always check the figure stated on your specific property document if it's a legal transaction.",
      },
      {
        question: "How many marla are in a typical residential plot?",
        answer:
          "Common residential plot sizes in Pakistan are often quoted directly in marla — 5-marla and 10-marla plots are especially common sizes in new housing developments. Enter your plot's square footage above to get its exact marla equivalent.",
      },
    ],
  },
  "marla-to-kanal": {
    context:
      "Kanal is the next unit up from marla in the same South Asian land-measurement system — 20 marla make one kanal, and larger plots, farmhouses, and agricultural land are typically quoted in kanal rather than marla once a property gets large enough. This conversion is checked mainly when comparing a plot listed in marla against one listed in kanal, or converting a kanal-denominated land record into marla for a smaller subdivision.",
    faqs: [
      {
        question: "How many marla make one kanal?",
        answer:
          "20 marla make one kanal (equivalently, 1 kanal = 5,445 square feet). This is the standard used across Pakistan and most of northern India.",
      },
      {
        question: "When would I use kanal instead of marla?",
        answer:
          "Kanal is the more common unit for larger residential plots, farmhouses, and agricultural land, while marla is used for smaller urban residential plots. Property records can list either depending on the plot's size and the region's convention, which is exactly why this conversion gets searched.",
      },
    ],
  },
  "km-to-miles": {
    context:
      "Kilometers and miles are the two units most of the world splits between for road distances, running and cycling routes, and vehicle speedometers — countries that use the metric system post distances in kilometers, while the US, UK, and a few others still use miles. This conversion is checked constantly by travelers reading foreign road signs, runners comparing race distances across different units, and anyone checking a vehicle's fuel-economy or speed rating against a figure quoted in the other unit.",
    faqs: [
      {
        question: "What's a quick mental-math estimate for km to miles?",
        answer:
          "A rough rule of thumb: multiply kilometers by 0.62 (or divide by 1.6) to get an approximate mile figure. For anything you need to rely on exactly — directions, race pacing, fuel economy — use the precise calculator above rather than the rough estimate.",
      },
      {
        question: "Which countries use miles instead of kilometers for road distances?",
        answer:
          "The United States, the United Kingdom, and Myanmar are the main countries that still use miles for road signage and everyday distance; nearly everywhere else in the world uses kilometers.",
      },
    ],
  },
  "miles-to-km": {
    context:
      "This is the reverse direction of the km-to-miles conversion above — used by anyone starting from a mile figure (a US road sign, a race distance quoted in miles, a car's speedometer) and needing the metric kilometer equivalent, most often when traveling to or comparing data with a metric-system country.",
    faqs: [
      {
        question: "What's a quick mental-math estimate for miles to km?",
        answer:
          "A rough rule of thumb: multiply miles by 1.6 to get an approximate kilometer figure. For anything that needs to be exact, use the precise calculator above rather than the rough estimate.",
      },
      {
        question: "Why do marathon and other race distances sometimes list both units?",
        answer:
          "International race distances are standardized in kilometers (a marathon is 42.195 km), but many English-speaking countries' runners track pace and distance in miles out of habit, so race materials often list both to serve everyone.",
      },
    ],
  },
  "kg-to-lbs": {
    context:
      "Kilograms and pounds are the two most common weight units worldwide — most countries use kilograms for body weight, groceries, and shipping, while the US uses pounds for all of the same things. This conversion is checked heavily for body-weight tracking (gym progress, medical records quoted in the other unit), international shipping and luggage-allowance limits, and recipe ingredient weights from a cookbook using the other system.",
    faqs: [
      {
        question: "What's a quick mental-math estimate for kg to lbs?",
        answer:
          "A rough rule of thumb: multiply kilograms by 2.2 to get an approximate pound figure. For luggage allowances, shipping costs, or anything with a hard limit, use the precise calculator above — rounding errors at the margin can matter.",
      },
      {
        question: "Why do airline baggage limits sometimes confuse kg and lbs?",
        answer:
          "Airlines based in metric-system countries quote baggage limits in kilograms, while US carriers often quote pounds — and travelers connecting between the two can easily misread one limit as the other. Always check the specific airline's stated unit before you pack, not an assumed conversion.",
      },
    ],
  },
  "lbs-to-kg": {
    context:
      "This is the reverse direction of the kg-to-lbs conversion above — used mainly by anyone starting from a US pound figure (a gym scale, a US recipe, a US shipping label) and needing the kilogram equivalent used almost everywhere else in the world.",
    faqs: [
      {
        question: "What's a quick mental-math estimate for lbs to kg?",
        answer:
          "A rough rule of thumb: divide pounds by 2.2 to get an approximate kilogram figure. For anything that needs to be exact — a medical dosage, a shipping weight limit — use the precise calculator above.",
      },
      {
        question: "Is a kilogram heavier than a pound?",
        answer:
          "Yes — one kilogram is about 2.2 times heavier than one pound. So a weight in kilograms will always be a smaller number than the same weight in pounds.",
      },
    ],
  },
  "tola-to-gram": {
    context:
      "Tola is the traditional unit for weighing gold and silver across Pakistan, India, Bangladesh, and the wider South Asian diaspora — jewelers, gold markets, and Zakat calculations (see our Zakat calculator and Zakat-on-gold reference pages) all quote gold weight in tola rather than grams. This conversion is checked mainly by anyone buying or valuing gold jewelry, or working out the gram equivalent of a tola-denominated gold holding for a Zakat nisab calculation.",
    faqs: [
      {
        question: "How many grams are in one tola?",
        answer:
          "1 tola equals approximately 11.6638 grams. This is the modern standardized tola weight used across South Asia's gold and jewelry trade.",
      },
      {
        question: "Why does gold get weighed in tola instead of grams in South Asia?",
        answer:
          "Tola predates the metric system's adoption in South Asia and remained the standard for gold, silver, and jewelry pricing by convention and trade practice, even after grams became standard for most other measurements. Gold rate listings, jewelry invoices, and Zakat nisab references in the region still commonly use tola today.",
      },
    ],
  },
  "maund-to-kg": {
    context:
      "Maund (locally called \"mann\") is a traditional bulk-weight unit used across South Asia for agricultural commodities — wheat, rice, sugarcane, and other crops are often priced and traded by the maund at mandis (wholesale produce markets) rather than by the kilogram. This conversion is checked mainly by farmers, traders, and anyone pricing a bulk agricultural quantity against kilogram-based figures used in reports or imports.",
    faqs: [
      {
        question: "How many kilograms are in one maund?",
        answer:
          "1 maund equals approximately 37.3242 kilograms, using the standardized modern maund weight common across Pakistan and North India. Some regions and eras have used slightly different historical maund definitions, so always confirm the figure a specific mandi or trade contract is using.",
      },
      {
        question: "Is the maund still used in modern commodity trading?",
        answer:
          "Yes — wholesale agricultural markets (mandis) across Pakistan and parts of India still commonly quote crop prices per maund, even though kilograms and metric tons are used for official government statistics and international trade reporting.",
      },
    ],
  },
  "celsius-to-fahrenheit": {
    context:
      "Celsius and Fahrenheit are the two temperature scales most of the world splits between — nearly every country uses Celsius for weather, cooking, and medical temperatures, except the United States, which still uses Fahrenheit for almost everything. This conversion is checked constantly by travelers reading a foreign weather forecast, cooks following a recipe written in the other scale, and anyone comparing an oven or thermostat setting between the two.",
    faqs: [
      {
        question: "What's the formula for Celsius to Fahrenheit?",
        answer:
          "°F = (°C × 9/5) + 32. Unlike most unit conversions, this one involves an offset (the +32), not just a multiplication — which is why temperature can't be converted with a simple \"multiply by X\" factor the way length or weight can.",
      },
      {
        question: "What temperature is the same in both Celsius and Fahrenheit?",
        answer:
          "−40 degrees is the one point where both scales read the same number: −40°C equals exactly −40°F.",
      },
    ],
  },
  "fahrenheit-to-celsius": {
    context:
      "This is the reverse direction of the Celsius-to-Fahrenheit conversion above — used mainly by anyone starting from a US weather report, oven dial, or medical thermometer reading in Fahrenheit and needing the Celsius figure used almost everywhere else in the world.",
    faqs: [
      {
        question: "What's the formula for Fahrenheit to Celsius?",
        answer:
          "°C = (°F − 32) × 5/9. Like the reverse conversion, this involves subtracting an offset before scaling, not a simple multiplication.",
      },
      {
        question: "What does a normal human body temperature look like in both scales?",
        answer:
          "A typical healthy body temperature is often cited as around 98.6°F, which is 37°C. Normal readings vary somewhat by person and method, so use this as a general reference point, not a diagnostic threshold.",
      },
    ],
  },
  "liter-to-gallon": {
    context:
      "Liters and (US) gallons are the two units most of the world splits between for fuel, fuel-economy figures, and large liquid volumes — most countries pump and price fuel in liters, while the US uses gallons for both pump prices and official fuel-economy ratings (miles per gallon). This conversion is checked mainly by travelers renting a car abroad and trying to estimate a fuel budget, and by anyone comparing a vehicle's fuel-economy rating quoted in the other unit.",
    faqs: [
      {
        question: "How many liters are in one US gallon?",
        answer:
          "1 US gallon equals approximately 3.785 liters. Note that the UK (\"imperial\") gallon is a different, slightly larger unit (about 4.546 liters) — this converter uses the US gallon, the more commonly referenced figure internationally for fuel and fuel-economy comparisons.",
      },
      {
        question: "Why do fuel prices look so different between liter-pricing and gallon-pricing countries?",
        answer:
          "Because a gallon holds roughly 3.785 times as much fuel as a liter, a per-gallon price will naturally look several times higher than a per-liter price for fuel that actually costs the same per unit of volume — always convert to the same unit before comparing prices across countries.",
      },
    ],
  },
  "acre-to-hectare": {
    context:
      "Acres and hectares are the two most common land-area units for farmland, large plots, and real-estate listings internationally — the US, UK, and a handful of other countries use acres, while most of the metric-system world uses hectares. This conversion is checked mainly by anyone comparing agricultural land, forestry area, or large property listings quoted in the other country's standard unit.",
    faqs: [
      {
        question: "How many hectares are in one acre?",
        answer:
          "1 acre equals approximately 0.4047 hectares (equivalently, 1 hectare is about 2.47 acres). Use the precise calculator above for any figure you'll rely on for a real transaction.",
      },
      {
        question: "Which is bigger, an acre or a hectare?",
        answer:
          "A hectare is bigger — roughly two and a half times the size of an acre. A hectare is exactly 10,000 square meters, while an acre is defined in older imperial terms.",
      },
    ],
  },
};

export function getUnitPairContent(slug) {
  return UNIT_PAIR_CONTENT[slug] || null;
}
