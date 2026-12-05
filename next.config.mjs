/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // 90 for the hero's photo (Home/Hero): his photos come from Instagram,
    // already compressed, so the default 75 compresses them a second time
    qualities: [75, 90],
  },
};

export default nextConfig;
