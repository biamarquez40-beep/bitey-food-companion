# Bitey Food Companion

LOVABLE MASTER BUILD PROMPT — BITEY



Build BITEY, a premium, modern, interactive AI-powered food and nutrition companion. Use the uploaded reference image as the primary visual design reference. Recreate its visual language as faithfully as possible, then extend it consistently throughout the entire application.



The result must look like a professionally designed, human-crafted product from an experienced product design team—not a generic AI-generated app template.



1. DESIGN DIRECTION — FOLLOW THE REFERENCE IMAGE



The uploaded image is the visual source of truth.



Recreate its:



- Soft, bright, elegant pastel atmosphere.

- Frosted glassmorphism panels with subtle transparency and background blur.

- Beautiful, realistic food photography.

- Large, bold, clean typography.

- Generous spacing and rounded corners.

- Soft shadows, delicate borders, and smooth gradients.

- Minimal, elegant navigation and controls.

- Colorful nutrition indicators and circular progress rings.



Color palette



Build the interface around the colors in the reference:



- Soft sky blue: "#EAF5FC"

- Pale lavender: "#F2ECF8"

- Warm off-white: "#FAF9F7"

- Soft peach: "#F9E5DE"

- Gentle coral: "#F3A58E"

- Fresh natural green: "#9CCB8B"

- Deep charcoal: "#292A30"

- White glass surfaces: "rgba(255,255,255,0.68)"



Use these colors consistently. Keep the app light, fresh, appetizing, and calming.



Do not use purple as the dominant color. Avoid dark, aggressive, overly saturated, or visually noisy screens.



Typography



Use SF Pro Display as the preferred visual reference, with Inter as the fallback if unavailable.



Typography must have:



- Bold, prominent headings.

- Clean, readable body text.

- Rounded, modern letterforms.

- Clear differences between heading, subheading, labels, and supporting text.



Keep typography consistent throughout every screen. Do not mix unrelated fonts.



2. GLASSMORPHISM AND COMPONENT DESIGN



Use modern, carefully controlled glassmorphism.



Glass panels should have:



- Translucent white backgrounds.

- Subtle backdrop blur.

- Thin, low-contrast white borders.

- Soft shadows.

- Rounded corners.

- Enough contrast for text and controls to remain readable.



Do not apply glass effects to everything. Use them strategically for meal cards, floating controls, navigation, nutrition summaries, and overlays.



The interface should feel clean and spacious, never crowded.



3. MAIN APP SCREENS



Build all screens as a connected, functional application.



A. Welcome / Onboarding



Create a beautiful welcome screen inspired by the first screen of the reference image.



Include:



- Large, realistic food photography.

- BITEY logo and friendly mascot.

- A bold headline: "Eat better. Know your food."

- Supporting text: "Your intelligent everyday food companion."

- A prominent "Get Started" button.

- Smooth, subtle entrance animations.



Onboarding should collect basic information such as food preferences, dietary goals, allergies, and activity level. Allow users to skip optional questions.



B. Home Dashboard



Recreate the second screen of the reference image as closely as possible.



Include:



- Personalized greeting.

- BITEY mascot and notification icon.

- Heading: "What are you craving today, buddy?"

- A clean food search bar.

- Food categories with attractive icons: Vegan, Protein, Low Carb, Snacks, Drinks.

- Personalized meal recommendations.

- Beautiful food photography cards.

- Calorie and nutrition previews.

- Bottom navigation.



The dashboard must feel alive, friendly, and personalized without being cluttered.



C. AI Food Scanner



This is one of BITEY's signature features.



Create a dedicated food scanner that allows users to:



- Take a photo of their meal.

- Upload an existing food image.

- Scan multiple food items on one plate.

- Identify individual foods and ingredients.

- Estimate serving sizes.

- Edit or confirm detected food items.

- Select cooking methods and ingredients when necessary.

- Receive a nutritional breakdown.



Include an elegant scanning animation with a subtle moving scan line and visual detection indicators.



Never display fabricated nutrition values. If the scanner is uncertain, ask the user to confirm the food or portion.



D. Food Analysis Results



Recreate the third screen of the uploaded reference image.



Make the food photograph the visual centerpiece.



Below it, display:



- Food name.

- Total calories.

- Circular calorie progress indicator.

- Protein percentage and grams.

- Fat percentage and grams.

- Carbohydrates percentage and grams.

- Additional nutrients when available.

- Serving size.

- Ingredients and cooking information.

- An "Update Details" button.

- A prominent "Add Food" button.



Use beautiful circular progress rings with subtle animated transitions.



Make the numbers easy to read and the layout spacious.



E. Food Diary



Create a clean daily meal timeline with:



- Breakfast.

- Lunch.

- Dinner.

- Snacks.

- Food photographs.

- Meal times.

- Calories and macros.

- Daily nutrition progress.



Users must be able to edit and delete entries.



F. AI Food Companion



Create a friendly conversational food assistant.



Users should be able to ask:



- What should I eat today?

- Is this meal balanced?

- What can I cook with these ingredients?

- How can I improve this meal?

- What should I eat next?



The assistant should have a consistent, warm personality and provide practical, understandable advice.



G. Meal Planner



Include personalized meal suggestions based on:



- Nutrition goals.

- Food preferences.

- Allergies.

- Budget.

- Available ingredients.

- Location and local cuisine.



Support Nigerian, African, Asian, European, American, and other international foods.



H. Progress and Analytics



Include:



- Daily nutrition summaries.

- Weekly and monthly reports.

- Calories and macronutrient trends.

- Food habit insights.

- Hydration tracking.

- Goal progress.



Use clean charts, attractive progress indicators, and simple explanations.



I. Gamification and Rewards



Make BITEY enjoyable to return to.



Include:



- XP points.

- Levels.

- Daily missions.

- Achievement badges.

- Unlockable mascot accessories.

- Food discovery challenges.

- Weekly challenges.

- Celebration animations.



Use encouraging language. Never shame users for missing a day or eating something outside their goals.



J. Profile and Settings



Include:



- Personal information.

- Nutrition goals.

- Dietary preferences.

- Allergies.

- Notification settings.

- Subscription management.

- Privacy settings.

- Account management.



4. THE BITEY MASCOT



Create a distinctive, lovable BITEY mascot.



The mascot should:



- Have a recognizable silhouette and personality.

- Look professionally illustrated.

- Fit the soft pastel visual identity.

- Have expressive facial reactions.

- Celebrate achievements.

- Encourage users.

- React to completed food scans and daily goals.



Use subtle animations such as blinking, bouncing, waving, and celebrating.



Keep the same mascot design throughout the entire app. Do not randomly change its appearance.



5. REAL-TIME FOOD ANALYSIS AND NUTRITION DATA



Implement a real backend-powered food analysis system.



Use these three free nutrition data sources as the starting foundation:



1. USDA FoodData Central — https://fdc.nal.usda.gov/api-guide.html

2. FAO/INFOODS — https://www.fao.org/infoods/infoods/tables-and-databases/en/

3. Open Food Facts — https://world.openfoodfacts.org/data



Use them appropriately:



- USDA for general and international food composition data.

- FAO/INFOODS for African and West African food composition data.

- Open Food Facts for packaged products and barcode lookup.



Important implementation requirements:



- FAO/INFOODS data must be downloaded, imported, and stored appropriately.

- Connect USDA through a secure backend.

- Implement Open Food Facts barcode lookup.

- Respect licensing, attribution, API limits, and data-use requirements.

- Keep API keys out of frontend code.

- Design a scalable database for food records, ingredients, recipes, nutrition values, and user meal logs.



AI image recognition must identify food, not invent nutrition facts.



After identifying a food:



1. Match it against the nutrition database.

2. Estimate the serving size.

3. Allow users to confirm or correct the estimate.

4. Calculate nutrition from the matched record and confirmed quantity.

5. Show when values are estimated or uncertain.



Never pretend an analysis is real-time if the backend has not completed it. Display loading, success, and error states properly.



6. ANIMATIONS AND INTERACTIONS



The app should feel smooth, polished, and interactive.



Use:



- Smooth page transitions.

- Subtle card entrance animations.

- Animated nutrition rings.

- Gentle button press effects.

- Mascot reactions.

- Floating food elements where appropriate.

- Smooth scrolling.

- Loading skeletons.

- Food scanner animations.

- Small celebration effects when goals are achieved.



Animations should feel intentional, not distracting.



Aim for the delightful engagement of Duolingo, while maintaining BITEY's premium food-focused aesthetic.



Respect reduced-motion accessibility preferences.



7. CLEAN LAYOUT AND RESPONSIVENESS



This is extremely important.



Every screen must be:



- Mobile-first.

- Fully responsive on phones, tablets, laptops, and desktops.

- Properly optimized for Android and iOS browser sizes.

- Free from overlapping elements.

- Free from unwanted horizontal scrolling.

- Consistent in spacing and alignment.



Use generous padding and whitespace.



Avoid:



- Too many cards on one screen.

- Excessive gradients.

- Tiny text.

- Unnecessary icons.

- Random decorative elements.

- Oversized navigation.

- Cluttered dashboards.

- Generic AI-generated illustrations.

- Inconsistent button styles.



On mobile, use a clean bottom navigation. On desktop, adapt the navigation naturally without stretching the mobile layout awkwardly.



8. NAVIGATION



Create a simple navigation structure:



- Home

- Discover

- Scan

- Progress

- Profile



Make the Scan action prominent and easy to access.



All navigation items must work.



9. FUNCTIONALITY AND BACKEND



Do not build a static visual prototype.



Implement:



- User authentication.

- Persistent user profiles.

- Secure database storage.

- Food search.

- Meal logging.

- Food scanning integration.

- Nutrition calculations.

- Daily and weekly progress.

- User preferences.

- Functional settings.

- Proper loading and error states.



Use a suitable backend such as Supabase if appropriate.



Use real integrations where credentials and services are configured. If an external API requires credentials, create the integration structure and clearly identify the required environment variables. Never substitute fake analysis or pretend an integration is connected.



10. PREMIUM PRODUCT QUALITY



BITEY should feel like a polished, internationally competitive consumer product.



The interface must look deliberately art-directed.



Use real, high-quality food photography rather than generic AI-looking food illustrations. Maintain visual consistency across all screens.



Do not use:



- Purple as the primary brand color.

- Generic dashboard templates.

- Default Lovable styling.

- Random fonts.

- Emoji as substitutes for professional icons.

- Fake statistics or fake nutrition results.

- Placeholder buttons that do nothing.

- Unnecessary glass effects.

- Cluttered layouts.



11. IMPLEMENTATION INSTRUCTIONS



Before building:



1. Study the uploaded reference image carefully.

2. Establish the complete design system.

3. Create reusable typography, colors, buttons, cards, glass panels, navigation, and animation components.

4. Build the main screens using the same visual language.

5. Connect the screens and implement real interactions.

6. Test responsiveness and functionality.



Do not redesign the reference into a completely different aesthetic.



FINAL DESIGN GOAL:



When someone opens BITEY, the first impression should be the same soft, elegant, appetizing, modern feeling of the uploaded image.



It should look like a premium food and lifestyle application—not a generic calorie tracker and not an obvious AI-built template.



The design reference takes priority over default design decisions. Preserve its visual identity throughout the entire BITEY experience.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2224a20d-b26c-49b5-a738-b01c0ab6a77c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
