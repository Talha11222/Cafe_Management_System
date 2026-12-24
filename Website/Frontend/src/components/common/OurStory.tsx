
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import "./OurStory.css";

function OurStory() {
  return (
    <section className="our-story" id="story">
      <div className="story-inner">
        <motion.div
          className="story-image-wrap"
          initial={{ opacity: 0, x: -45 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: "easeOut" }}
        >
          <div className="story-image-frame" />

          <div className="story-image">
            <img
              src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1400&q=90"
              alt="Warm and welcoming specialty coffee shop interior"
              loading="lazy"
            />

            <div className="story-image-overlay" />

            <div className="story-image-label">
              <span>OUR LITTLE CORNER</span>
              <span>EST. WITH PASSION</span>
            </div>
          </div>

          <div className="story-image-stamp">
            <span>✳</span>
            <small>MADE WITH LOVE</small>
          </div>

          <span className="story-image-index">01 — 03</span>
        </motion.div>

        <motion.div
          className="story-content"
          initial={{ opacity: 0, x: 45 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, delay: 0.12, ease: "easeOut" }}
        >
          <div className="story-eyebrow">
            <span />
            A LITTLE ABOUT US
          </div>

          <h2>
            More than
            <br />
            just coffee.
            <br />
            <em>A feeling.</em>
          </h2>

          <p className="story-lead">
            We believe the best moments are often the simplest —
            a familiar place, a warm cup, and good company.
          </p>

          <p className="story-description">
            At Cafe House, coffee is an experience worth slowing
            down for. Every cup is prepared with care, quality
            ingredients, and a genuine passion for good coffee.
            From the first aroma to the final sip, we want every
            visit to feel like a moment worth remembering.
          </p>

          <div className="story-values">
            <div className="story-value">
              <strong>01</strong>
              <span>Quality ingredients</span>
            </div>

            <div className="story-value">
              <strong>02</strong>
              <span>Crafted with care</span>
            </div>

            <div className="story-value">
              <strong>03</strong>
              <span>Made for connection</span>
            </div>
          </div>

          <a href="#contact" className="story-link">
            <span>DISCOVER OUR EXPERIENCE</span>
            <span className="story-link-icon">
              <ArrowUpRight size={17} />
            </span>
          </a>
        </motion.div>
      </div>

      <div className="story-bottom-note" aria-hidden="true">
        <span>CAFE HOUSE</span>
        <span>GOOD COFFEE. GOOD MOMENTS.</span>
      </div>
    </section>
  );
}

export default OurStory;
