/**
 * /plans summary + delivery group. Integration (PlanBuilder):
 *
 *   const b = usePlanBuilder({ catalogue });
 *   <div data-nc-page className="nc nc-page">
 *     <SubscriptionBanner b={b} />                          // top of the page (renders nothing unless subscribed)
 *     <div grid: minmax(0,1fr) 384px>
 *       <div blocks> …steps 1–4…
 *         <TrialCardMobile … price={trialTeaserPrice(b)} />                                   // under step 3 (phones only)
 *         <SwapCardMobile data={dishData} goal={b.activeGoalId} goalLabel={…} />            // under step 4 (phones only)
 *         <DeliveryStep b={b} />                                                            // step 5, #delivery-details
 *       </div>
 *       <PlanAside b={b} dishData={dishData} />                                             // sticky summary + side cards
 *     </div>
 *     <TrialPanel b={b} dishData={dishData} />              // #trial + #trial-delivery (full width, after the builder)
 *     …day preview…
 *     <MobileSummaryBar b={b} dishData={dishData} />        // phones only, fixed; render once
 *   </div>
 */
export { PLAN_IDS, focusPromoField } from "./ids";
export { PlanSummary } from "./PlanSummary";
export { PlanAside } from "./PlanAside";
export { MobileSummaryBar } from "./MobileSummaryBar";
export { TrialPanel } from "./TrialPanel";
export { SubscriptionBanner } from "./SubscriptionBanner";
export { AddressFields } from "./AddressFields";
export {
  Perks,
  TrialCard,
  TrialCardMobile,
  trialTeaserPrice,
  type TrialTeaserPrice,
  SwapCard,
  SwapCardMobile,
  HelpCard,
  menuHrefForGoal,
} from "./SideCards";
export { summaryModel, type SummaryModel, type SummaryRow } from "./summaryModel";
