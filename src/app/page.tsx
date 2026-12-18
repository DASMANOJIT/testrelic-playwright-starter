import Image from "next/image";
import { products } from "@/lib/products";

export default function Home() {
  return (
    <>
      <header className="site-header" id="home">
        <div className="container header-inner">
          <a className="wordmark" href="#home" aria-label="Loop & Co. home">
            Loop <span>&amp;</span> Co.
          </a>
          <nav aria-label="Main navigation">
            <a href="#home">Home</a>
            <a href="#collection">Collection</a>
            <a href="#about">About</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="container hero" aria-labelledby="hero-heading">
          <div className="hero-copy">
            <h1 id="hero-heading">Handmade for everyday joy.</h1>
            <p>
              Thoughtfully crocheted accessories for the little moments that make
              life feel special. Discover soft textures, natural colours and
              pieces to treasure.
            </p>
            <a className="button" href="#collection">
              Explore Collection <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="hero-image">
            <Image
              src="/images/hero-tote.jpg"
              alt="Olive crochet tote and a yarn daisy resting on an oak bench"
              width={1200}
              height={900}
              preload
              unoptimized
            />
          </div>
        </section>

        <section className="container collection" id="collection" aria-labelledby="collection-heading">
          <div className="section-heading">
            <h2 id="collection-heading">The little things.</h2>
            <p>Meet our collection of everyday favourites.</p>
          </div>
          <div className="product-grid">
            {products.map((product) => (
              <article className="product" key={product.name} aria-label={product.name}>
                <Image
                  className="product-image"
                  src={product.image}
                  alt={product.alt}
                  width={800}
                  height={800}
                  unoptimized
                />
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p className="price">{product.price}</p>
                  <p className="product-description">{product.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="about" id="about" aria-labelledby="about-heading">
          <div className="container about-inner">
            <h2 id="about-heading">Made with care,<br /> stitch by stitch.</h2>
            <p>
              Loop &amp; Co. is a little fictional studio inspired by the warmth of handmade craft.
              We imagine accessories that bring colour, comfort and a personal touch to the everyday.
            </p>
          </div>
        </section>
      </main>

      <footer className="container site-footer">
        <a className="wordmark" href="#home" aria-label="Loop & Co. home">Loop <span>&amp;</span> Co.</a>
        <p>Fictional storefront for demonstration purposes.</p>
        <a className="back-link" href="#home">Back to top ↑</a>
      </footer>
    </>
  );
}
