export type StocktakeFindingCode =
  | "MATCH"
  | "LOCATION_MISMATCH"
  | "DAMAGED"
  | "UNREGISTERED";

export function classifyStocktakeResult(params: {
  assetFound: boolean;
  expectedLocationId: string | null;
  observedLocationId: string | null;
  expectedCondition: string;
  observedCondition: string;
}): StocktakeFindingCode {
  if (!params.assetFound) return "UNREGISTERED";
  if (
    params.observedLocationId &&
    params.expectedLocationId &&
    params.observedLocationId !== params.expectedLocationId
  ) {
    return "LOCATION_MISMATCH";
  }
  if (params.observedCondition !== "BAIK" && params.expectedCondition === "BAIK") {
    return "DAMAGED";
  }
  return "MATCH";
}
