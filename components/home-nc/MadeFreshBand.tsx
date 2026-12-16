import Image from "next/image";
import { cx } from "@/components/nc/cx";
import { Tbc } from "@/components/nc/Tbc";
import { MEDIA } from "@/lib/redesign/media";
import { findDishByTitle } from "@/lib/redesign/menu";
import { SAMPLE_DELIVERY, SHOW_SAMPLES } from "@/lib/redesign/samples";
import styles from "./MadeFreshBand.module.css";
import { MadeFreshSplit } from "./MadeFreshBandSplit";
import type { HomeSectionProps } from "./types";

/** The steak in the chef-hands photo; shown as the cut-out beside the words. */
const BAND_PLATE_TITLE = "Signature beef Steak with Pilaf rice";

/** 01 · "MADE FRESH DAILY" type band (Fraunces thin/black over hands-only plating). */
export function MadeFreshBand({ dishes }: HomeSectionProps) {
  const plate = findDishByTitle(dishes, BAND_PLATE_TITLE) ?? dishes.find((d) => d.cutout && d.category === "mains");
  const photo = MEDIA.img["chef-hands"];

  return (
    <section id="made-fresh" className={styles.band} aria-labelledby="made-fresh-title">
      <MadeFreshSplit className="nc-container">
        <div className={styles.stage}>
          <figure className={styles.frame}>
            <Image
              src={photo.src}
              width={photo.width}
              height={photo.height}
              alt="A chef's hands garnishing a steak and pilaf bowl with tweezers"
              sizes="(max-width: 767px) 216px, clamp(230px, 27vw, 400px)"
              className={styles.frameImg}
            />
            <span className={styles.scrim} aria-hidden="true" />
          </figure>
          <p className={styles.cap}>
            <span className={styles.capDot} aria-hidden="true" />
            Plated by hand, every morning
          </p>
          <h2 id="made-fresh-title" className={cx("nc-mix", styles.words)}>
            <span className={cx("nc-thin", styles.w1)}>Made</span> <span className={cx("nc-black", styles.w2)}>fresh</span>{" "}
            <span className={cx("nc-thin", styles.w3)}>daily</span>
          </h2>
          {plate?.cutout ? (
            <div className={styles.plate} aria-hidden="true">
              <Image src={plate.cutout.src} width={plate.cutout.w} height={plate.cutout.h} alt="" sizes="(max-width: 767px) 128px, 250px" />
            </div>
          ) : null}
        </div>

        <ol className={styles.foot}>
          <li className={styles.fact}>
            <span className={styles.n} aria-hidden="true">
              01
            </span>
            <div>
              <h3>Cooked this morning</h3>
              <p>Every dish is cooked fresh each day in our Al Safa kitchen, Dubai.</p>
            </div>
          </li>
          <li className={styles.fact}>
            <span className={styles.n} aria-hidden="true">
              02
            </span>
            <div>
              <h3>Portioned to your macros</h3>
              <p>Your nutritionist sets calories and protein; the kitchen weighs every plate to match.</p>
            </div>
          </li>
          <li className={styles.fact}>
            <span className={styles.n} aria-hidden="true">
              03
            </span>
            <div>
              <h3>At your door before 10 AM</h3>
              <p>
                Dubai, Abu Dhabi, Sharjah &amp; Ajman.
                {SHOW_SAMPLES ? (
                  <>
                    {" "}
                    Order by <Tbc>{SAMPLE_DELIVERY.orderCutoff}</Tbc> for tomorrow.
                  </>
                ) : null}
              </p>
            </div>
          </li>
        </ol>
      </MadeFreshSplit>
    </section>
  );
}
