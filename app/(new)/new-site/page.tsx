import type { Metadata } from "next";
import { AppBand } from "@/components/home-nc/AppBand";
import { ClosingCta } from "@/components/home-nc/ClosingCta";
import { DeliveryMap } from "@/components/home-nc/DeliveryMap";
import { FaqConcierge } from "@/components/home-nc/FaqConcierge";
import { GoalCards } from "@/components/home-nc/GoalCards";
import { HeroDial } from "@/components/home-nc/HeroDial";
import { HowItWorks } from "@/components/home-nc/HowItWorks";
import { MadeFreshBand } from "@/components/home-nc/MadeFreshBand";
import { MeetKitchen } from "@/components/home-nc/MeetKitchen";
import { MenuPreview } from "@/components/home-nc/MenuPreview";
import { PriceCheck } from "@/components/home-nc/PriceCheck";
import { ReelsWall } from "@/components/home-nc/ReelsWall";
import { Results } from "@/components/home-nc/Results";
import { TrustStrip } from "@/components/home-nc/TrustStrip";
import { YourWeek } from "@/components/home-nc/YourWeek";
import { buildPageMetadata } from "@/lib/metadata";
import { getDishes } from "@/lib/redesign/menu";
import { NC_HOME_META } from "@/lib/redesign/meta";
import { ns } from "@/lib/redesign/routes";

export const metadata: Metadata = buildPageMetadata({
  title: NC_HOME_META.title,
  description: NC_HOME_META.description,
  path: ns("/"),
  keywords: [
    "private chef meal plans Dubai",
    "luxury meal delivery UAE",
    "executive meal plans Dubai",
    "healthy meal delivery Dubai",
    "meal plan delivery Abu Dhabi",
    "premium meal subscription GCC",
    "high protein meal delivery Dubai",
    "keto meal plan UAE",
  ],
});

/** Menu data refreshes hourly (ISR); the page never fails if the API is down. */
export const revalidate = 3600;

export default async function Home() {
  const dishes = await getDishes();

  return (
    <div data-nc-page="" className="nc nc-page">
      <HeroDial dishes={dishes} />
      <MadeFreshBand dishes={dishes} />
      <TrustStrip dishes={dishes} />
      <GoalCards dishes={dishes} />
      <MenuPreview dishes={dishes} />
      <YourWeek dishes={dishes} />
      <MeetKitchen dishes={dishes} />
      <HowItWorks dishes={dishes} />
      <ReelsWall dishes={dishes} />
      <Results dishes={dishes} />
      <PriceCheck dishes={dishes} />
      <DeliveryMap dishes={dishes} />
      <FaqConcierge dishes={dishes} />
      <AppBand dishes={dishes} />
      <ClosingCta dishes={dishes} />
    </div>
  );
}
