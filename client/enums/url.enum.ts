const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL;
const SERVER_WS = process.env.NEXT_PUBLIC_SERVER_WS;

if (!SERVER_URL)
  throw new Error("Environment variable NEXT_PUBLIC_SERVER_URL is not defined");

if (!SERVER_WS)
  throw new Error("Environment variable NEXT_PUBLIC_SERVER_WS is not defined");

export default {
  SERVER_URL,
  SERVER_WS,
};
