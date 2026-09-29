"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import Disclaimer from "@/components/Disclaimer";
import SplashScreen from "@/components/hero/SplashScreen";

function MagnifyingGlassIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="21" cy="21" r="11" />
      <path d="m29 29 10 10" />
      <path d="M16.5 21h9M21 16.5v9" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path d="M24 5 39 11v11c0 9.5-5.8 17.2-15 21-9.2-3.8-15-11.5-15-21V11L24 5Z" />
      <path d="m17 24 5 5 10-11" />
    </svg>
  );
}

function QuestionMarkIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path d="M17 17.5a7.5 7.5 0 0 1 14.5 2.7c0 5.3-7.5 5.3-7.5 10.3" />
      <circle cx="24" cy="38" r="1.5" className="home-trust-icon__dot" />
    </svg>
  );
}

export default function HomePage() {
  const [showWelcome, setShowWelcome] = useState(false);
  const dismissWelcome = useCallback(() => {
    setShowWelcome(false);
    sessionStorage.setItem("ayam_splash_seen", "true");
  }, []);

  useEffect(() => {
    if (!sessionStorage.getItem("ayam_splash_seen")) {
      // Client-only session state is intentionally hydrated after mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowWelcome(true);
    }
  }, []);

  useEffect(() => {
    if (!showWelcome) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showWelcome]);

  return (
    <main className="shell home-shell">
      {showWelcome && (
        <SplashScreen
          wingsOpenSrc="/images/owl-wings-open.png"
          onDismiss={dismissWelcome}
        />
      )}

      <header className="home-header enter">
        <h1 className="wordmark">Ayam</h1>
        <p className="tagline">A calm second opinion for business decisions.</p>
      </header>

      <section className="home-intro enter-delayed" aria-labelledby="home-intro-title">
        <div className="home-section-heading">
          <p className="label">What is this?</p>
          <h2 id="home-intro-title" className="home-heading">
            Big decisions are scary when you&rsquo;re guessing. AYAM helps you stop guessing.
          </h2>
        </div>
        <div className="home-intro-image">
          <Image
            src="/images/homepage-intro.png"
            alt="A worried business owner stands at a fork in the road beside a supportive owl."
            width={2848}
            height={1496}
            priority
            sizes="(max-width: 760px) 100vw, 1080px"
          />
        </div>
      </section>

      <section className="home-help" aria-labelledby="home-help-title">
        <div className="home-section-heading home-section-heading--centered">
          <p className="label">Two ways to get help</p>
          <h2 id="home-help-title" className="home-heading">Choose the kind of help you need.</h2>
        </div>

        <div className="home-help-grid">
          <Link className="home-help-card home-help-card--ayi" href="/meet-ayi">
            <div className="home-help-visual">
              <Image
                src="/images/ayi-ayo-split.png"
                alt="A focused owl holds a calculator beside percentage, division, multiplication and money symbols."
                fill
                sizes="(max-width: 760px) 100vw, 540px"
              />
            </div>
            <div className="home-help-copy">
              <p className="label">Ayi · Instant calculation</p>
              <h3>Have a number question?</h3>
              <p>Ayi does the math instantly — free, no AI, just honest calculation.</p>
              <span className="btn btn-primary home-help-button">Meet Ayi</span>
            </div>
          </Link>

          <Link className="home-help-card home-help-card--ayo" href="/meet-ayo">
            <div className="home-help-visual">
              <Image
                src="/images/ayi-ayo-split.png"
                alt="A conversational owl gestures beneath a speech bubble."
                fill
                sizes="(max-width: 760px) 100vw, 540px"
              />
            </div>
            <div className="home-help-copy">
              <p className="label">Ayo · Guided conversation</p>
              <h3>Have a messier question?</h3>
              <p>Ayo talks it through with you, using real research.</p>
              <span className="btn btn-primary home-help-button">Meet Ayo</span>
            </div>
          </Link>
        </div>
      </section>

      <section className="home-trust" aria-labelledby="home-trust-title">
        <div className="home-section-heading home-section-heading--centered">
          <p className="label">Why trust us</p>
          <h2 id="home-trust-title" className="home-heading">Clear about what we know—and what we don&rsquo;t.</h2>
        </div>
        <div className="home-trust-grid">
          <div className="home-trust-item">
            <span className="home-trust-icon"><MagnifyingGlassIcon /></span>
            <p>Shows its work, every time</p>
          </div>
          <div className="home-trust-item">
            <span className="home-trust-icon"><ShieldIcon /></span>
            <p>Your numbers stay private</p>
          </div>
          <div className="home-trust-item">
            <span className="home-trust-icon"><QuestionMarkIcon /></span>
            <p>Says &ldquo;I don&rsquo;t know&rdquo; when it doesn&rsquo;t</p>
          </div>
        </div>
      </section>

      <Disclaimer />
    </main>
  );
}
