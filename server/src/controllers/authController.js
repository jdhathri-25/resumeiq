const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../db');
const { registerSchema, loginSchema, googleAuthSchema } = require('../validators/schemas');
const { verifyGoogleIdToken } = require('../services/googleAuthService');

const signToken = (user) =>
  jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

const safeUser = (user) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  avatarUrl: user.avatarUrl,
  emailVerified: user.emailVerified,
  authProviders: parseProviders(user.authProviders),
  isAdmin: user.isAdmin,
  createdAt: user.createdAt,
});

const parseProviders = (providers) => {
  if (Array.isArray(providers)) return providers;
  try {
    const parsed = JSON.parse(providers);
    return Array.isArray(parsed) ? parsed : [providers];
  } catch {
    return providers ? [providers] : ['password'];
  }
};

const serializeProviders = (providers) => JSON.stringify(providers);

const register = async (req, res, next) => {
  try {
    const { name, email, password } = registerSchema.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        emailVerified: false,
        authProviders: serializeProviders(['password']),
      },
    });

    const token = signToken(user);
    res.status(201).json({ token, user: safeUser(user) });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.passwordHash) {
      return res.status(400).json({ code: 'USE_GOOGLE', error: 'This account uses Google Sign-In. Please use Google to log in.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signToken(user);
    res.json({ token, user: safeUser(user) });
  } catch (err) {
    next(err);
  }
};

const googleLogin = async (req, res, next) => {
  try {
    const { idToken } = googleAuthSchema.parse(req.body);
    const googleData = await verifyGoogleIdToken(idToken);
    const { googleId, email, name, avatarUrl } = googleData;

    let user = await prisma.user.findUnique({ where: { googleId } });
    let isNewUser = false;

    if (user) {
      // Existing Google user — update lastLoginAt
      user = await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date(), avatarUrl: avatarUrl || user.avatarUrl },
      });
    } else {
      // Check by email — link Google to existing password account
      const existingByEmail = await prisma.user.findUnique({ where: { email } });
      if (existingByEmail) {
        const currentProviders = parseProviders(existingByEmail.authProviders);
        const updatedProviders = Array.from(new Set([...currentProviders, 'google']));
        user = await prisma.user.update({
          where: { id: existingByEmail.id },
          data: {
            googleId,
            emailVerified: true,
            authProviders: serializeProviders(updatedProviders),
            avatarUrl: avatarUrl || existingByEmail.avatarUrl,
            lastLoginAt: new Date(),
          },
        });
      } else {
        // New Google user
        user = await prisma.user.create({
          data: {
            email,
            name,
            googleId,
            avatarUrl,
            emailVerified: true,
            authProviders: serializeProviders(['google']),
            lastLoginAt: new Date(),
          },
        });
        isNewUser = true;
      }
    }

    const token = signToken(user);
    res.json({ token, user: safeUser(user), isNewUser });
  } catch (err) {
    next(err);
  }
};

const me = async (req, res) => {
  res.json({ user: safeUser(req.user) });
};

const linkGoogle = async (req, res, next) => {
  try {
    const { idToken } = googleAuthSchema.parse(req.body);
    const googleData = await verifyGoogleIdToken(idToken);

    const existing = await prisma.user.findUnique({ where: { googleId: googleData.googleId } });
    if (existing && existing.id !== req.user.id) {
      return res.status(409).json({ error: 'This Google account is already linked to another user.' });
    }

    const currentProviders = parseProviders(req.user.authProviders);
    const updatedProviders = Array.from(new Set([...currentProviders, 'google']));

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        googleId: googleData.googleId,
        emailVerified: true,
        authProviders: serializeProviders(updatedProviders),
        avatarUrl: googleData.avatarUrl || req.user.avatarUrl,
      },
    });

    res.json({ user: safeUser(user) });
  } catch (err) {
    next(err);
  }
};

const unlinkGoogle = async (req, res, next) => {
  try {
    const currentProviders = parseProviders(req.user.authProviders);

    if (!currentProviders.includes('password')) {
      return res.status(400).json({ error: 'Cannot unlink Google: set a password first to keep account access.' });
    }

    const updatedProviders = currentProviders.filter((p) => p !== 'google');

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        googleId: null,
        authProviders: serializeProviders(updatedProviders),
      },
    });

    res.json({ user: safeUser(user) });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, googleLogin, me, linkGoogle, unlinkGoogle };
