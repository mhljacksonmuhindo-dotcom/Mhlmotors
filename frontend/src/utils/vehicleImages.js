const clean = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

const fileNameOf = (p) => String(p || "").split("/").pop().toLowerCase();

export function getVehicleImages(vehicle) {
  const source = Array.isArray(vehicle?.images)
    ? vehicle.images
    : vehicle?.image
      ? [vehicle.image]
      : [];

  // 1. URLs déjà complètes ou base64
  const direct = source.filter(
    (img) =>
      typeof img === "string" &&
      (img.startsWith("data:image") || /^https?:\/\//i.test(img)),
  );
  if (direct.length > 0) return direct;

  // 2. Correspondance directe sur le nom de fichier présent dans ../../img/*
  const matchedFromDb = source
    .map((img) => {
      const target = fileNameOf(img);
      const exact = assetEntries.find(([path]) => fileNameOf(path) === target);
      if (exact) return exact[1];
      const cleanedTarget = clean(target);
      const fuzzy = assetEntries.find(([path]) =>
        clean(fileNameOf(path)).includes(cleanedTarget),
      );
      return fuzzy ? fuzzy[1] : null;
    })
    .filter(Boolean);

  if (matchedFromDb.length > 0) return matchedFromDb;

  // 3. Override par marque + modèle
  const overrideName =
    vehicleImageOverrides[clean(`${vehicle?.make} ${vehicle?.model}`)];
  if (overrideName) {
    const overrideAsset = assetEntries.find(
      ([path]) => fileNameOf(path) === overrideName.toLowerCase(),
    );
    if (overrideAsset) return [overrideAsset[1]];
  }

  // 4. Alias si rien n'a matché avant
  const vehicleText = clean(`${vehicle?.make} ${vehicle?.model}`);
  const matchingAlias = aliases.find(([alias]) =>
    vehicleText.includes(clean(alias)),
  );
  if (matchingAlias) {
    const found = findAssets(matchingAlias[1]);
    if (found.length > 0) return found;
  }

  return [];
}