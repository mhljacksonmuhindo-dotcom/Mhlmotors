
const API_UPLOADS = "https://mhl-motors-api.onrender.com/uploads/";

export function getVehicleImages(vehicle) {
  const source = Array.isArray(vehicle?.images)
    ? vehicle.images
    : vehicle?.image
      ? [vehicle.image]
      : [];

  const seen = new Set();

  return source
    .filter((img) => typeof img === "string" && img.trim() !== "")
    .map((img) => {
      const value = img.trim();

     
      if (value.startsWith("data:image")) {
        return value;
      }

    
      if (/^https?:\/\//i.test(value)) {
        return value;
      }

      
      const filename = value.split("/").pop();

      return `${API_UPLOADS}${encodeURIComponent(filename)}`;
    })
    .filter((url) => {
      if (seen.has(url)) return false;
      seen.add(url);
      return true;
    });
}
