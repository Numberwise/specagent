# SpecAgent Packaging Guide

## Quick Start

```bash
# Run preflight checks
pnpm run preflight

# Quick build test (unpacked)
pnpm run dist:dir

# Full build (no publishing)
pnpm run dist

# Build and publish
pnpm run dist:publish
```

## Faster Iterations

The project is configured for fast packaging iterations:

1. **Use `dist:dir` first** - Creates an unpacked app quickly to catch file pattern mistakes
2. **Run `dist` after** - Only run full packaging after `dist:dir` passes
3. **Local builds use `--publish never`** - Avoids network waits
4. **CI caching configured** - Caches `~/.cache/electron` and `~/.pnpm-store`

## Verification Tools

### Asset Verification
```bash
pnpm run verify-assets
```
Checks for:
- Application icons (PNG, ICNS, ICO)
- Build outputs (main.cjs, preload.cjs, index.html)
- Prisma files and generated client
- Native modules (node-pty, better-sqlite3)
- Configuration files

### Environment Validation
The app validates environment variables on startup using Zod:
- Required vars cause startup failure
- Optional vars show warnings
- Clear error messages guide configuration

### CSP Testing
```bash
pnpm run test:csp
```
Automated tests verify:
- No CSP violations in console
- eval() is blocked
- External resources are blocked
- Inline scripts are restricted

## Preflight Pipeline

The comprehensive preflight check includes:
1. TypeScript compilation (noEmit)
2. Bundle validation
3. Native modules ABI check
4. Prisma sanity checks
5. ESLint & Prettier
6. Asset existence verification
7. Quick packaging test (--dir)

## CI/CD Optimizations

The GitHub Actions workflow includes:
- Matrix builds for all platforms
- Aggressive caching for dependencies
- Two-stage packaging (quick then full)
- Automatic artifact uploads

## Security Features

- **CSP Monitoring**: Violations logged in development
- **Environment Validation**: Required vars checked on startup
- **Asset Verification**: Ensures all required files exist
- **Automated Testing**: CSP compliance verified in CI