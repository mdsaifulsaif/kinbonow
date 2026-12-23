import Link from "next/link";
import type { ReactNode } from "react";

// dashboard কীভাবে চালাতে হয় তার লেখা নির্দেশিকা। কিছু বদলালে এখানেও লেখা মিলিয়ে নিতে হবে।

const TOC = [
  { id: "start", label: "শুরু করার ক্রম" },
  { id: "home", label: "Home page কীভাবে চলে" },
  { id: "sections", label: "প্রতিটা section" },
  { id: "products", label: "Product row কোথা থেকে আসে" },
  { id: "hero", label: "Hero slider" },
  { id: "banner", label: "Static banner" },
  { id: "coupons", label: "Coupon ও Offer" },
  { id: "popup", label: "Offer popup" },
  { id: "delivery", label: "Delivery ও area" },
  { id: "theme", label: "Theme (রং ও font)" },
  { id: "customers", label: "Customer এর message" },
  { id: "sizes", label: "ছবির size" },
  { id: "links", label: "কাজের link" },
];

const SECTIONS: { name: string; shows: string; from: string }[] = [
  { name: "Hero slider", shows: "উপরের বড় slider, পাশে একটা ছোট banner", from: "এই section এর ভিতরে Slider images" },
  { name: "Feature strip", shows: "ছোট প্রতিশ্রুতি, যেমন “১০০% তাজা”, “Cash on delivery”", from: "section এ নিজে লিখে দেন (সর্বোচ্চ ৬টা)" },
  { name: "Categories", shows: "category এর গোল ছবি", from: "Categories menu এর active category" },
  { name: "Product row", shows: "এক সারি product", from: "যে source বাছবেন (নিচে দেখুন)" },
  { name: "Product tabs", shows: "কয়েকটা tab, প্রতিটায় আলাদা product", from: "প্রতি tab এর নিজের source" },
  { name: "Static banner", shows: "বিজ্ঞাপনের banner", from: "section এ ছবি, লেখা, link দেন" },
  { name: "Brands", shows: "brand এর নাম", from: "Brands menu এর active brand" },
  { name: "Subscription plans", shows: "৩টা package, একটা “Most popular”", from: "Subscriptions → Packages" },
  { name: "Delivery charges", shows: "কত টাকার order এ কত delivery charge", from: "Store Settings → Delivery" },
  { name: "Customer reviews", shows: "customer দের review slider", from: "Reviews menu এ Featured করা review" },
  { name: "Delivery areas", shows: "কোন কোন এলাকায় delivery হয়, map", from: "Areas menu এর active area" },
  { name: "Offers (coupons)", shows: "চালু coupon এর card, code copy করার button", from: "Coupons menu" },
];

const SOURCES: { name: string; how: string }[] = [
  { name: "Featured", how: "Product edit → Promotion → “Featured Product” চালু করুন" },
  { name: "New arrivals", how: "Product edit → Promotion → “New Arrival Badge” চালু করুন" },
  { name: "Best sellers", how: "নিজে থেকে আসে — যেটা সবচেয়ে বেশি বিক্রি হয়েছে" },
  { name: "Combo packs", how: "Product বানানোর সময় type “Combo” দিন" },
  { name: "On sale", how: "Product এ Sale Price দিন, Regular Price এর চেয়ে কম" },
  { name: "From a category", how: "একটা category বেছে নিন, তার product আসবে" },
  { name: "Pick products by hand", how: "নিজে খুঁজে খুঁজে product বেছে দিন" },
];

const BANNERS: { name: string; looks: string; image: string }[] = [
  { name: "Split", looks: "বামে লেখা ও button, ডানে ছবি, হালকা রঙের পেছন", image: "1200 × 800 px" },
  { name: "Full", looks: "পুরোটা একটা চওড়া ছবি, click করলে link এ যায়", image: "2400 × 600 px, mobile এর জন্য আলাদা 1080 × 675 px (optional)" },
  { name: "Dark", looks: "গাঢ় রঙের উপর বড় লেখা, ছবি optional", image: "1200 × 800 px" },
  { name: "Grid", looks: "Promotional Banners এর active banner গুলো পাশাপাশি", image: "Promotional Banners এ 1280 × 720 px" },
];

const SIZES: { where: string; size: string }[] = [
  { where: "Hero slide", size: "2040 × 600 px (phone এ মাঝের 1200 × 600 দেখায়, লেখা মাঝে রাখুন)" },
  { where: "Hero এর পাশের ছোট banner", size: "680 × 600 px" },
  { where: "Static banner (split / dark)", size: "1200 × 800 px" },
  { where: "Static banner (full)", size: "2400 × 600 px, mobile 1080 × 675 px" },
  { where: "Promotional banner", size: "1280 × 720 px" },
  { where: "Product / package", size: "800 × 800 px" },
  { where: "Category / brand", size: "400 × 400 px" },
  { where: "Logo", size: "600 × 130 px (PNG, পেছন স্বচ্ছ)" },
  { where: "Favicon", size: "512 × 512 px" },
  { where: "Offer popup", size: "1080 × 1080 px" },
];

const LINKS: { link: string; opens: string }[] = [
  { link: "/category/vegetables", opens: "একটা category (slug টা category তালিকায় দেখুন)" },
  { link: "/search?onSale=true", opens: "ছাড়ের সব product" },
  { link: "/search?filter=featured", opens: "Featured product" },
  { link: "/search?type=combo", opens: "Combo pack" },
  { link: "/#plans", opens: "Home এর subscription অংশ" },
  { link: "/contact", opens: "Contact page" },
  { link: "https://…", opens: "বাইরের যেকোনো site" },
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 bg-white rounded-2xl border border-gray-100 p-6 space-y-3 text-sm text-gray-700 leading-relaxed">
      <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      {children}
    </section>
  );
}

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-100">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-xs text-gray-500">
          <tr>{head.map((h) => <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {rows.map((r) => (
            <tr key={r[0]}>
              {r.map((c, i) => <td key={i} className={`px-4 py-2.5 align-top ${i === 0 ? "font-semibold text-gray-900 whitespace-nowrap" : ""}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="list-decimal pl-5 space-y-1.5">
      {items.map((s, i) => <li key={i}>{s}</li>)}
    </ol>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="rounded-xl bg-amber-50 text-amber-800 px-4 py-3 text-[13px]">{children}</p>;
}

function Go({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="font-semibold text-[var(--color-primary)] hover:underline">{children}</Link>;
}

export default function GuidePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">System guide</h1>
        <p className="text-sm text-gray-500 mt-1">Dashboard থেকে site এর কোন জিনিস কোথায় বদলাবেন, ধাপে ধাপে।</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <nav aria-label="Guide sections" className="lg:sticky lg:top-24 bg-white rounded-2xl border border-gray-100 p-3">
          <ul className="space-y-0.5 text-sm">
            {TOC.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`} className="block px-3 py-1.5 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900">{t.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-3 space-y-6">
          <Section id="start" title="শুরু করার ক্রম">
            <p>নতুন করে store সাজাতে এই ক্রমে কাজ করুন, তাহলে পরের ধাপে আগের জিনিস বাছাই করা যাবে।</p>
            <Steps items={[
              <><Go href="/dashboard/admin/settings">Store Settings</Go>: store এর নাম, logo, phone, ঠিকানা, delivery charge।</>,
              <><Go href="/dashboard/admin/units">Units</Go>, <Go href="/dashboard/admin/categories">Categories</Go>, <Go href="/dashboard/admin/brands">Brands</Go>।</>,
              <><Go href="/dashboard/admin/products/new">Products</Go>: ছবি, দাম, stock, Featured / New Arrival / Sale Price।</>,
              <><Go href="/dashboard/admin/areas">Areas</Go>: কোন এলাকায় delivery দেবেন।</>,
              <><Go href="/dashboard/admin/home-sections">Home Page</Go>: কোন section কোন ক্রমে দেখাবে।</>,
              <><Go href="/dashboard/admin/coupons">Coupons</Go> ও Offer popup: offer চালানো।</>,
            ]} />
          </Section>

          <Section id="home" title="Home page কীভাবে চলে">
            <p>Home page কতগুলো section দিয়ে তৈরি। <Go href="/dashboard/admin/home-sections">Home Page</Go> এ যে ক্রমে আছে, site এ উপর থেকে নিচে সেই ক্রমেই দেখায়। Save করার এক মিনিটের মধ্যে site এ বদল দেখা যায়।</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><b>Add section</b>: নতুন section যোগ করুন — আগে type বাছুন, তারপর লেখা / ছবি দিন।</li>
              <li><b>↑ ↓</b>: section উপরে বা নিচে সরান।</li>
              <li><b>চোখের icon</b>: মুছে না ফেলে লুকিয়ে রাখুন, পরে আবার দেখান।</li>
              <li><b>Pencil</b>: edit, <b>Trash</b>: মুছে ফেলা।</li>
            </ul>
            <Note>একই type এর section একাধিকবার দেওয়া যায় — যেমন দুটো Product row (একটা “Featured”, একটা “Fruits” category), বা দুটো Static banner।</Note>
          </Section>

          <Section id="sections" title="প্রতিটা section কী দেখায়">
            <Table head={["Section", "Site এ কী দেখায়", "তথ্য কোথা থেকে আসে"]} rows={SECTIONS.map((s) => [s.name, s.shows, s.from])} />
            <p>বেশিরভাগ section এ <b>Title</b>, তার উপরে ছোট লেখা (<b>Small label</b>), কতগুলো দেখাবে (<b>How many to show</b>), আর <b>View all</b> button এর লেখা ও link দেওয়া যায়। View all link খালি রাখলে ঠিক link নিজে থেকে বসে।</p>
            <Note>কোনো section এ দেখানোর মতো কিছু না থাকলে (যেমন চালু coupon নেই) সেই section টা site এ নিজে থেকে লুকিয়ে থাকে।</Note>
          </Section>

          <Section id="products" title="Product row এ product কোথা থেকে আসে">
            <p>Product row বা Product tabs বানানোর সময় <b>Source</b> বাছতে হয়:</p>
            <Table head={["Source", "Product কীভাবে এই row তে আসবে"]} rows={SOURCES.map((s) => [s.name, s.how])} />
            <p>Stock এ থাকা product আগে দেখায়। Desktop এ এক সারিতে ৬টা ধরে, তাই “How many to show” ৬ বা ১২ দিলে সারি পূর্ণ দেখায়।</p>
          </Section>

          <Section id="hero" title="Hero slider (উপরের বড় ছবি)">
            <Steps items={[
              <>Home Page এ <b>Hero slider</b> section এর pencil চাপুন।</>,
              <><b>Slider images</b> অংশে “Add slide” → ছবি (2040 × 600 px) ও link দিন। এখানের বদল সাথে সাথে save হয়।</>,
              <>২টা বা বেশি slide থাকলে নিজে থেকে ঘোরে। তীর দিয়ে slide এর ক্রম বদলান।</>,
              <>চাইলে পাশে ছোট banner দিন (680 × 600 px) — শুধু laptop / desktop এ দেখায়। খালি রাখলে slider পুরো চওড়া হয়।</>,
            ]} />
            <Note>Phone এ slide এর শুধু মাঝের অংশ দেখায়, তাই লেখা বা মূল জিনিস ছবির মাঝখানে রাখুন।</Note>
          </Section>

          <Section id="banner" title="Static banner যোগ করা">
            <Steps items={[
              <><Go href="/dashboard/admin/home-sections">Home Page</Go> → <b>Add section</b> → <b>Static banner</b>।</>,
              <><b>Banner style</b> বাছুন (নিচের তালিকা দেখুন)।</>,
              <>Title, Text, Button text আর Link দিন। Link এ কী দেবেন তা “কাজের link” অংশে আছে।</>,
              <>ছবি upload করুন। চাইলে Background color বদলান, বা দ্বিতীয় একটা link দিন।</>,
              <>“Show on the home page” টিক দিয়ে Save করুন, তারপর ↑ ↓ দিয়ে জায়গামতো বসান।</>,
            ]} />
            <Table head={["Style", "দেখতে কেমন", "ছবির size"]} rows={BANNERS.map((b) => [b.name, b.looks, b.image])} />
            <p><b>Grid</b> style এর banner গুলো আসে <Go href="/dashboard/admin/promotional-banners">Promotional Banners</Go> থেকে — সেখানে banner বানিয়ে active রাখুন, তারপর Grid style এর Static banner যোগ করুন।</p>
          </Section>

          <Section id="coupons" title="Coupon বানানো ও home এ Offer দেখানো">
            <Steps items={[
              <><Go href="/dashboard/admin/coupons">Coupons</Go> → নতুন coupon।</>,
              <><b>Code</b> (customer যা লিখবে, যেমন FRESH20) আর <b>Name</b> / বিবরণ দিন — এগুলো offer card এ দেখায়।</>,
              <><b>Discount Type</b>: Percentage (%) বা Fixed Amount (৳)। Percentage হলে <b>Max Discount</b> দিয়ে সর্বোচ্চ ছাড় বেঁধে দিন।</>,
              <><b>Min Purchase</b>: কমপক্ষে কত টাকার বাজার করলে coupon চলবে।</>,
              <><b>Start Date</b> ও <b>End Date</b>: এই সময়ের মধ্যেই coupon চলবে।</>,
              <><b>Total Usage Limit</b>: মোট কতবার ব্যবহার হবে (0 = সীমা নেই)। <b>Limit Per User</b>: একজন কতবার।</>,
              <>কার জন্য: <b>Full Store</b>, নির্দিষ্ট product, নির্দিষ্ট category, বা নির্দিষ্ট customer।</>,
              <>“Coupon is Active” টিক দিয়ে save।</>,
            ]} />
            <p><b>Home এ দেখাতে:</b> Home Page → Add section → <b>Offers (coupons)</b>। চালু coupon গুলো card হয়ে দেখায়, যেটার মেয়াদ আগে শেষ সেটা আগে। Customer code copy করে checkout এ বসাবে।</p>
            <Note>মেয়াদ শেষ, বন্ধ করা, বা limit শেষ হওয়া coupon নিজে থেকেই সরে যায়। “নির্দিষ্ট customer” এর coupon home এ দেখায় না — সেটা শুধু সেই customer এর জন্য। কোনো চালু coupon না থাকলে Offers section টাই লুকিয়ে থাকে।</Note>
            <p>দাম কমানো product আলাদা দেখাতে চাইলে Product row এর source <b>On sale</b> দিন।</p>
          </Section>

          <Section id="popup" title="Offer popup">
            <Steps items={[
              <><Go href="/dashboard/admin/settings#popup">Store Settings → Offer popup</Go>।</>,
              <>ছবি দিন (1080 × 1080 px), click করলে কোথায় যাবে সেই link বাছুন।</>,
              <>চাইলে শুরু ও শেষের তারিখ দিন, তারপর switch চালু করে Save।</>,
            ]} />
            <p>একজন customer popup একবারই দেখে। নতুন ছবি বা link দিলে সবাই আবার একবার দেখবে।</p>
          </Section>

          <Section id="delivery" title="Delivery charge ও area">
            <ul className="list-disc pl-5 space-y-1">
              <li><Go href="/dashboard/admin/settings#delivery">Store Settings → Delivery</Go>: কত টাকার order এ কত charge (যেমন ৳0–499 হলে ৳40)। ধাপগুলো যেন ফাঁক ছাড়া পরপর থাকে। এখানে rider কত % পাবে সেটাও দেন।</li>
              <li><Go href="/dashboard/admin/areas">Areas</Go>: যে এলাকায় delivery দেন। customer নতুন এলাকা চাইলে <Go href="/dashboard/admin/areas/requests">Area Requests</Go> এ আসে।</li>
              <li>প্রথম order এ customer এর delivery free, কিন্তু rider তার টাকা ঠিকই পায়।</li>
            </ul>
          </Section>

          <Section id="theme" title="Theme: site এর রং ও font">
            <p><Go href="/dashboard/admin/theme">Theme</Go> এ ৬টা রং আর font বদলানো যায়। পাশের Preview তে আগে দেখে নিন, তারপর <b>Save theme</b>। কয়েক সেকেন্ডের মধ্যে site এ বদল আসে।</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><b>Primary</b>: button, link, দাম, উপরের পাতলা strip।</li>
              <li><b>Accent</b>: sale badge, ছোট highlight।</li>
              <li><b>Page background</b> ও <b>Soft surface</b>: পাতার পেছন আর হালকা রঙের box / footer।</li>
              <li><b>Text</b> ও <b>Secondary text</b>: লেখার রং।</li>
            </ul>
            <Note>ভুল হয়ে গেলে “Design defaults” চেপে Save করুন — আসল design এর রং ফিরে আসবে। Dashboard এর নিজের রং বদলায় না।</Note>
          </Section>

          <Section id="customers" title="Customer এর message ও অভিযোগ">
            <ul className="list-disc pl-5 space-y-1">
              <li><Go href="/dashboard/admin/messages">Messages</Go>: site এর Contact form থেকে আসা message। খুললে “read” হয়, Reply চাপলে email খোলে, তারপর “replied” চিহ্ন দিন।</li>
              <li><Go href="/dashboard/admin/complaints">Complaints</Go>: order নিয়ে অভিযোগ।</li>
              <li><Go href="/dashboard/admin/chat">Live Chat</Go>: customer এর সাথে সরাসরি কথা।</li>
              <li><Go href="/dashboard/admin/reviews">Reviews</Go>: শুধু যারা product কিনে delivery পেয়েছে তারাই review দিতে পারে। ভালো review Featured করলে home এ দেখায়।</li>
            </ul>
          </Section>

          <Section id="sizes" title="ছবির size">
            <p>সব upload এর পাশেও size লেখা আছে। এই size এ দিলে ছবি কাটা পড়ে না, ঝাপসাও হয় না।</p>
            <Table head={["কোথায়", "Size"]} rows={SIZES.map((s) => [s.where, s.size])} />
          </Section>

          <Section id="links" title="কাজের link (banner, popup, View all এ দিতে)">
            <Table head={["Link", "কোথায় যায়"]} rows={LINKS.map((l) => [l.link, l.opens])} />
          </Section>
        </div>
      </div>
    </div>
  );
}
