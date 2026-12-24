
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Camera,
  Clock3,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";
import { Link } from "react-router-dom";

import "./ContactSection.css";

function ContactSection() {
  return (
    <section className="contact-section" id="contact">
      <div className="contact-top">
        <motion.div
          className="contact-copy"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <span className="contact-eyebrow">
            <span />
            COME FIND YOUR MOMENT
          </span>

          <h2>
            Your table
            <br />
            <em>is waiting.</em>
          </h2>

          <p>
            Whether it's your morning coffee, an afternoon catch-up,
            or a quiet moment to yourself, we'd love to welcome you.
            Step inside, slow down, and enjoy the Cafe House experience.
          </p>

          <Link to="/menu" className="contact-menu-link">
            Explore our menu
            <ArrowUpRight size={17} />
          </Link>
        </motion.div>

        <motion.div
          className="contact-image"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <img
            src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1200&q=85"
            alt="Warm and welcoming Cafe House interior"
            loading="lazy"
          />

          <div className="contact-image-caption">
            A PLACE TO SLOW DOWN
          </div>
        </motion.div>
      </div>

      <div className="contact-details">
        <a
          href="https://www.google.com/maps/search/?api=1&query=coffee+shop+Pakistan"
          target="_blank"
          rel="noreferrer"
          className="contact-detail"
        >
          <div className="contact-detail-icon">
            <MapPin size={20} />
          </div>

          <div>
            <span>VISIT US</span>
            <h3>Find our café</h3>
            <p>Contact us for our café location.</p>
          </div>
        </a>

        <div className="contact-detail">
          <div className="contact-detail-icon">
            <Clock3 size={20} />
          </div>

          <div>
            <span>OPENING HOURS</span>
            <h3>Come by anytime</h3>
            <p>Monday – Sunday · Hours to be announced</p>
          </div>
        </div>

        <a
          href="tel:+923000000000"
          className="contact-detail"
        >
          <div className="contact-detail-icon">
            <Phone size={20} />
          </div>

          <div>
            <span>SAY HELLO</span>
            <h3>Let's talk coffee</h3>
            <p>+92 300 0000000</p>
          </div>
        </a>

        <a
          href="mailto:hello@cafehouse.com"
          className="contact-detail"
        >
          <div className="contact-detail-icon">
            <Mail size={20} />
          </div>

          <div>
            <span>EMAIL US</span>
            <h3>We'd love to hear from you</h3>
            <p>hello@cafehouse.com</p>
          </div>
        </a>

        <a
          href="https://www.instagram.com/"
          target="_blank"
          rel="noreferrer"
          className="contact-detail"
        >
          <div className="contact-detail-icon">
            <Camera size={20} />
          </div>

          <div>
            <span>FOLLOW ALONG</span>
            <h3>Our coffee moments</h3>
            <p>Follow Cafe House on Instagram</p>
          </div>
        </a>
      </div>

      <div className="contact-bottom">
        <span />
        <p>WE LOOK FORWARD TO BREWING SOMETHING FOR YOU.</p>
        <span />
      </div>
    </section>
  );
}

export default ContactSection;
