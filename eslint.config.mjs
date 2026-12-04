import next from "eslint-config-next";

const config = [...next, { ignores: ["docs/screenshots/**"] }];

export default config;
