import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { inferAdmin1FromText } from "@/lib/admin1Coords";
import { inferCityFromText } from "@/lib/cityCoords";
import { isNearCountryCentroid, resolveCaseGeo } from "@/lib/geo";

describe("location accuracy", () => {
  it("infers major US cities from case titles", () => {
    const chicago = inferCityFromText("Chicago Tylenol murders");
    assert.equal(chicago?.label, "Chicago");
    assert.ok(chicago && Math.abs(chicago.point.lat - 41.8781) < 0.01);

    const atlanta = inferCityFromText("Atlanta murders of 1979–1981");
    assert.equal(atlanta?.label, "Atlanta");
  });

  it("infers US states and Canadian provinces", () => {
    const kansas = inferAdmin1FromText("Multi-county, Kansas, United States");
    assert.equal(kansas?.label, "Kansas");

    const ontario = inferAdmin1FromText("Ontario, Canada");
    assert.equal(ontario?.label, "Ontario");
  });

  it("does not treat the US country centroid as a city pin", () => {
    const resolved = resolveCaseGeo({
      slug: "generic-us-import",
      name: "Unspecified United States case",
      location: "US (see Wikipedia)",
      jurisdiction: "United States",
      country: "US",
      lat: 39.8283,
      lng: -98.5795,
      tags: ["wikidata-import"],
    });
    assert.ok(resolved);
    assert.equal(resolved.accuracy, "centroid");
    assert.ok(isNearCountryCentroid(resolved.point, "US"));
  });

  it("promotes city text over a stored country-centroid coordinate", () => {
    const resolved = resolveCaseGeo({
      slug: "wichita-massacre",
      name: "Wichita Massacre",
      location: "US (see Wikipedia)",
      jurisdiction: "United States",
      country: "US",
      lat: 39.8283,
      lng: -98.5795,
      tags: ["wikidata-import"],
    });
    assert.ok(resolved);
    assert.equal(resolved.accuracy, "city");
    assert.ok(Math.abs(resolved.point.lat - 37.6872) < 0.05);
  });

  it("uses state accuracy when only a state is known", () => {
    const resolved = resolveCaseGeo({
      slug: "florida-highway-series",
      name: "Florida highway series",
      location: "Florida, United States",
      jurisdiction: "Florida",
      country: "US",
      lat: 39.8283,
      lng: -98.5795,
      tags: ["wikidata-import"],
    });
    assert.ok(resolved);
    assert.equal(resolved.accuracy, "state");
    assert.ok(Math.abs(resolved.point.lat - 27.766279) < 0.2);
  });

  it("keeps Belfast, Maine in the US instead of Northern Ireland", () => {
    const resolved = resolveCaseGeo({
      slug: "1933-belfast-maine-shooting",
      name: "1933 Belfast, Maine shooting",
      location: "US (see Wikipedia)",
      jurisdiction: "United States",
      country: "US",
      lat: 39.8283,
      lng: -98.5795,
      tags: ["wikidata-import"],
    });
    assert.ok(resolved);
    assert.equal(resolved.accuracy, "city");
    assert.ok(resolved.point.lng < -60, "should be in North America");
  });

  it("keeps real Wikidata P625 coordinates as city-level", () => {
    const resolved = resolveCaseGeo({
      slug: "1-august-2007-baghdad-bombings",
      name: "1 August 2007 Baghdad bombings",
      location: "IQ (see Wikipedia)",
      jurisdiction: "IQ",
      country: "IQ",
      lat: 33.3152,
      lng: 44.3661,
      tags: ["wikidata-import"],
    });
    assert.ok(resolved);
    assert.equal(resolved.accuracy, "city");
    assert.ok(Math.abs(resolved.point.lat - 33.3152) < 0.001);
  });
});
