const SERVER_PORT = process.env.SERVER_PORT;
const SERVER_HOST = process.env.SERVER_HOST;
const SERVER_WS = process.env.SERVER_WS;
const CLIENT_URL = process.env.CLIENT_URL;

if (!SERVER_WS)
  throw new Error('Environment variable SERVER_WS is not defined');

if (!SERVER_HOST)
  throw new Error('Environment variable SERVER_HOST is not defined');

if (!SERVER_PORT)
  throw new Error('Environment variable SERVER_PORT is not defined');

if (!CLIENT_URL)
  throw new Error('Environment variable CLIENT_URL is not defined');

const SERVER_URL = `http://${SERVER_HOST}:${SERVER_PORT}`;

export default {
  SERVER_URL,
  SERVER_WS,
  CLIENT_URL,
};
