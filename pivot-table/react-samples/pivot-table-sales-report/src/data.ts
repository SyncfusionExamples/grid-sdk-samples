// Small, repeatable sales dataset: 30 customers, 4 regions, 6 products, 12 months of 2026.
// A seeded random generator keeps the numbers identical on every run.
export type SalesRow = {
  OrderId: number;
  OrderDate: Date;
  Month: string;
  Customer: string;
  Region: string;
  Category: string;
  Product: string;
  Quantity: number;
  Sales: number;
};

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const regions = ['North', 'South', 'East', 'West'];
const products: { name: string; category: string; price: number }[] = [
  { name: 'Road Bike', category: 'Bikes', price: 1200 },
  { name: 'Mountain Bike', category: 'Bikes', price: 1500 },
  { name: 'Helmet', category: 'Accessories', price: 85 },
  { name: 'Lock', category: 'Accessories', price: 40 },
  { name: 'Jersey', category: 'Clothing', price: 70 },
  { name: 'Gloves', category: 'Clothing', price: 35 }
];
const customers = [
  'Alder Cycles', 'Birch Sports', 'Cedar Outfitters', 'Delta Wheels', 'Elm Street Bikes', 'Fjord Gear',
  'Granite Cycles', 'Harbor Rides', 'Iris Sports', 'Juniper Trail', 'Kestrel Bikes', 'Lakeside Cycles',
  'Maple Outdoor', 'Northwind Sports', 'Orchard Bikes', 'Pine Ridge Cycles', 'Quartz Gear', 'Redwood Rides',
  'Summit Cycles', 'Tidewater Bikes', 'Upland Sports', 'Valley Wheels', 'Willow Cycles', 'Xenon Outdoor',
  'Yarrow Bikes', 'Zephyr Sports', 'Ashford Cycles', 'Brook Rides', 'Cobalt Gear', 'Dune Bikes'
];

// Mulberry32: tiny seeded random number generator.
function seeded(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildSales(): SalesRow[] {
  const random = seeded(2026);
  const rows: SalesRow[] = [];
  let id = 1;
  months.forEach((month, monthIndex) => {
    // Sales grow through the year, with a small dip in summer.
    const trend = 1 + monthIndex * 0.04 - (monthIndex === 6 || monthIndex === 7 ? 0.1 : 0);
    for (let i = 0; i < 60; i++) {
      // Squaring the random number makes a few customers order much more than the rest.
      const customerIndex = Math.floor(Math.pow(random(), 2) * customers.length);
      const product = products[Math.floor(random() * products.length)];
      const quantity = 1 + Math.floor(random() * 5);
      const day = 1 + Math.floor(random() * 27);
      rows.push({
        OrderId: id++,
        OrderDate: new Date(2026, monthIndex, day),
        Month: month,
        Customer: customers[customerIndex],
        Region: regions[customerIndex % regions.length],
        Category: product.category,
        Product: product.name,
        Quantity: quantity,
        Sales: Math.round(quantity * product.price * trend)
      });
    }
  });
  return rows;
}

export const salesData = buildSales();
