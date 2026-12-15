const { OAuth2Client } = require('google-auth-library');

let client = null;

const getClient = () => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw Object.assign(
      new Error('GOOGLE_CLIENT_ID not configured on server. Set it in server/.env and restart.'),
      { status: 500 }
    );
  }
  // Re-create if the client ID changed (e.g. env var updated at runtime)
  if (!client) {
    client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  }
  return client;
};

const verifyGoogleIdToken = async (idToken) => {
  const oauthClient = getClient();

  const ticket = await oauthClient.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();

  if (!payload) {
    throw Object.assign(new Error('Invalid Google token payload'), { status: 401 });
  }

  if (!payload.email_verified) {
    throw Object.assign(new Error('Google account email is not verified'), { status: 401 });
  }

  // Verify issuer
  const validIssuers = ['accounts.google.com', 'https://accounts.google.com'];
  if (!validIssuers.includes(payload.iss)) {
    throw Object.assign(new Error('Invalid token issuer'), { status: 401 });
  }

  // Verify audience
  if (payload.aud !== process.env.GOOGLE_CLIENT_ID) {
    throw Object.assign(new Error('Invalid token audience'), { status: 401 });
  }

  // Verify expiry
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp < now) {
    throw Object.assign(new Error('Token has expired'), { status: 401 });
  }

  return {
    googleId: payload.sub,
    email: payload.email,
    name: payload.name || payload.email,
    avatarUrl: payload.picture || null,
  };
};

module.exports = { verifyGoogleIdToken };
