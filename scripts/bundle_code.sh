#!/usr/bin/env bash

OUTPUT="$(pwd)/tonewood_code.txt"
> "$OUTPUT"

find . -type f \
  ! -name "tonewood_code.txt" \
  ! -name "package-lock.json" \
  ! -path "./dist/*" \
  ! -path "./scripts/bundle_code.sh" \
  ! -path "*/.*" \
  ! -path "*/node_modules/*" \
  ! -iname "*.png" \
  ! -iname "*.jpg" \
  ! -iname "*.jpeg" \
  ! -iname "*.gif" \
  ! -iname "*.webp" \
  ! -iname "*.svg" \
  ! -iname "*.ico" \
  ! -iname "*.bmp" \
  ! -iname "*.tiff" | sort | while IFS= read -r file; do
    echo "========================================" >> "$OUTPUT"
    echo "FILE: $file" >> "$OUTPUT"
    echo "========================================" >> "$OUTPUT"
    cat "$file" >> "$OUTPUT"
    echo -e "\n" >> "$OUTPUT"
done

echo "Done! Packaged into $OUTPUT"
