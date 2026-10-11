import Link from "next/link";
import { AYI_CALCULATORS } from "@/lib/ayi/catalog";
import "./desk.css";

const MAIL = "mailto:axtsam30@gmail.com";

export default function HomePage() {
  return (
    <div className="desk">
      <header className="desk-header">
        <div className="desk-wrap desk-header-inner">
          <a className="desk-mark" href="#top">
            AYAM Strategies
          </a>
          <nav className="desk-nav" aria-label="Primary">
            <a href="#instruments">Instruments</a>
            <a href="#method">Method</a>
            <a href="#compare">Compare</a>
            <a href="#desk">Desk</a>
          </nav>
          <a className="desk-mail" href={MAIL}>
            axtsam30@gmail.com
          </a>
        </div>
      </header>

      <main id="top">
        <section className="desk-wrap desk-hero">
          <p className="desk-kicker">AI intelligence and data analysis</p>
          <h1>The analysis is done before the money moves.</h1>
          <p className="desk-lead">
            Data interpretation is hard. Done by hand, it is slow and easy to misread. AI intelligence drafts that
            reading in seconds. A person signs what you see.
          </p>
          <div className="desk-actions">
            <a className="desk-button" href={MAIL}>
              Commission a brief
            </a>
            <a className="desk-mail" href="#instruments">
              Start with an instrument
            </a>
          </div>
        </section>

        <section id="instruments" className="desk-section">
          <div className="desk-wrap">
            <p className="desk-kicker">One house</p>
            <h2>The instruments open the question. The desk signs the answer.</h2>
            <p className="desk-copy">
              Ayi and Ayo are not a second company, and they are not a subscription with a new name. They are how you
              enter. When the reading has to move money, it leaves this desk with a person on it.
            </p>
            <div className="desk-split">
              <article>
                <p className="desk-kicker">Ayi · a number</p>
                <h3>Instant calculation</h3>
                <p className="desk-copy">
                  A figure, not a judgment. The math is instant and it shows the working. No model is invited to
                  decorate it. Nine calculators. No sign-up. Your numbers stay on the page.
                </p>
                <p>
                  <Link className="desk-mail" href="/meet-ayi">
                    How Ayi works
                  </Link>
                </p>
              </article>
              <article>
                <p className="desk-kicker">Ayo · a messier question</p>
                <h3>A guided conversation</h3>
                <p className="desk-copy">
                  The decision is not one sum. Ayo walks it with you, from research you can check, and it says when it
                  does not know. Use Ayo before you spend. It does not sign for you.
                </p>
                <p>
                  <Link className="desk-mail" href="/meet-ayo">
                    Meet Ayo
                  </Link>
                </p>
              </article>
            </div>
            <ol className="desk-calcs">
              {AYI_CALCULATORS.map((calculator, index) => (
                <li key={calculator.slug}>
                  <Link className="desk-calc" href={`/ayi/${calculator.slug}`}>
                    <span className="desk-calc-n">0{index + 1}</span>
                    <span>
                      <strong>{calculator.title}</strong>
                      <p>{calculator.description}</p>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="method" className="desk-section">
          <div className="desk-wrap">
            <p className="desk-kicker">Method</p>
            <h2>One cut. Then a signature.</h2>
            <div className="desk-steps">
              <div className="desk-step">
                <span>01</span>
                <h3>Frame the decision</h3>
                <p>One sentence. The choice the data has to inform, not a tour of the tools.</p>
              </div>
              <div className="desk-step">
                <span>02</span>
                <h3>Cut the data and label it</h3>
                <p>Every claim is verified, an estimate, an assumption, or unknown.</p>
              </div>
              <div className="desk-step">
                <span>03</span>
                <h3>Let AI draft. A person signs.</h3>
                <p>Interpretation by hand is slow. AI intelligence drafts that reading in seconds.</p>
              </div>
              <div className="desk-step">
                <span>04</span>
                <h3>One gate, then a call</h3>
                <p>Scale, change, or stop. No second system until the first one has earned it.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="compare" className="desk-section">
          <div className="desk-wrap">
            <p className="desk-kicker">Human, then AI</p>
            <h2>The cost of a first reading is collapsing. Judgment is not.</h2>
            <p className="desk-copy">
              Intelligence used to be scarce and locked inside a few people. A small operator can now hold a first
              reading that once took a department. The person does not disappear. The person is the one who can be
              asked why.
            </p>
            <div className="desk-split">
              <article>
                <p className="desk-kicker">Before · a person alone</p>
                <h3>Hours, and two stories</h3>
                <ul className="desk-list">
                  <li>The slow part is hunting columns and rewriting the same comparison.</li>
                  <li>Two careful people can read one file and return two businesses.</li>
                  <li>A tired reader fills a hole with a fluent sentence. Nothing is labeled.</li>
                </ul>
              </article>
              <article>
                <p className="desk-kicker">After · AI, then a person</p>
                <h3>Seconds, then a signature</h3>
                <ul className="desk-list">
                  <li>The model drafts the reading in seconds. The cut is the same every time.</li>
                  <li>Each line is verified, an estimate, an assumption, or unknown.</li>
                  <li>A missing column stays blank. The person signs what may move money.</li>
                </ul>
              </article>
            </div>
            <p className="desk-copy">
              In 2023, a field experiment with 758 consultants at Boston Consulting Group gave some of them GPT-4 and
              some of them nothing. These figures are a study, not a promise about your file.
            </p>
            <div className="desk-facts">
              <div className="desk-fact">
                <strong>12.2%</strong>
                <p>More tasks finished, inside what the model could do.</p>
              </div>
              <div className="desk-fact">
                <strong>25.1%</strong>
                <p>Faster. Speed of the work, not speed of a signed decision.</p>
              </div>
              <div className="desk-fact">
                <strong>40%+</strong>
                <p>Higher scored quality on those inside-reach tasks.</p>
              </div>
              <div className="desk-fact">
                <strong>−19 pt</strong>
                <p>Worse on one harder judgment task, off the edge of the model.</p>
              </div>
            </div>
            <h3 style={{ marginTop: 56, fontSize: 36, maxWidth: "18ch" }}>
              Everyone can buy the same intelligence. That is why it is not the advantage.
            </h3>
            <div>
              <div className="desk-row">
                <h3>The plug is not the work</h3>
                <p>A subscription is the new electricity. A firm that only resells the plug has nothing to sell.</p>
              </div>
              <div className="desk-row">
                <h3>You are not beaten by the model</h3>
                <p>You are beaten by the operator who aims it and refuses the fluent wrong answer.</p>
              </div>
              <div className="desk-row">
                <h3>The engine is not the orbit</h3>
                <p>The product is the system around it: the cut, the blank, the test, and a person who can be asked why.</p>
              </div>
              <div className="desk-row">
                <h3>No stake, no signature</h3>
                <p>The subscription will answer. It has no stake in your cash drawer, and it cannot stand behind the sentence.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="desk" className="desk-section">
          <div className="desk-wrap">
            <p className="desk-kicker">What only this desk will do</p>
            <h2>A named person. A written result. A direct line.</h2>
            <div>
              <div className="desk-row">
                <h3>Sign your file</h3>
                <p>A subscription can draft any file. It cannot put a name on yours. Axt signs what a client is allowed to see.</p>
              </div>
              <div className="desk-row">
                <h3>Leave the hole empty</h3>
                <p>The model will fill a gap to sound finished. This desk will not. An unknown stays unknown.</p>
              </div>
              <div className="desk-row">
                <h3>Aim at your constraint</h3>
                <p>Only a reading pointed at your cash, your cost, and your customer changes the move.</p>
              </div>
              <div className="desk-row">
                <h3>Stay when others close</h3>
                <p>Other desks take Christmas and go dark. This one does not. The work runs 24 hours a day, 7 days a week.</p>
              </div>
            </div>
            <p className="desk-copy">
              If the draft and the cash drawer disagree, the cash drawer is right.
            </p>
            <a className="desk-button" href={MAIL}>
              Write to the desk
            </a>
          </div>
        </section>
      </main>

      <footer>
        <div className="desk-wrap desk-footer">
          <p className="desk-mark">AYAM Strategies</p>
          <p>Ayi calculates. Ayo talks it through. Axt signs.</p>
          <a href={MAIL}>axtsam30@gmail.com</a>
        </div>
      </footer>
    </div>
  );
}
