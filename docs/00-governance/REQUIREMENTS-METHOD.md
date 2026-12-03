# Requirements method

The [product requirements](../01-product/PRODUCT-REQUIREMENTS.md) are the normative text. Keep existing IDs stable. Domains: COM (communication), EDU (preparation and templates), SYM (symbols), ACC (access), LOC (local data), INT (exchange), GEN (cross-context use), and PLT (platforms and delivery). Never reuse an ID or silently change its meaning. When splitting a requirement, record the old ID and its successors.

Write each new requirement separately and make it observable. Record a priority, feature, milestone, verification method, status, and evidence for each ID. MUST blocks the stated milestone; mark SHOULD and COULD explicitly. Track the progression from draft through approved and implemented to verified. Only observed evidence justifies marking a requirement verified.

Maintain the mapping in [requirements-metadata.json](../01-product/requirements-metadata.json). Generate the index and matrix with `python3 scripts/generate_requirement_views.py`. Feature specs refer to IDs rather than duplicating the normative requirements. Tests refer to the IDs; document the device, version, conditions, and result at acceptance.
