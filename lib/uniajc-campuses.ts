export const CAMPUS_STORAGE_KEY = "uvi:campus";
const CAMPUS_CHANGE_EVENT = "uvi:campus-change";

export const uniajcCampuses = [
  {
    id: "norte",
    name: "Sede Norte",
    latitude: 3.4702063,
    longitude: -76.527093,
    radiusMeters: 500,
  },
  {
    id: "sur",
    name: "Sede Sur",
    latitude: 3.3319955,
    longitude: -76.5241568,
    radiusMeters: 500,
  },
] as const;

export type UniajcCampus = (typeof uniajcCampuses)[number];

function distanceInMeters(
  latitude: number,
  longitude: number,
  campus: UniajcCampus,
) {
  const earthRadiusMeters = 6_371_000;
  const latitudeDelta = ((campus.latitude - latitude) * Math.PI) / 180;
  const longitudeDelta = ((campus.longitude - longitude) * Math.PI) / 180;
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos((latitude * Math.PI) / 180) *
      Math.cos((campus.latitude * Math.PI) / 180) *
      Math.sin(longitudeDelta / 2) ** 2;

  return earthRadiusMeters * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function findNearbyCampus(latitude: number, longitude: number) {
  const nearest = uniajcCampuses
    .map((campus) => ({
      campus,
      distance: distanceInMeters(latitude, longitude, campus),
    }))
    .sort((first, second) => first.distance - second.distance)[0];

  return nearest && nearest.distance <= nearest.campus.radiusMeters
    ? nearest.campus
    : null;
}

export function getCampusById(id: string) {
  return uniajcCampuses.find((campus) => campus.id === id) ?? null;
}

export function getSavedCampusId() {
  return window.sessionStorage.getItem(CAMPUS_STORAGE_KEY) ?? "";
}

export function subscribeToSavedCampus(onChange: () => void) {
  window.addEventListener(CAMPUS_CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CAMPUS_CHANGE_EVENT, onChange);
}

export function saveCampusId(id: string | null) {
  if (id) {
    window.sessionStorage.setItem(CAMPUS_STORAGE_KEY, id);
  } else {
    window.sessionStorage.removeItem(CAMPUS_STORAGE_KEY);
  }
  window.dispatchEvent(new Event(CAMPUS_CHANGE_EVENT));
}
