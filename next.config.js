const preview =
  !process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
module.exports = {
  devIndicators: false,
  experimental: { cpus: 2 },
  webpack(config, { webpack }) {
    if (preview)
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(
          /^@\/lib\/supabase$/,
          require.resolve("./lib/unconfigured.ts"),
        ),
      );
    return config;
  },
};
