import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, ScanLine, Sparkles, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo, Mascot } from "@/components/bitey/Mascot";
import { FOOD_IMAGES, HERO_IMAGE } from "@/components/bitey/food-images";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BITEY — Eat better. Know your food." },
      { name: "description", content: "Your intelligent everyday food companion. Snap a meal, see what's in it, and build habits that feel good." },
      { property: "og:title", content: "BITEY — Eat better. Know your food." },
      { property: "og:description", content: "Snap a meal, see what's in it, and build habits that feel good." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
  }, []);

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div className="mx-auto grid min-h-dvh max-w-[1200px] lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:px-10 lg:py-10">
        {/* Photo */}
        <div className="relative h-[58dvh] min-h-[380px] lg:h-auto lg:min-h-0 lg:order-2">
          <img
            src={HERO_IMAGE}
            alt="Grilled salmon bowl with avocado, tomatoes, cucumber and edamame"
            width={1280}
            height={1600}
            className="absolute inset-0 h-full w-full object-cover lg:rounded-[2.5rem] lg:shadow-float"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-fade-up lg:hidden" />
          <header className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-[max(env(safe-area-inset-top),1.25rem)] lg:hidden">
            <span className="glass rounded-full px-3 py-1.5">
              <Logo size={26} />
            </span>
            <Link to="/auth" className="glass press rounded-full px-4 py-2 text-sm font-semibold">
              Sign in
            </Link>
          </header>

          {/* floating glass chips */}
          <div className="absolute right-5 top-[28%] hidden animate-float sm:block lg:right-8">
            <div className="glass-strong flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-semibold">
              <span className="grid size-7 place-items-center rounded-full bg-leaf/30 text-leaf-deep">
                <Leaf className="size-4" />
              </span>
              Matched to real food data
            </div>
          </div>
          <div className="absolute bottom-[22%] left-5 hidden animate-float [animation-delay:1.5s] sm:block lg:bottom-10 lg:left-8">
            <div className="glass-strong flex items-center gap-3 rounded-2xl p-2 pr-4">
              <img src={FOOD_IMAGES.jollof} alt="" width={44} height={44} className="size-11 rounded-xl object-cover" />
              <div className="leading-tight">
                <div className="text-sm font-semibold">Jollof, plantain & chicken</div>
                <div className="text-xs text-muted-foreground">Nigerian · West African data</div>
              </div>
            </div>
          </div>
        </div>

        {/* Copy */}
        <div className="relative -mt-24 flex flex-col px-6 pb-[max(env(safe-area-inset-bottom),2rem)] lg:mt-0 lg:justify-center lg:px-0 lg:pb-0">
          <div className="hidden lg:mb-16 lg:block">
            <Logo size={40} />
          </div>
          <Mascot mood="wave" size={84} className="animate-rise" priority />
          <h1 className="text-display mt-5 max-w-[12ch] animate-rise text-balance [animation-delay:80ms]">
            Eat better. Know your food.
          </h1>
          <p className="mt-4 max-w-md animate-rise text-lg text-muted-foreground [animation-delay:160ms]">
            Your intelligent everyday food companion.
          </p>

          <div className="mt-8 flex animate-rise flex-col gap-3 sm:flex-row [animation-delay:240ms]">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link to={signedIn ? "/home" : "/auth"}>
                {signedIn ? "Open BITEY" : "Get Started"}
                <ArrowRight />
              </Link>
            </Button>
            {!signedIn && (
              <Button asChild size="lg" variant="glass" className="w-full sm:w-auto">
                <Link to="/auth" search={{ mode: "signin" }}>
                  I already have an account
                </Link>
              </Button>
            )}
          </div>

          <ul className="mt-10 grid max-w-lg animate-rise gap-3 text-sm [animation-delay:320ms] sm:grid-cols-2">
            <li className="glass flex items-center gap-3 rounded-2xl p-3.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-peach text-coral-deep">
                <ScanLine className="size-[18px]" />
              </span>
              Snap a plate, BITEY spots each food
            </li>
            <li className="glass flex items-center gap-3 rounded-2xl p-3.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sky text-sky-deep">
                <Sparkles className="size-[18px]" />
              </span>
              Nutrition from USDA, FAO & Open Food Facts
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
