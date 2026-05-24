import app from './app';

const port = Number(process.env.PORT) || 3001;
const host = process.env.HOST;

if (host) {
  app.listen(port, host, () => {
    console.log(`API listening on ${host}:${port}`);
  });
} else {
  app.listen(port, () => {
    console.log(`API listening on port ${port}`);
  });
}
