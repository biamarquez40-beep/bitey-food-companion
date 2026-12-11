# BITEY meal scan

Turn the Scan page into a clear, animated meal-photo workflow using the existing authenticated food-recognition function and verified nutrition records.

## What will change
- Add an inviting photo capture/upload state with an image preview, retake option, and simple next-step guidance.
- Show a calm analysis state with matching shimmer shapes and scan motion; handle non-food photos and retryable errors clearly.
- Present recognized foods with confidence, editable portions, selectable food-database matches, and recalculated meal totals. Never invent nutrition values; provide a Discover search path when no match is available.
- Let users choose the meal type and save confirmed matched foods through the existing meal logging flow, then offer a clear success/reset state.
- Add focused nutrition/scan helper tests and verify the phone and desktop experience, including reduced-motion behavior.

## Technical approach
Keep browser camera/file access in the Scan route, invoke the existing authenticated `analyzeMeal` server function, and reuse the project's nutrition math, meal mutation, design tokens, Button, and Motion patterns. Avoid backend/schema changes.
