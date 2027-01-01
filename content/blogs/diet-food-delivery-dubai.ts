import type { BlogBlock, BlogPost } from "@/lib/blog/types";

export const dietFoodDeliveryDubai: BlogPost = {
  slug: "Diet-Food-Delivery-Dubai",
  title: "Diet Food Delivery in Dubai: How to Choose the Right Plan",
  metaTitle: "Diet Food Delivery Dubai 2027: How to Choose a Plan",
  description:
    "Diet food delivery in Dubai explained: how many calories you need, protein, 7 plans compared by price, what to ask before you pay and the mistakes to avoid.",
  publishedAt: "2027-01-01",
  readTimeMinutes: 18,
  category: "Guides",
  author: { name: "NutriChef" },
  coverImage: {
    src: "/blogs/diet-food-delivery-dubai/cover-salmon-pilaf-rice.jpg",
    alt: "Diet food delivery in Dubai: NutriChef oven-baked salmon with brown rice and asparagus",
  },
  blocks: [
    {
      type: "paragraph",
      text: "Every January, half of Dubai orders diet food. By the middle of February, a lot of those boxes are sitting in office fridges with someone's name on them, unopened.",
    },
    {
      type: "paragraph",
      text: "It usually isn't about willpower. The plan was too small, or too boring, or it was built for somebody else. A 60-kilo woman who sits at a desk and a 95-kilo man who lifts four times a week shouldn't be eating the same box.",
    },
    {
      type: "paragraph",
      text: "So before you pay for a month of food, spend ten minutes here. We'll go through calories, prices, the questions to ask, and when diet food is the wrong answer altogether.",
    },
    {
      type: "shortAnswer",
      text: "Good diet food delivery in Dubai gives you enough food for your body, shows calories and protein for each meal, and lets you pause or change. Most plans cost roughly AED 80 to 110 a day for a weight loss package. Choose one that takes you a few hundred calories below what you normally need, not the lowest number on the menu. Try a day or a week before you commit to a month.",
    },
    {
      type: "paragraph",
      text: "A quick note: we're NutriChef, and we sell meal plans. We've included other companies' prices as well, so you can compare properly.",
    },
    { type: "richParagraph", parts: [{ type: "strong", value: "In this guide:" }] },
    {
      type: "list",
      style: "unordered",
      items: [
        "What diet food should have in it",
        "Your calories and protein, with four real examples",
        "Which plan type fits you and your week",
        "Prices, and how to compare them fairly",
        "How to check a nutrition label in one minute",
        "Eating out in Dubai without ruining your week",
        "What to expect in the first month",
        "Storage, warning signs and when to see a doctor",
      ],
    },
    { type: "heading", level: 2, text: "What does \"diet food\" really mean?" },
    {
      type: "paragraph",
      text: "On a delivery app, almost anything. A salad with fried chicken and half a cup of dressing gets a little green leaf next to it. So does granola with more sugar than a doughnut.",
    },
    {
      type: "paragraph",
      text: "Real diet food is much less exciting. It's normal food in the right amount, with enough protein and vegetables that you're not hunting for biscuits at 4 PM.",
    },
    {
      type: "richParagraph",
      parts: [
        { type: "text", value: "The " },
        {
          type: "link",
          href: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
          label: "World Health Organization",
        },
        {
          type: "text",
          value: " gives some simple daily numbers for adults, and they're a good test for any menu:",
        },
      ],
    },
    {
      type: "list",
      style: "unordered",
      items: [
        "At least 400 g of fruit and vegetables",
        "At least 25 g of fibre",
        "Less than 5 g of salt, about one teaspoon",
        "Sugar under 10% of your calories, which is around 50 g on a 2,000-calorie day",
      ],
    },
    {
      type: "paragraph",
      text: "If a \"diet\" plan has one spoon of vegetables next to the rice, it isn't doing its job, whatever the box says.",
    },
    { type: "heading", level: 2, text: "How many calories do you need?" },
    {
      type: "paragraph",
      text: "Everyone wants one number. There isn't one, but there's a place to start.",
    },
    {
      type: "richParagraph",
      parts: [
        { type: "text", value: "The " },
        {
          type: "link",
          href: "https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/understanding-calories/",
          label: "NHS",
        },
        {
          type: "text",
          value: " says an average man needs about 2,500 calories a day and an average woman about 2,000 to stay the same weight. Your own number moves up or down with your height, weight, age and how much you move. Our ",
        },
        {
          type: "link",
          href: "/blogs/Calorie-and-Macro-Calculator-Dubai",
          label: "calorie and macro calculator guide",
        },
        { type: "text", value: " helps you work out a rough figure." },
      ],
    },
    {
      type: "paragraph",
      text: "To lose weight, you eat a bit less than your body uses. A bit. For most people a few hundred calories a day is enough. You should be slightly hungry before meals, not dizzy in a meeting.",
    },
    { type: "heading", level: 3, text: "Four examples, worked out" },
    {
      type: "paragraph",
      text: "These use the Mifflin-St Jeor formula, which dietitians use a lot. It gives an estimate, and your real number can be a couple of hundred calories away. But it's much better than guessing.",
    },
    {
      type: "table",
      headers: ["Person", "To stay the same weight", "Sensible starting point for weight loss"],
      rows: [
        ["Woman, 30, 65 kg, 163 cm, walks a bit every day", "About 1,870", "About 1,470 to 1,570"],
        ["Woman, 42, 78 kg, 160 cm, walks a bit every day", "About 1,940", "About 1,540 to 1,640"],
        ["Man, 35, 92 kg, 177 cm, desk job, no exercise", "About 2,230", "About 1,830 to 1,930"],
        ["Man, 28, 80 kg, 178 cm, gym four times a week", "About 2,760", "About 2,360 to 2,460"],
      ],
    },
    {
      type: "paragraph",
      text: "Look at the first and last rows. There are almost 900 calories between them. Put both people on the same 1,200-calorie box and one will be hungry, while the other will be miserable and quit by Thursday.",
    },
    {
      type: "paragraph",
      text: "To work out your own, multiply your weight in kilos by 10. Add your height in centimetres times 6.25. Take away your age times 5. Then add 5 if you're a man, or take away 161 if you're a woman. Multiply the result by 1.2 if you sit most of the day, 1.375 if you're lightly active, or 1.55 if you train three to five times a week. That's roughly what you burn. Take 300 to 400 off to lose weight slowly. Don't use this if you're pregnant, breastfeeding, under 18 or being treated for a medical condition. Ask your doctor for your number.",
    },
    { type: "heading", level: 3, text: "How fast should you lose weight?" },
    {
      type: "richParagraph",
      parts: [
        { type: "text", value: "The " },
        {
          type: "link",
          href: "https://www.cdc.gov/healthy-weight-growth/losing-weight/index.html",
          label: "CDC",
        },
        {
          type: "text",
          value: " says people who lose about half a kilo to one kilo a week are more likely to keep it off than people who lose it faster. It also says that losing just 5% of your weight can help your blood pressure, cholesterol and blood sugar. For someone who weighs 80 kg, that's 4 kg.",
        },
      ],
    },
    { type: "paragraph", text: "Not very dramatic for Instagram. But it's the kind that stays." },
    { type: "heading", level: 3, text: "Be careful with very low-calorie plans" },
    {
      type: "paragraph",
      text: "Some plans in Dubai start at 800 to 1,000 calories a day. That's half of what an average woman needs.",
    },
    {
      type: "richParagraph",
      parts: [
        {
          type: "link",
          href: "https://healthwell.eani.org.uk/healthtopic/healthy-weight/very-low-calorie-diets?type_1=4",
          label: "Health guidance based on NHS advice",
        },
        {
          type: "text",
          value: " says diets of about 800 calories or less are only for some adults with obesity, only with medical supervision, and for no longer than 12 weeks. Side effects can include tiredness, headaches, dizziness, constipation and thinner hair.",
        },
      ],
    },
    {
      type: "paragraph",
      text: "If a company offers you a plan like that after two questions on WhatsApp and no medical check, please walk away.",
    },
    { type: "heading", level: 2, text: "Which type of diet plan suits you?" },
    {
      type: "table",
      headers: ["Plan type", "Good for", "Watch out for"],
      rows: [
        [
          "Balanced, calorie controlled",
          "Most people, and anyone starting out",
          "Sauces and snacks that aren't counted",
        ],
        ["High protein", "Gym goers, people who get hungry fast", "Tiny vegetable portions"],
        [
          "Low carb",
          "People who don't miss rice and bread",
          "\"Low carb\" isn't always keto. Ask for grams",
        ],
        [
          "Keto",
          "People who can stick to strict rules",
          "Hard to keep up. Check with a doctor if you take medicine",
        ],
        [
          "Vegetarian",
          "Vegetarians, or a few lighter days a week",
          "Meals that are only pasta and cheese",
        ],
        [
          "Diabetic-friendly",
          "People managing blood sugar, with their doctor",
          "Plans that promise to \"treat\" diabetes",
        ],
      ],
    },
    {
      type: "paragraph",
      text: "If you don't know, start with balanced. The best diet is the one you're still following in March, and that's normally the least extreme one.",
    },
    { type: "heading", level: 3, text: "Why protein and fibre matter so much" },
    {
      type: "paragraph",
      text: "Two lunches can both be 450 calories. One is a creamy pasta. The other is grilled chicken, lentils and a big salad. After the second, you'll probably forget about food until evening. After the first, you'll be looking for something sweet by four.",
    },
    {
      type: "paragraph",
      text: "Protein and fibre keep you full. When you compare plans, look at those two numbers right after the calories.",
    },
    {
      type: "richParagraph",
      parts: [
        {
          type: "text",
          value: "Protein does a second job as well. When you eat less, your body can lose muscle along with fat. A ",
        },
        {
          type: "link",
          href: "https://pubmed.ncbi.nlm.nih.gov/25926512/",
          label: "review of protein and weight loss",
        },
        {
          type: "text",
          value: " suggests about 1.2 to 1.6 g of protein for each kilo you weigh, with around 25 to 30 g in each meal. In real life that looks like this:",
        },
      ],
    },
    {
      type: "table",
      headers: ["Your weight", "Protein per day", "What it could be"],
      rows: [
        [
          "60 kg",
          "72 to 96 g",
          "Eggs at breakfast, chicken at lunch, lentils and yoghurt at dinner",
        ],
        ["75 kg", "90 to 120 g", "The same, with a bigger palm of chicken and a yoghurt snack"],
        ["90 kg", "108 to 144 g", "Protein in all three meals and in both snacks"],
      ],
    },
    {
      type: "paragraph",
      text: "So if a lunch box shows 12 g of protein, it's a side dish. If you have kidney problems, ask your doctor before you eat more protein.",
    },
    { type: "heading", level: 2, text: "Which plan fits your week?" },
    {
      type: "paragraph",
      text: "People choose a plan by their goal. It's just as important to choose by your week.",
    },
    {
      type: "richParagraph",
      parts: [
        { type: "strong", value: "You're in an office all day." },
        {
          type: "text",
          value: " Breakfast and lunch are the ones to fix, because that's when the delivery apps win. Buy a two-meal plan and cook dinner. Check that your building's reception accepts food, and that there's space in the fridge.",
        },
      ],
    },
    {
      type: "richParagraph",
      parts: [
        { type: "strong", value: "You train in the morning." },
        {
          type: "text",
          value: " Ask for delivery times. A box that comes at 9:45 is no use if you finish the gym at 7. You may want to keep yesterday's breakfast for this morning.",
        },
      ],
    },
    {
      type: "richParagraph",
      parts: [
        { type: "strong", value: "You work shifts." },
        {
          type: "text",
          value: " Chilled meals suit you better than hot ones, because you eat when you can. Ask how many days each meal keeps.",
        },
      ],
    },
    {
      type: "richParagraph",
      parts: [
        { type: "strong", value: "You cook for a family." },
        {
          type: "text",
          value: " Don't buy dinner for yourself and cook another one for everyone else. You'll be doing two jobs. Take lunch only and eat a smaller plate of the family dinner.",
        },
      ],
    },
    {
      type: "richParagraph",
      parts: [
        { type: "strong", value: "You travel every month." },
        {
          type: "text",
          value: " Pausing matters more than price. Ask how many days you can pause, how much notice they need, and if the days come back to you.",
        },
      ],
    },
    {
      type: "richParagraph",
      parts: [
        { type: "strong", value: "You get bored easily." },
        {
          type: "text",
          value: " Look at a full week's menu before you pay, and count how many dishes you'd really want to eat. If it's fewer than half, keep looking.",
        },
      ],
    },
    { type: "heading", level: 2, text: "Diet food delivery prices in Dubai" },
    {
      type: "paragraph",
      text: "These are starting prices we found in December 2026. They change a lot, so check again before you order.",
    },
    {
      type: "table",
      headers: ["Company", "Starting price", "What it says about calories or meals"],
      rows: [
        [
          "NutriChef",
          "AED 1,699 for 20 days, about AED 85 a day",
          "Weight loss Plan A: breakfast, lunch, a snack and a detox drink",
        ],
        ["Right Bite", "AED 80 a day on a 20-day plan", "Calorie ranges from 800 to 1,800"],
        [
          "Calo",
          "AED 36.75 a meal, breakfast AED 26.25",
          "Balanced, low carb, high protein or custom macros",
        ],
        ["Lifter Life", "About AED 110 a day", "1,200 to 1,400 calories over six small meals"],
        ["Kcal", "From AED 2,116 a month*", "Weight loss and several medical plans"],
        ["iDiet", "From AED 90 a day*", "Weight loss, keto, vegan and more"],
        ["FITT Meals", "From AED 1,089 a month*", "Weight loss, high protein and lower carb"],
      ],
    },
    {
      type: "richParagraph",
      parts: [
        { type: "text", value: "Prices marked with a star come from " },
        {
          type: "link",
          href: "https://whatson.ae/2026/12/eating-healthier-in-2027-try-these-10-meal-plans-in-dubai/",
          label: "What's On Dubai's list of meal plans for 2027",
        },
        { type: "text", value: ". The others are from the companies' own websites." },
      ],
    },
    { type: "heading", level: 3, text: "Don't compare only the daily price" },
    {
      type: "paragraph",
      text: "AED 80 can mean two meals or four. It can include snacks or not. So do this small sum: take the full price, divide it by the number of days, then divide it by the number of proper meals. Leave out the snacks and juices.",
    },
    {
      type: "paragraph",
      text: "With our own Plan A, that's AED 1,699 for 20 days and 40 main meals. So it's about AED 42 a meal. A cheaper daily price with only one real meal in it may not be cheaper at all.",
    },
    {
      type: "heading",
      level: 3,
      text: "Longer plans cost less per day, but only if you finish them",
    },
    { type: "paragraph", text: "Here's how the daily price falls when you order more days:" },
    {
      type: "table",
      headers: ["Length", "NutriChef Plan A", "Right Bite weight loss plan"],
      rows: [
        ["5 days", "Not offered", "AED 100 a day"],
        ["20 days", "About AED 85 a day", "AED 80 a day"],
        ["24 days", "About AED 79 a day", "Not listed"],
        ["28 to 30 days", "About AED 75 a day (28 days)", "AED 78 a day (30 days)"],
      ],
    },
    {
      type: "paragraph",
      text: "The two plans don't include exactly the same meals, so use this to see how length changes the price, not to pick a winner.",
    },
    {
      type: "paragraph",
      text: "Now the honest part. If you order 28 days and throw away six, you've paid for them anyway. Start with 5 to 20 days. Go longer when you know you'll eat it.",
    },
    { type: "heading", level: 3, text: "Small costs people forget" },
    {
      type: "list",
      style: "unordered",
      items: [
        "Is VAT included in the price you were shown?",
        "Is delivery free in your emirate?",
        "Is there a deposit for the cool bag?",
        "Do bigger portions or extra protein cost more?",
        "What do you lose if you stop halfway?",
      ],
    },
    { type: "heading", level: 2, text: "10 questions to ask before you pay" },
    {
      type: "paragraph",
      text: "Copy these and send them on WhatsApp. A good company will answer all ten without getting annoyed.",
    },
    {
      type: "list",
      style: "ordered",
      items: [
        "How many calories are in the full day, including snacks and drinks?",
        "How many grams of protein do I get per meal?",
        "Who plans the menu, and what is their qualification?",
        "Can I see the full menu for next week, not just the photos?",
        "How often do dishes repeat?",
        "Do you ask about my weight, height, activity and health before you give me a calorie level?",
        "What time do you deliver to my building, and what if it's late?",
        "Can I pause when I travel? For how long, and is there a fee?",
        "What happens if I'm allergic to something? Do you cook it in the same kitchen?",
        "Can I buy one day or one week first?",
      ],
    },
    {
      type: "paragraph",
      text: "Number six tells you the most. If they give you a calorie number without asking anything about you, they're guessing.",
    },
    { type: "heading", level: 2, text: "How to check a nutrition label in one minute" },
    {
      type: "paragraph",
      text: "Most plans print calories, protein, carbs and fat on the box. You can check if the numbers make sense.",
    },
    {
      type: "paragraph",
      text: "One gram of protein has about 4 calories. One gram of carbs has about 4. One gram of fat has about 9. So a meal with 35 g of protein, 45 g of carbs and 15 g of fat comes to:",
    },
    {
      type: "list",
      style: "unordered",
      items: [
        "Protein: 35 x 4 = 140",
        "Carbs: 45 x 4 = 180",
        "Fat: 15 x 9 = 135",
        [{ type: "strong", value: "Total: about 455 calories" }],
      ],
    },
    {
      type: "paragraph",
      text: "If the label says 320, something is off. A small difference is normal because of fibre and rounding. A big one means you should ask.",
    },
    {
      type: "paragraph",
      text: "While you're there, check three more things. Does the number cover the sauce? Is it for the full box or \"per serving\"? And do the snacks have their own label?",
    },
    { type: "heading", level: 2, text: "Meal plan, delivery app or cooking?" },
    {
      type: "table",
      headers: [" ", "Diet meal plan", "Delivery app", "Cooking at home"],
      rows: [
        ["Calories", "Known before you eat", "Sometimes shown", "You work it out"],
        ["Effort", "Very low", "Low", "High"],
        ["Choice", "From the week's menu", "Huge", "Anything"],
        ["Temptation", "Low", "Very high", "Depends on your fridge"],
        ["Cost", "Fixed", "Goes up quickly", "Lowest, if you don't waste food"],
      ],
    },
    {
      type: "paragraph",
      text: "You don't have to pick only one. Many people do well with a plan for weekday breakfast and lunch, then a normal dinner at home. It costs less, and you still eat with your family.",
    },
    { type: "heading", level: 2, text: "Eating out in Dubai while you're on a plan" },
    { type: "paragraph", text: "You're going to eat out. It's Dubai. So plan for it." },
    { type: "paragraph", text: "It helps to know roughly what the usual things cost you:" },
    {
      type: "table",
      headers: ["Food", "Calories, roughly", "Where the figure comes from"],
      rows: [
        [
          "One cup of karak",
          "100",
          [
            {
              type: "link",
              href: "https://www.thenationalnews.com/uae/2022/06/29/cut-the-karak-chai-as-experts-warn-of-hidden-calories-in-some-foods/",
              label: "The National",
            },
          ],
        ],
        [
          "Restaurant chicken biryani, one 630 g portion",
          "1,136",
          [
            { type: "text", value: "A Dubai restaurant's own figures, " },
            {
              type: "link",
              href: "https://gulfnews.com/amp/story/lifestyle%2Funforgettable-biryani-launches-desi-nutrition-1.2188474",
              label: "reported by Gulf News",
            },
          ],
        ],
      ],
    },
    {
      type: "paragraph",
      text: "Nobody is saying don't eat biryani. But one big portion can be more than half of a day's food for many people, so share it or take half home.",
    },
    { type: "paragraph", text: "A few things that work:" },
    {
      type: "list",
      style: "unordered",
      items: [
        [
          { type: "strong", value: "Eat something small before you go." },
          { type: "text", value: " A yoghurt or a boiled egg. You'll order like a normal person." },
        ],
        [
          { type: "strong", value: "Pick one treat." },
          { type: "text", value: " Bread basket, starter, dessert or sweet drink. Not all four." },
        ],
        [
          { type: "strong", value: "At brunch, fill the first plate with grilled food and salad." },
          { type: "text", value: " Then have what you came for." },
        ],
        [
          { type: "strong", value: "Have karak with less sugar." },
          { type: "text", value: " After a week or two, the old one tastes too sweet." },
        ],
        [
          { type: "strong", value: "Skip the \"I've ruined it\" thinking." },
          {
            type: "text",
            value: " One dinner changes very little. Three days of giving up changes a lot.",
          },
        ],
      ],
    },
    { type: "heading", level: 2, text: "Seven reasons diet plans stop working" },
    {
      type: "list",
      style: "ordered",
      items: [
        [
          { type: "strong", value: "The weekend." },
          {
            type: "text",
            value: " Five careful days, then Friday brunch, Saturday burgers and Sunday \"I'll start tomorrow\".",
          },
        ],
        [
          { type: "strong", value: "Drinks." },
          {
            type: "text",
            value: " Two sweet karaks and a fresh juice can be as much as a small meal. They don't fill you, so nobody counts them.",
          },
        ],
        [
          { type: "strong", value: "Extras at the office." },
          { type: "text", value: " Birthday cake is a weekly event in some companies." },
        ],
        [
          { type: "strong", value: "Going too low." },
          { type: "text", value: " You eat almost nothing all day, then everything at 10 PM." },
        ],
        [
          { type: "strong", value: "Not enough protein." },
          {
            type: "text",
            value: " You're hungry all the time and think you've no discipline. You just need more chicken, or more lentils.",
          },
        ],
        [
          { type: "strong", value: "No movement." },
          { type: "text", value: " Even a walk around the mall in summer counts." },
        ],
        [
          { type: "strong", value: "Weighing yourself every day." },
          {
            type: "text",
            value: " Your weight goes up and down with salt, sleep and water. Once a week, same time, is plenty.",
          },
        ],
      ],
    },
    {
      type: "richParagraph",
      parts: [
        {
          type: "text",
          value: "If your weight hasn't changed for three or four weeks, don't cut your food in half. Check the drinks and the weekends first. We wrote more about this in ",
        },
        {
          type: "link",
          href: "/blogs/Why-Weight-Loss-Stalls-in-Dubai",
          label: "why weight loss stalls in Dubai",
        },
        { type: "text", value: "." },
      ],
    },
    { type: "heading", level: 2, text: "What to expect in the first month" },
    {
      type: "richParagraph",
      parts: [
        { type: "strong", value: "Week one." },
        {
          type: "text",
          value: " Your weight may drop quickly. Most of that is water, so don't celebrate too hard. You might be hungry at odd times, especially at night, while your body gets used to smaller portions.",
        },
      ],
    },
    {
      type: "richParagraph",
      parts: [
        { type: "strong", value: "Week two." },
        {
          type: "text",
          value: " The drop slows down, and this is where many people think it isn't working. It is. This is the real speed.",
        },
      ],
    },
    {
      type: "richParagraph",
      parts: [
        { type: "strong", value: "Week three." },
        {
          type: "text",
          value: " The food starts to feel normal. It's also when boredom shows up. Swap a few dishes, or move one meal back to home cooking.",
        },
      ],
    },
    {
      type: "richParagraph",
      parts: [
        { type: "strong", value: "Week four." },
        {
          type: "text",
          value: " Look at three things and not just the scale: how your clothes fit, how you sleep, and whether you still want something sweet at 4 PM. Then decide if you'll continue, change the plan, or stop.",
        },
      ],
    },
    {
      type: "richParagraph",
      parts: [
        { type: "text", value: "Try to move too. The " },
        {
          type: "link",
          href: "https://www.who.int/news-room/fact-sheets/detail/physical-activity",
          label: "WHO",
        },
        {
          type: "text",
          value: " recommends at least 150 minutes of moderate activity a week for adults. That's a 30-minute walk, five days a week. From November to March there's no excuse in this city. In summer, use the mall or the stairs.",
        },
      ],
    },
    { type: "heading", level: 3, text: "What happens when the plan ends?" },
    {
      type: "paragraph",
      text: "This is the part nobody sells you. If you go straight back to the old way of eating, the weight comes back.",
    },
    {
      type: "paragraph",
      text: "So don't stop all at once. In the last week, cook two of your lunches yourself and copy the portions from the box. Take photos of the plates you liked. After a month of looking at the right amount of rice, you'll know it when you see it, and that's worth more than the food.",
    },
    { type: "heading", level: 2, text: "What a sensible diet day can look like" },
    { type: "paragraph", text: "This is only an example of the kind of food to look for:" },
    {
      type: "table",
      headers: ["Meal", "Example"],
      rows: [
        ["Breakfast", "Two eggs, wholegrain toast, tomato and cucumber"],
        ["Lunch", "Grilled chicken or paneer, brown rice, large salad"],
        ["Snack", "Plain yoghurt with fruit, or a small handful of nuts"],
        ["Dinner", "Baked fish or lentils with cooked vegetables"],
        ["Drinks", "Water, black coffee, tea with little or no sugar"],
      ],
    },
    {
      type: "paragraph",
      text: "There's rice in it. And bread. You don't need to be afraid of either. It's the amount that counts.",
    },
    { type: "heading", level: 2, text: "Keep your food safe in the heat" },
    { type: "paragraph", text: "Fresh meals don't last long, and in our weather that matters." },
    {
      type: "list",
      style: "unordered",
      items: [
        "Put the box in the fridge as soon as it arrives. Chilled food should stay at 5°C or below.",
        [
          {
            type: "text",
            value: "Don't leave it out for more than two hours. When it's very hot, ",
          },
          {
            type: "link",
            href: "https://gulfnews.com/amp/story/uae%2Fhow-long-can-rice-meat-and-dairy-stay-out-in-uae-summer-food-poisoning-risks-and-safe-storage-rules-1.500630645",
            label: "doctors in the UAE say one hour",
          },
          { type: "text", value: " is safer." },
        ],
        "Never leave it in the car, even in winter.",
        "Reheat it until it's steaming hot all the way through, and only once.",
        "Follow the use-by date on the label. If it smells wrong, throw it away.",
      ],
    },
    {
      type: "paragraph",
      text: "If nobody is home in the morning, ask if the driver can leave the bag with security, and if it has ice packs.",
    },
    { type: "heading", level: 2, text: "Warning signs of a bad diet plan" },
    { type: "paragraph", text: "Say no if a company:" },
    {
      type: "list",
      style: "unordered",
      items: [
        "promises you'll lose a fixed number of kilos by a fixed date",
        "gives everybody the same calories",
        "says its food \"detoxes\" you or \"melts\" fat",
        "tells you to stop your medicine",
        "won't show calories until you've paid",
        "has only before-and-after photos and no menu",
        "has no clear answer about allergies or refunds",
      ],
    },
    {
      type: "paragraph",
      text: "A detox drink, including the one in our own plan, is just a drink. It can taste nice. It doesn't clean your body. Your liver and kidneys already do that.",
    },
    { type: "heading", level: 2, text: "When should you see a doctor first?" },
    {
      type: "paragraph",
      text: "Diet food is still food, but it isn't right for everyone. Speak to a doctor or a registered dietitian before you start if you:",
    },
    {
      type: "list",
      style: "unordered",
      items: [
        "have diabetes, or heart, kidney or liver disease",
        "take regular medicine, including weight loss injections",
        "are pregnant, breastfeeding or trying for a baby",
        "are under 18 or over 65",
        "have had an eating disorder, or feel that food and weight are taking over your thoughts",
        "have lost weight without trying",
      ],
    },
    {
      type: "paragraph",
      text: "And if a plan makes you dizzy, weak or unwell, stop and get medical advice. No meal plan is worth that.",
    },
    { type: "heading", level: 2, text: "How NutriChef does it" },
    {
      type: "paragraph",
      text: "Our weight loss plans run for 20, 24 or 28 days. You tell us your goal and what you don't eat, and we show the calories and price before you order. Dr. Fatima Al Hashimi, our Head Nutritionist, signs off the menu. We cook fresh and deliver before 10 AM across Dubai, Abu Dhabi and Sharjah.",
    },
    {
      type: "paragraph",
      text: "You can pause for up to 10 days with 48 hours' notice, and those days go on the end. And if you only want to see whether you like our food, there's a one-day trial for AED 99.",
    },
    {
      type: "richParagraph",
      parts: [
        {
          type: "text",
          value: "We're not the cheapest in the table above. If price matters most to you, have a look at our full ",
        },
        {
          type: "link",
          href: "/blogs/Top-5-Healthy-Meal-Delivery-Services-in-Dubai",
          label: "comparison of the top 5 meal plans in Dubai",
        },
        { type: "text", value: " first." },
      ],
    },
    {
      type: "richParagraph",
      parts: [
        { type: "link", href: "/plans", label: "Check your calories and price" },
        { type: "text", value: ", " },
        { type: "link", href: "/menu", label: "see this week's menu" },
        { type: "text", value: ", or " },
        { type: "link", href: "https://wa.me/971586072720", label: "ask us on WhatsApp" },
        { type: "text", value: "." },
      ],
    },
    { type: "heading", level: 2, text: "Frequently Asked Questions" },
    { type: "heading", level: 3, text: "What is the best diet food delivery in Dubai?" },
    {
      type: "paragraph",
      text: "The best one gives you the right calories for your body, shows protein per meal, and has food you like enough to keep eating. NutriChef, Right Bite, Calo and Kcal all offer weight loss or calorie-controlled plans. Try a short plan first.",
    },
    { type: "heading", level: 3, text: "How much does diet food delivery cost in Dubai?" },
    {
      type: "paragraph",
      text: "Many weight loss packages start at about AED 80 to 110 a day. NutriChef starts at AED 1,699 for 20 days, which is about AED 85 a day for two main meals, a snack and a drink.",
    },
    { type: "heading", level: 3, text: "How many calories should a weight loss meal plan have?" },
    {
      type: "paragraph",
      text: "It depends on your height, weight, age and activity. A few hundred calories below what you normally need is enough for most people. Don't go on a very low-calorie plan unless your doctor is supervising it.",
    },
    { type: "heading", level: 3, text: "How much weight can I lose in a month?" },
    {
      type: "paragraph",
      text: "A steady pace is about half a kilo to one kilo a week, so around 2 to 4 kg in a month for many people. It's different for everyone, and no company can promise a number.",
    },
    { type: "heading", level: 3, text: "Is diet food delivery healthy?" },
    {
      type: "paragraph",
      text: "It can be, if it has enough vegetables, fibre and protein and isn't too low in calories. Ask who plans the menu and check the numbers for a full day, not just one meal.",
    },
    { type: "heading", level: 3, text: "Can I eat rice and bread on a diet?" },
    {
      type: "paragraph",
      text: "Yes. Keep the portion to about the size of your fist and choose brown rice or wholegrain bread when you can. Weight loss depends on your full day of eating, not on one food.",
    },
    { type: "heading", level: 3, text: "Can I get diet food delivered in Abu Dhabi and Sharjah?" },
    {
      type: "paragraph",
      text: "Yes. NutriChef delivers in Dubai, Abu Dhabi and Sharjah. Other companies cover different areas, so check your address before you pay.",
    },
    { type: "heading", level: 3, text: "How much protein should a diet meal have?" },
    {
      type: "paragraph",
      text: "Around 25 to 30 g in a main meal is a good target for most adults who want to lose weight. If you have kidney disease, ask your doctor first.",
    },
    { type: "heading", level: 3, text: "Is it better to order one meal or a full day?" },
    {
      type: "paragraph",
      text: "Start with the meal you get wrong most often. For many office workers that's lunch. A full-day plan makes sense if you don't cook at all.",
    },
    { type: "heading", level: 3, text: "How long should I stay on a diet meal plan?" },
    {
      type: "paragraph",
      text: "Try 5 to 20 days first. If you like the food and feel well, continue for a month or two, then start cooking some of the meals yourself.",
    },
    { type: "heading", level: 3, text: "Do I need to exercise too?" },
    {
      type: "paragraph",
      text: "You can lose weight with food alone, but moving helps you keep muscle and stay healthy. Start with a 30-minute walk, five days a week.",
    },
    { type: "heading", level: 3, text: "Can I follow a diet plan during Ramadan?" },
    {
      type: "richParagraph",
      parts: [
        {
          type: "text",
          value: "Yes, if it's safe for you to fast. You'll need a plan with iftar and suhoor and enough water between them. If you have a health condition, ask your doctor first. You can see how ours works on the ",
        },
        { type: "link", href: "/ramadan-meal-delivery-dubai-uae", label: "Ramadan meal plan page" },
        { type: "text", value: "." },
      ],
    },
    { type: "divider" },
    {
      type: "paragraph",
      text: "Written by the NutriChef team. Prices were checked in December 2026 and may have changed. This article is general information and doesn't replace advice from your doctor or dietitian.",
    },
  ] satisfies BlogBlock[],
  cta: {
    heading: "Not sure where to start?",
    text: "Try one day of NutriChef for AED 99, or see your calories and price before you order.",
    buttonLabel: "See plans",
    buttonHref: "/plans",
  },
};
