
import { ArrowRight, Plus } from "lucide-react";
import { motion } from "motion/react";

const featuredItems = [
  {
    name: "Signature Cappuccino",
    category: "OUR CLASSICS",
    description: "Rich espresso, velvety steamed milk and delicate foam.",
    price: "650",
    image:
      "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=800&q=85",
    tag: "BESTSELLER",
  },
  {
    name: "Caramel Macchiato",
    category: "HOUSE FAVOURITES",
    description: "Smooth espresso layered with milk and golden caramel.",
    price: "750",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=85",
    tag: "CUSTOMER FAVOURITE",
  },
  {
    name: "Classic Iced Latte",
    category: "COLD BREWS",
    description: "A refreshing blend of espresso, chilled milk and ice.",
    price: "700",
    image:
      "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=85",
    tag: "REFRESHING",
  },
];

function FeaturedMenu() {
  return (
    <section className="featured-menu" id="menu">
      <div className="menu-heading">
        <motion.div
          className="menu-heading-copy"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <span className="section-eyebrow">
            <span />
            A TASTE OF CAFE HOUSE
          </span>

          <h2>
            Crafted to be
            <br />
            <em>savored.</em>
          </h2>

          <p>
            From your morning pick-me-up to your afternoon
            indulgence, discover the flavours that make every
            moment a little more special.
          </p>
        </motion.div>

        <a href="/menu" className="menu-view-all">
          Explore full menu
          <ArrowRight size={17} />
        </a>
      </div>

      <div className="menu-grid">
        {featuredItems.map((item, index) => (
          <motion.article
            className="menu-card"
            key={item.name}
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: index * 0.12 }}
          >
            <div className="menu-card-image-wrap">
              <img
                src={item.image}
                alt={item.name}
                className="menu-card-image"
                loading="lazy"
              />

              <span className="menu-card-tag">{item.tag}</span>

              <button
                className="menu-add-button"
                aria-label={`View ${item.name}`}
                onClick={() =>
                  alert(`${item.name} will be available for ordering soon!`)
                }
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="menu-card-content">
              <span className="menu-card-category">{item.category}</span>

              <div className="menu-card-title-row">
                <h3>{item.name}</h3>
                <span className="menu-price">
                  <small>PKR</small> {item.price}
                </span>
              </div>

              <p>{item.description}</p>

              <a href="/menu" className="menu-card-link">
                Discover more <ArrowRight size={14} />
              </a>
            </div>
          </motion.article>
        ))}
      </div>

      <div className="menu-bottom-note">
        <span className="menu-bottom-line" />
        <span>GOOD THINGS ARE BREWED HERE</span>
        <span className="menu-bottom-line" />
      </div>
    </section>
  );
}

export default FeaturedMenu;
