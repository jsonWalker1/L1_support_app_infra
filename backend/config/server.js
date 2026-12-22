// Listens on localhost only. Nginx is the public entry point.
export const serverConfig = {
  port: parseInt(process.env.PORT || '3000', 10),
  host: process.env.HOST || '127.0.0.1',
};
