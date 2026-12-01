/**
 * Renders structured data. JSON.stringify does not escape `<`, so content containing `</script>`
 * would break out of the tag (XSS). Replacing `<` with its unicode escape keeps the JSON valid.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
