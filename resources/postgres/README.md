# PostgreSQL Binaries for SpecAgent

This directory should contain the embedded PostgreSQL binaries for each platform.

## Structure

```
postgres/
├── bin/
│   ├── initdb
│   ├── postgres
│   ├── pg_ctl
│   ├── pg_isready
│   └── psql
├── lib/
│   └── *.dylib (macOS) / *.so (Linux) / *.dll (Windows)
└── share/
    └── postgresql/
```

## Setup Instructions

### macOS (ARM64)

1. Download PostgreSQL 16.x for macOS ARM64
2. Extract the following binaries to `bin/`:
   - initdb
   - postgres
   - pg_ctl
   - pg_isready
   - psql
3. Copy all required libraries to `lib/`
4. Copy the share directory

### Development Mode

During development, the app will use your system PostgreSQL installation if available.

## pgvector Extension

The pgvector extension must be included:
1. Download pgvector source
2. Compile for the target platform
3. Place vector.so/vector.dylib/vector.dll in the lib directory