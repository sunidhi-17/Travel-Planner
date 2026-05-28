#!/bin/bash
# ─────────────────────────────────────────────────
# Wanderlust Travel Planner — Build & Run Script
# No Maven, no Spring Boot, no external dependencies
# Just Java 17+ (JDK)
# ─────────────────────────────────────────────────

set -e

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
SRC_DIR="$PROJECT_DIR/src/main/java"
OUT_DIR="$PROJECT_DIR/out"

echo "🧹 Cleaning previous build..."
rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

echo "🔨 Compiling Java sources..."
find "$SRC_DIR" -name "*.java" > "$OUT_DIR/sources.txt"

javac -d "$OUT_DIR" @"$OUT_DIR/sources.txt"

echo "🚀 Starting Wanderlust Travel Planner..."
echo ""
cd "$PROJECT_DIR"
java -cp "$OUT_DIR" com.travelplanner.StandaloneServer
