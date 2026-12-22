/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // 90 for the hero's photo (Home/Hero): his photos come from Instagram,
    // already compressed, so the default 75 compresses them a second time
    qualities: [75, 90],
  },
  // the shop moved to the words people search (the user's review of 12-22, point 4)
  async redirects() {
    return [
      { source: "/shop", destination: "/custom-furniture-los-angeles", permanent: true },
      { source: "/shop/:slug", destination: "/custom-furniture-los-angeles/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
