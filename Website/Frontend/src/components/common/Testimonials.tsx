
import { Quote, Star } from "lucide-react";
import { motion } from "motion/react";
import "./Testimonials.css";

const reviews = [
  {
    name: "Ayesha Khan",
    role: "Coffee enthusiast",
    initials: "AK",
    review:
      "The atmosphere is beautiful, the coffee is exceptional, and every visit feels special. Definitely one of my favourite places to unwind.",
  },
  {
    name: "Ahmed Raza",
    role: "Regular customer",
    initials: "AR",
    review:
      "I love the attention to detail. From the presentation to the taste, everything feels thoughtfully prepared. The cappuccino is a must-try.",
  },
  {
    name: "Sara Malik",
    role: "Coffee lover",
    initials: "SM",
    review:
      "A lovely place to catch up with friends or enjoy a quiet coffee break. The warm atmosphere makes you want to stay a little longer.",
  },
];

function Testimonials() {
  return (
    <section className="testimonials-section" id="reviews">
      <div className="testimonials-inner">
        <motion.div
          className="testimonials-heading"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
        >
          <span className="testimonials-eyebrow">
            <span />
            WORDS FROM OUR GUESTS
            <span />
          </span>

          <h2>
            More than coffee.
            <br />
            <em>Moments that stay.</em>
          </h2>

          <p>
            Every cup has a story, and every guest becomes
            part of ours. Here's what makes Cafe House special.
          </p>
        </motion.div>

        <div className="testimonials-grid">
          {reviews.map((review, index) => (
            <motion.article
              className="testimonial-card"
              key={review.name}
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.65,
                delay: index * 0.15,
                ease: "easeOut",
              }}
            >
              <div className="testimonial-card-top">
                <div className="testimonial-quote-icon">
                  <Quote size={25} strokeWidth={1.4} />
                </div>

                <div
                  className="testimonial-stars"
                  aria-label="5 out of 5 stars"
                >
                  {Array.from({ length: 5 }).map((_, starIndex) => (
                    <Star
                      key={starIndex}
                      size={13}
                      fill="currentColor"
                      strokeWidth={1}
                    />
                  ))}
                </div>
              </div>

              <p className="testimonial-review">
                “{review.review}”
              </p>

              <div className="testimonial-person">
                <div className="testimonial-avatar">
                  {review.initials}
                </div>

                <div className="testimonial-person-info">
                  <h3>{review.name}</h3>
                  <span>{review.role}</span>
                </div>

                <div className="testimonial-verified">
                  <span>GUEST</span>
                </div>
              </div>

              <span className="testimonial-card-number">
                0{index + 1}
              </span>
            </motion.article>
          ))}
        </div>

        <motion.div
          className="testimonials-bottom"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <span />
          GOOD COFFEE. HAPPY PEOPLE.
          <span />
        </motion.div>
      </div>
    </section>
  );
}

export default Testimonials;
