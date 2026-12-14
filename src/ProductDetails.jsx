import { useEffect, useState } from "react";

const parseArray = (value) => {
  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
};

const getImageUrl = (image) => image || "";

const isImageFile = (url) =>
  typeof url === "string" && /\.(png|jpe?g|webp|gif|svg)$/i.test(url);

const getSpecification = (item, index) => {
  if (Array.isArray(item)) {
    return {
      name: item[0] || `Specification ${index + 1}`,
      value: item[1] ?? "",
    };
  }

  if (item && typeof item === "object") {
    return {
      name:
        item.name ||
        item.label ||
        item.title ||
        item.key ||
        item.parameter ||
        `Specification ${index + 1}`,
      value:
        item.value ??
        item.text ??
        item.description ??
        item.details ??
        "",
    };
  }

  return {
    name: `Specification ${index + 1}`,
    value: item ?? "",
  };
};

const documentFolderMap = {
  "Smart Switch WiFi": "smart-switch-wifi",
  "Automatic Light On Sensor": "automatic-light-on-sensor",
  "Smart Wi-Fi Wall Switch": "smart-wifi-wall-switch",
  "Smart Door & Window Sensor": "smart-door-window-sensor",
  "Temperature & Humidity Sensor": "temperature-humidity-sensor",
  "Smart Wi-Fi Camera Module": "smart-wifi-camera-module",
  "Smart Wi-Fi Plug": "smart-wifi-plug",
};

const documentTypes = [
  {
    key: "user-manual.pdf",
    title: "User Manual",
    description: "Product usage and operating instructions",
  },
  {
    key: "wiring-diagram.pdf",
    title: "Wiring / Connection Diagram",
    description: "Electrical connection reference",
  },
  {
    key: "installation-guide.pdf",
    title: "Installation Guide",
    description: "Product installation instructions",
  },
  {
    key: "datasheet.pdf",
    title: "Technical Datasheet",
    description: "Product technical information",
  },
];

function ProductDetails({ product, onBack }) {
  const [lightboxImage, setLightboxImage] = useState("");
  const [selectedImage, setSelectedImage] = useState(product?.image || "");
  const [availableDocuments, setAvailableDocuments] = useState([]);

  const folder = documentFolderMap[product?.name] || "";

  // Dynamic SEO Metadata for each product
  useEffect(() => {
    if (!product) return;

    const slug = product.name
      .toLowerCase()
      .trim()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const title = `${product.name} | EVA NOVARA Technologies`;

    const description = (
      product.seoDescription ||
      product.description ||
      `Explore ${product.name} by EVA NOVARA Technologies.`
    ).slice(0, 160);

    const canonicalUrl = `https://evanovara.com/products/${slug}`;

    document.title = title;

    // Meta Description
    let metaDescription = document.querySelector(
      'meta[name="description"]'
    );

    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.setAttribute("name", "description");
      document.head.appendChild(metaDescription);
    }

    metaDescription.setAttribute("content", description);

    // Canonical URL
    let canonical = document.querySelector(
      'link[rel="canonical"]'
    );

    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }

    canonical.setAttribute("href", canonicalUrl);

    // Open Graph Metadata
    const setOgMeta = (property, content) => {
      let tag = document.querySelector(
        `meta[property="${property}"]`
      );

      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute("property", property);
        document.head.appendChild(tag);
      }

      tag.setAttribute("content", content);
    };

    setOgMeta("og:type", "product");
    setOgMeta("og:title", title);
    setOgMeta("og:description", description);
    setOgMeta("og:url", canonicalUrl);
    setOgMeta(
      "og:image",
      product.image
        ? new URL(product.image, window.location.origin).href
        : "https://evanovara.com/images/brand/eva-novara-icon.png"
    );

  }, [product]);

  useEffect(() => {
    setSelectedImage(product?.image || "");
    setLightboxImage("");
  }, [product?.image]);

  useEffect(() => {
    if (!folder) {
      setAvailableDocuments([]);
      return undefined;
    }

    let cancelled = false;

    const checkDocuments = async () => {
      const results = await Promise.all(
        documentTypes.map(async (doc) => {
          const path = `/documents/${folder}/${doc.key}`;

          try {
            const response = await fetch(path, { method: "HEAD" });
            const contentType = response.headers.get("content-type") || "";

            return response.ok &&
              (contentType.includes("application/pdf") ||
                path.toLowerCase().endsWith(".pdf"))
              ? { ...doc, path }
              : null;
          } catch {
            return null;
          }
        })
      );

      if (!cancelled) {
        setAvailableDocuments(results.filter(Boolean));
      }
    };

    setAvailableDocuments([]);
    checkDocuments();

    return () => {
      cancelled = true;
    };
  }, [folder]);

  if (!product) return <h2>Product not found</h2>;

  const features = parseArray(product.features);
  const working = parseArray(product.working);
  const applications = parseArray(product.applications);
  const specifications = parseArray(product.specifications);
  const boxContents = parseArray(product.boxContents || product.box_contents);
  const gallery = parseArray(product.gallery);

  const productImages = [
    ...new Set([product.image, ...gallery].filter(Boolean)),
  ];

  const manual = product.manual || "";
  const wiringDiagram = product.wiringDiagram || "";
  const installationGuide = product.installationGuide || "";

  const amazonLink = product.amazonLink || "";
  const flipkartLink = product.flipkartLink || "";

  const video = product.video || product.videoUrl || "";

  const featureIcons = ["💡", "📶", "⚙️", "🏠", "📱", "🔌"];

  // Customer Enquiry Details
  const whatsappNumber = "916388462704";
  const emailAddress = "info@evanovara.com";

  const enquiryMessage = encodeURIComponent(
    `Hello EVA NOVARA Technologies,

I would like to enquire about the following product:

Product: ${product.name}

Please share more information about this product.

Thank you.`
  );

  const whatsappLink =
    `https://wa.me/${whatsappNumber}?text=${enquiryMessage}`;

  const enquirySubject = encodeURIComponent(
    `Product Enquiry: ${product.name}`
  );

  const enquiryBody = encodeURIComponent(
    `Hello EVA NOVARA Team,

I would like to enquire about ${product.name}.

Please share more information about this product.

Thank you.`
  );

const emailLink =
  `https://mail.google.com/mail/?view=cm&fs=1&to=${emailAddress}&su=${enquirySubject}&body=${enquiryBody}`;

  return (
    <main className="product-details-page">

      {/* Back Button */}
      <div className="product-back-button">
        <button onClick={onBack}>← Back to Products</button>
      </div>

      {/* Breadcrumb */}
      <div className="product-breadcrumb">
        Home / Products / {product.category}
      </div>

      {/* Product Overview and Image Gallery */}
      <section className="product-details-container">

        <div className="product-details-image">

          <img
            src={getImageUrl(selectedImage || product.image)}
            alt={product.name}
            className="zoomable-product-image"
            onClick={() =>
              setLightboxImage(
                getImageUrl(selectedImage || product.image)
              )
            }
            onError={(event) => {
              event.currentTarget.style.visibility = "hidden";
            }}
          />

          {productImages.length > 1 && (
            <div className="product-image-thumbnails">

              {productImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  className={`product-thumbnail ${
                    selectedImage === image ? "active" : ""
                  }`}
                  onClick={() => setSelectedImage(image)}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img
                    src={getImageUrl(image)}
                    alt={`${product.name} view ${index + 1}`}
                  />
                </button>
              ))}

            </div>
          )}

        </div>

        {/* Product Information */}
        <div className="product-details-info">

          <span className="product-category">
            {product.category}
          </span>

          <h1>{product.name}</h1>

          <p className="product-description">
            {product.description}
          </p>

          {/* Marketplace Buttons */}
          <div className="marketplace-buttons">

            {amazonLink ? (
              <a
                href={amazonLink}
                target="_blank"
                rel="noopener noreferrer"
                className="marketplace-button amazon-button"
              >
                Buy on Amazon →
              </a>
            ) : (
              <span className="document-coming-soon">
                Amazon - Coming Soon
              </span>
            )}

            {flipkartLink ? (
              <a
                href={flipkartLink}
                target="_blank"
                rel="noopener noreferrer"
                className="marketplace-button flipkart-button"
              >
                Buy on Flipkart →
              </a>
            ) : (
              <span className="document-coming-soon">
                Flipkart - Coming Soon
              </span>
            )}

          </div>

          {/* Customer Contact Buttons */}
          <div className="product-contact-buttons">

            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="product-contact-button whatsapp-contact"
            >
              🟢 WhatsApp Enquiry
            </a>

            <a
              href={emailLink}
              className="product-contact-button email-contact"
            >
              ✉ Email Enquiry
            </a>

          </div>

        </div>

      </section>

      {/* Product Overview */}
      {product.overview && (
        <section className="product-extra-section">
          <h2>Product Overview</h2>
          <p>{product.overview}</p>
        </section>
      )}

      {/* Key Features */}
      {features.length > 0 && (
        <section className="product-features">

          <h2>Key Features</h2>

          <div className="feature-grid">

            {features.map((feature, index) => {

              const isObject =
                typeof feature === "object" && feature !== null;

              const title = isObject
                ? feature.title || feature.name || feature.label
                : feature;

              const description = isObject
                ? feature.text || feature.description || ""
                : "";

              return (
                <div key={index}>

                  <span>
                    {isObject
                      ? feature.icon || "✓"
                      : featureIcons[index % featureIcons.length]}
                  </span>

                  <h3>{title}</h3>

                  {description && <p>{description}</p>}

                </div>
              );
            })}

          </div>

        </section>
      )}

      {/* How It Works */}
      {working.length > 0 && (
        <section className="how-it-works">

          <h2>How It Works</h2>

          <div className="working-flow">

            {working.map((step, index) => (
              <span key={index}>
                {typeof step === "object"
                  ? step.text || step.title || step.description
                  : step}
              </span>
            ))}

          </div>

        </section>
      )}

      {/* Applications */}
      {applications.length > 0 && (
        <section className="product-extra-section">

          <h2>Applications</h2>

          <div className="application-grid">

            {applications.map((item, index) => (
              <div key={index} className="application-card">
                ✓{" "}
                {typeof item === "object"
                  ? item.name || item.title || item.text
                  : item}
              </div>
            ))}

          </div>

        </section>
      )}

      {/* Technical Specifications */}
      {specifications.length > 0 && (
        <section className="product-extra-section">

          <h2>Technical Specifications</h2>

          <table className="specification-table">

            <tbody>

              {specifications.map((item, index) => {

                const spec = getSpecification(item, index);

                return (
                  <tr key={index}>
                    <th>{spec.name}</th>
                    <td>{spec.value}</td>
                  </tr>
                );
              })}

            </tbody>

          </table>

        </section>
      )}

      {/* Wiring Diagram */}
      {wiringDiagram && (
        <section className="product-extra-section">

          <h2>Wiring / Connection Diagram</h2>

          {isImageFile(wiringDiagram) ? (

            <img
              className="product-document-image"
              src={wiringDiagram}
              alt={`${product.name} Wiring Diagram`}
            />

          ) : (

            <a
              href={wiringDiagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              View Wiring Diagram →
            </a>

          )}

        </section>
      )}

      {/* Installation Guide */}
      {installationGuide && (
        <section className="product-extra-section">

          <h2>Installation Guide</h2>

          <a
            href={installationGuide}
            target="_blank"
            rel="noopener noreferrer"
          >
            View Installation Guide →
          </a>

        </section>
      )}

      {/* User Manual */}
      {manual && (
        <section className="product-extra-section">

          <h2>User Manual</h2>

          <a
            href={manual}
            target="_blank"
            rel="noopener noreferrer"
          >
            View / Download User Manual (PDF) →
          </a>

        </section>
      )}

      {/* Product Video */}
      {video && (
        <section className="product-extra-section">

          <h2>Product Video</h2>

          <video
            controls
            className="product-video"
            src={video}
          >
            Your browser does not support video playback.
          </video>

        </section>
      )}

      {/* Product Documentation */}
      <section className="product-extra-section">

        <h2>Product Documentation</h2>

        <div className="documentation-grid">

          {documentTypes.map((doc) => {

            const available = availableDocuments.find(
              (item) => item.key === doc.key
            );

            return (
              <div className="documentation-card" key={doc.key}>

                <div className="documentation-icon">
                  📄
                </div>

                <h3>{doc.title}</h3>

                <p>{doc.description}</p>

                {available ? (

                  <a
                    href={available.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="document-download-button"
                  >
                    View / Download PDF
                  </a>

                ) : (

                  <span className="document-coming-soon">
                    Coming Soon
                  </span>

                )}

              </div>
            );
          })}

        </div>

      </section>

      {/* What's in the Box */}
      {boxContents.length > 0 && (
        <section className="product-extra-section">

          <h2>What's in the Box?</h2>

          <ul className="box-content-list">

            {boxContents.map((item, index) => (
              <li key={index}>
                ✓{" "}
                {typeof item === "object"
                  ? item.name || item.title || item.text
                  : item}
              </li>
            ))}

          </ul>

        </section>
      )}

      {/* Full-Screen Image Viewer */}
      {lightboxImage && (

        <div
          className="image-lightbox"
          onClick={() => setLightboxImage("")}
          role="presentation"
        >

          <button
            type="button"
            className="lightbox-close"
            onClick={() => setLightboxImage("")}
            aria-label="Close image"
          >
            ×
          </button>

          <img
            src={lightboxImage}
            alt="Product enlarged view"
            onClick={(event) => event.stopPropagation()}
          />

        </div>

      )}

    </main>
  );
}

export default ProductDetails;
