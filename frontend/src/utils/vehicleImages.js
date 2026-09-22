const localAssets = import.meta.glob("../../img/*", {
  eager: true,
  query: "?url",
  import: "default",
});

const assetEntries = Object.entries(localAssets).filter(
  ([path]) => !path.toLowerCase().includes("logo"),
);

const vehicleImageOverrides = {
  subaruxv: "XV_subaru.JPG",
  toyotaxt: "Forrestersubaru_XT.JPG",
  toyotaxte: "forrestersubaru_XTE (1).jpeg",
  toyotav8: "toyotaV8 (1).jpeg",
  subaruforester: "forrester.JPG",
  toyotalandcruiser: "LAND_gxr.jpeg",
  caterpillarexcavatrice: "Caterpillar_Excavatrice.jpg",
  mitsubishifighter: "FIGTHER.jpg",
  mercedesbenzactros: "Mercedes-Benz Actros.jpg",
  scaniarseries: "scania.jpg",
  hovozz3257: "howo.jpg",
};

const aliases = [
  ["allex", ["alex"]],
  ["alex", ["alex"]],
  ["harrier", ["harrier"]],
  ["forrester", ["forrester", "forester", "forestersubaru", "forrestersubaru"]],
  ["impreza", ["impreza"]],
  ["corolla", ["corolla"]],
  ["corona", ["corona"]],
  ["land cruiser", ["land", "landgxr", "land_gxr"]],
  ["land", ["land", "landgxr", "land_gxr"]],
  ["ist", ["ist"]],
  ["premio", ["premio", "premiosd4", "premiod4"]],
  ["probox", ["probox"]],
  ["raum", ["raum"]],
  ["swift", ["swift", "suift", "swif"]],
  ["suift", ["swift", "suift", "swif"]],
  ["tiguan", ["tiguan", "tuguan"]],
  ["v8", ["v8", "toyotav8"]],
  ["xte", ["xte", "forrestersubaru_xte"]],
  ["xt", ["xt", "forrestersubaru_xt"]],
  ["xv", ["xv", "xv_subaru"]],
  ["subaru", ["subaru", "forestersubaru", "xv_subaru", "impreza"]],
  ["mercedes benz", ["mhlback", "mercedesbenz", "actros"]],
  ["toyota", ["toyota", "toyotav8", "toyotatx", "land", "gxr"]],
];

const clean = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

function findAssets(keywords) {
  return assetEntries
    .filter(([path]) =>
      keywords.some((keyword) => clean(path).includes(clean(keyword))),
    )
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([, url]) => url);
}

export function getVehicleImages(vehicle) {
  const source = Array.isArray(vehicle?.images)
    ? vehicle.images
    : vehicle?.image
      ? [vehicle.image]
      : [];

  const validDirectImages = source.filter(
    (img) =>
      typeof img === "string" &&
      (img.startsWith("data:image") || /^https?:\/\//i.test(img)),
  );

  if (validDirectImages.length > 0) {
    return validDirectImages;
  }

  const overrideName =
    vehicleImageOverrides[clean(`${vehicle?.make} ${vehicle?.model}`)];
  if (overrideName) {
    const overrideAsset = assetEntries.find(([path]) =>
      path.endsWith(`/${overrideName}`),
    );
    if (overrideAsset) return [overrideAsset[1]];
  }

  const sourceAssets = source
    .map((image) => {
      const directMatch = assetEntries.find(([path]) =>
        clean(path).includes(clean(image)),
      );
      if (directMatch) return directMatch[1];
      return null;
    })
    .filter(Boolean);

  if (sourceAssets.length > 0) {
    return sourceAssets;
  }

  const vehicleText = clean(`${vehicle?.make} ${vehicle?.model}`);
  const matchingAlias = aliases.find(([alias]) =>
    vehicleText.includes(clean(alias)),
  );
  const matchingAssets = matchingAlias ? findAssets(matchingAlias[1]) : [];

  if (matchingAssets.length > 0) {
    return matchingAssets;
  }

  const makeAssets = findAssets([vehicle?.make]);
  if (makeAssets.length > 0) return makeAssets;

  return assetEntries.slice(0, 1).map(([, url]) => url);
}
