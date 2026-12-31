import app from '../../server/index.js';

// This direct Vercel function supports the nested /api/application/draft path.
export default function handler(req, res) {
  return app(req, res);
}
