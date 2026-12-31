export const LOW_STOCK_THRESHOLD = 5;

export const catalogueSeed = [
  {
    sku: "VW-LAP-001",
    slug: "vwon-study-laptop-14",
    name: "Vwon Study Laptop 14",
    description: "A 14-inch training laptop for coursework, browsing, and coding practice.",
    fullDescription:
      "The Vwon Study Laptop 14 is a fictional training notebook with a 14-inch display, 16 GB memory, and a 512 GB SSD. It is intended for classroom browsing and JavaScript practice.",
    imageUrl: "/images/products/laptop.jpg",
    category: "Laptops",
    pricePaise: 4599900,
    stockQuantity: 8,
    isActive: true,
  },
  {
    sku: "VW-MON-001",
    slug: "vwon-24-inch-ips-monitor",
    name: "Vwon 24-inch IPS Monitor",
    description: "A 24-inch IPS monitor for lab desks and dual-screen practice setups.",
    fullDescription:
      "The Vwon 24-inch IPS Monitor is a fictional Full HD display for training labs. Use it to practise product listing, stock checks, and later checkout flows.",
    imageUrl: "/images/products/monitor.jpg",
    category: "Monitors",
    pricePaise: 899900,
    stockQuantity: 6,
    isActive: true,
  },
  {
    sku: "VW-KEY-001",
    slug: "vwon-mechanical-keyboard",
    name: "Vwon Mechanical Keyboard",
    description: "A compact mechanical keyboard with clear key feedback for coding labs.",
    fullDescription:
      "The Vwon Mechanical Keyboard is a fictional classroom keyboard with mechanical switches and a compact layout for programming practice.",
    imageUrl: "/images/products/keyboard.jpg",
    category: "Peripherals",
    pricePaise: 249900,
    stockQuantity: 4,
    isActive: true,
  },
  {
    sku: "VW-MOU-001",
    slug: "vwon-wireless-mouse",
    name: "Vwon Wireless Mouse",
    description: "A wireless mouse for lab PCs, with a simple two-button layout.",
    fullDescription:
      "The Vwon Wireless Mouse is a fictional wireless mouse for classroom workstations. It is listed so students can practise catalogue and cart actions.",
    imageUrl: "/images/products/mouse.jpg",
    category: "Peripherals",
    pricePaise: 79900,
    stockQuantity: 12,
    isActive: true,
  },
  {
    sku: "VW-SSD-001",
    slug: "vwon-1tb-nvme-ssd",
    name: "Vwon 1TB NVMe SSD",
    description: "A 1 TB NVMe drive used to practise out-of-stock catalogue behaviour.",
    fullDescription:
      "The Vwon 1TB NVMe SSD is a fictional storage upgrade. This training SKU is seeded with zero stock so Add to Cart can be blocked.",
    imageUrl: "/images/products/ssd.jpg",
    category: "Storage",
    pricePaise: 549900,
    stockQuantity: 0,
    isActive: true,
  },
  {
    sku: "VW-RAM-001",
    slug: "vwon-16gb-ddr4-ram-kit",
    name: "Vwon 16GB DDR4 RAM Kit",
    description: "A 16 GB DDR4 memory kit for desktop upgrade practice.",
    fullDescription:
      "The Vwon 16GB DDR4 RAM Kit is a fictional dual-module memory kit for training scenarios that involve upgrades and stock checks.",
    imageUrl: "/images/products/ram.jpg",
    category: "Memory",
    pricePaise: 329900,
    stockQuantity: 7,
    isActive: true,
  },
  {
    sku: "VW-GPU-001",
    slug: "vwon-training-graphics-card",
    name: "Vwon Training Graphics Card",
    description: "A classroom graphics card for hardware lessons and low-stock checks.",
    fullDescription:
      "The Vwon Training Graphics Card is a fictional GPU used in hardware lessons. This SKU is seeded with low stock for catalogue tests.",
    imageUrl: "/images/products/gpu.jpg",
    category: "Components",
    pricePaise: 1899900,
    stockQuantity: 3,
    isActive: true,
  },
  {
    sku: "VW-MBD-001",
    slug: "vwon-atx-motherboard",
    name: "Vwon ATX Motherboard",
    description: "An ATX motherboard for PC-build lessons and component browsing.",
    fullDescription:
      "The Vwon ATX Motherboard is a fictional board for classroom PC-build exercises. Price and stock come from the server catalogue.",
    imageUrl: "/images/products/motherboard.jpg",
    category: "Components",
    pricePaise: 749900,
    stockQuantity: 5,
    isActive: true,
  },
  {
    sku: "VW-HDS-001",
    slug: "vwon-usb-headset",
    name: "Vwon USB Headset",
    description: "A USB headset with a microphone for online class sessions.",
    fullDescription:
      "The Vwon USB Headset is a fictional classroom headset with a built-in microphone for online training sessions.",
    imageUrl: "/images/products/headset.jpg",
    category: "Audio",
    pricePaise: 159900,
    stockQuantity: 9,
    isActive: true,
  },
];

export function availabilityFor(stockQuantity) {
  if (stockQuantity <= 0) {
    return "out_of_stock";
  }

  if (stockQuantity <= LOW_STOCK_THRESHOLD) {
    return "low_stock";
  }

  return "in_stock";
}

export function availabilityLabel(availability) {
  if (availability === "out_of_stock") {
    return "Out of stock";
  }

  if (availability === "low_stock") {
    return "Low stock";
  }

  return "In stock";
}

export function formatInr(pricePaise) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(pricePaise / 100);
}

export function toPublicProduct(row) {
  const stockQuantity = row.stock_quantity;
  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    name: row.name,
    description: row.description,
    fullDescription: row.full_description,
    pricePaise: row.price_paise,
    stockQuantity,
    availability: availabilityFor(stockQuantity),
    imageUrl: row.image_url,
    category: row.category,
  };
}
