import type { CampusExploreItem } from "@/lib/types";

export function mapsUrl(
  item: Pick<CampusExploreItem, "lat" | "lng" | "address" | "nameZh">,
) {
  if (item.lat != null && item.lng != null) {
    return `https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`;
  }
  if (item.address) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.address)}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.nameZh)}`;
}
