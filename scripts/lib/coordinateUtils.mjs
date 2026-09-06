/** Shared coordinate helpers for import/fix scripts (mirrors src/lib/geo.ts). */

export const COUNTRY_CENTROIDS = {
  AR: { lat: -38.4161, lng: -63.6167 },
  AT: { lat: 47.5162, lng: 14.5501 },
  AU: { lat: -25.2744, lng: 133.7751 },
  BE: { lat: 50.5039, lng: 4.4699 },
  BR: { lat: -14.235, lng: -51.9253 },
  CA: { lat: 56.1304, lng: -106.3468 },
  CH: { lat: 46.8182, lng: 8.2275 },
  CL: { lat: -35.6751, lng: -71.543 },
  CN: { lat: 35.8617, lng: 104.1954 },
  CO: { lat: 4.5709, lng: -74.2973 },
  CZ: { lat: 49.8175, lng: 15.473 },
  DE: { lat: 51.1657, lng: 10.4515 },
  DK: { lat: 56.2639, lng: 9.5018 },
  EG: { lat: 26.8206, lng: 30.8025 },
  ES: { lat: 40.4637, lng: -3.7492 },
  FI: { lat: 61.9241, lng: 25.7482 },
  FR: { lat: 46.2276, lng: 2.2137 },
  GB: { lat: 54.5, lng: -2.5 },
  GR: { lat: 39.0742, lng: 21.8243 },
  HU: { lat: 47.1625, lng: 19.5033 },
  ID: { lat: -0.7893, lng: 113.9213 },
  IE: { lat: 53.4129, lng: -8.2439 },
  IL: { lat: 31.0461, lng: 34.8516 },
  IN: { lat: 20.5937, lng: 78.9629 },
  IR: { lat: 32.4279, lng: 53.688 },
  IT: { lat: 41.8719, lng: 12.5674 },
  JP: { lat: 36.2048, lng: 138.2529 },
  KE: { lat: -0.0236, lng: 37.9062 },
  KR: { lat: 35.9078, lng: 127.7669 },
  MX: { lat: 23.6345, lng: -102.5528 },
  MY: { lat: 4.2105, lng: 101.9758 },
  NG: { lat: 9.082, lng: 8.6753 },
  NL: { lat: 52.1326, lng: 5.2913 },
  NO: { lat: 60.472, lng: 8.4689 },
  NZ: { lat: -40.9006, lng: 174.886 },
  PE: { lat: -9.19, lng: -75.0152 },
  PH: { lat: 12.8797, lng: 121.774 },
  PK: { lat: 30.3753, lng: 69.3451 },
  PL: { lat: 51.9194, lng: 19.1451 },
  PT: { lat: 39.3999, lng: -8.2245 },
  RO: { lat: 45.9432, lng: 24.9668 },
  RU: { lat: 61.524, lng: 105.3188 },
  SE: { lat: 60.1282, lng: 18.6435 },
  SG: { lat: 1.3521, lng: 103.8198 },
  TH: { lat: 15.87, lng: 100.9925 },
  TR: { lat: 38.9637, lng: 35.2433 },
  TW: { lat: 23.6978, lng: 120.9605 },
  UA: { lat: 48.3794, lng: 31.1656 },
  US: { lat: 39.8283, lng: -98.5795 },
  VN: { lat: 14.0583, lng: 108.2772 },
  ZA: { lat: -30.5595, lng: 22.9375 },
  IQ: { lat: 33.2232, lng: 43.6793 },
  BD: { lat: 23.685, lng: 90.3563 },
  LV: { lat: 56.8796, lng: 24.6032 },
  ET: { lat: 9.145, lng: 40.4897 },
  SA: { lat: 23.8859, lng: 45.0792 },
  RS: { lat: 44.0165, lng: 21.0059 },
  BG: { lat: 42.7339, lng: 25.4858 },
  SK: { lat: 48.669, lng: 19.699 },
  MK: { lat: 41.5124, lng: 21.7453 },
  UZ: { lat: 41.3775, lng: 64.5853 },
  OTHER: { lat: 20, lng: 0 },
};

export const CITY_FROM_TEXT = [
  [/\b(new york city|new york|nyc|manhattan|brooklyn|bronx|queens)\b/, { lat: 40.7128, lng: -74.006 }, "New York City"],
  [/\blos angeles\b|\b(l\.a\.|la county)\b/, { lat: 34.0522, lng: -118.2437 }, "Los Angeles"],
  [/\bsan francisco\b/, { lat: 37.7749, lng: -122.4194 }, "San Francisco"],
  [/\bsan diego\b/, { lat: 32.7157, lng: -117.1611 }, "San Diego"],
  [/\bsan jose\b/, { lat: 37.3382, lng: -121.8863 }, "San Jose"],
  [/\bsan antonio\b/, { lat: 29.4241, lng: -98.4936 }, "San Antonio"],
  [/\bsalt lake city\b/, { lat: 40.7608, lng: -111.891 }, "Salt Lake City"],
  [/\boklahoma city\b/, { lat: 35.4676, lng: -97.5164 }, "Oklahoma City"],
  [/\bkansas city\b/, { lat: 39.0997, lng: -94.5786 }, "Kansas City"],
  [/\blittle rock\b/, { lat: 34.7465, lng: -92.2896 }, "Little Rock"],
  [/\bdes moines\b/, { lat: 41.5868, lng: -93.625 }, "Des Moines"],
  [/\bel paso\b/, { lat: 31.7619, lng: -106.485 }, "El Paso"],
  [/\bfort worth\b/, { lat: 32.7555, lng: -97.3308 }, "Fort Worth"],
  [/\bcorpus christi\b/, { lat: 27.8006, lng: -97.3964 }, "Corpus Christi"],
  [/\bbaton rouge\b/, { lat: 30.4515, lng: -91.1871 }, "Baton Rouge"],
  [/\bnew orleans\b/, { lat: 29.9511, lng: -90.0715 }, "New Orleans"],
  [/\blas vegas\b/, { lat: 36.1699, lng: -115.1398 }, "Las Vegas"],
  [/\bvirginia beach\b/, { lat: 36.8529, lng: -75.978 }, "Virginia Beach"],
  [/\bcolorado springs\b/, { lat: 38.8339, lng: -104.8214 }, "Colorado Springs"],
  [/\bwinston[- ]salem\b/, { lat: 36.0999, lng: -80.2442 }, "Winston-Salem"],
  [/\bnorth hollywood\b|\bhollywood hollywood\b/, { lat: 34.0928, lng: -118.3287 }, "Hollywood, Los Angeles"],
  [/\b(columbine|littleton)\b/, { lat: 39.6133, lng: -105.0166 }, "Littleton, Colorado"],
  [/\bparkland\b/, { lat: 26.3101, lng: -80.2373 }, "Parkland, Florida"],
  [/\bsandy hook\b|\bnewtown\b/, { lat: 41.414, lng: -73.3115 }, "Newtown, Connecticut"],
  [/\bwaco\b/, { lat: 31.5493, lng: -97.1467 }, "Waco, Texas"],
  [/\bjonestown\b/, { lat: 7.6897, lng: -60.014 }, "Jonestown, Guyana"],
  [/\bwhitechapel\b/, { lat: 51.5154, lng: -0.0606 }, "Whitechapel, London"],
  [/\bniagara falls\b/, { lat: 43.0962, lng: -79.0377 }, "Niagara Falls"],
  [/\bsadr city\b/, { lat: 33.3803, lng: 44.395 }, "Sadr City, Baghdad"],
  [/\bchicago\b/, { lat: 41.8781, lng: -87.6298 }, "Chicago"],
  [/\bhouston\b/, { lat: 29.7604, lng: -95.3698 }, "Houston"],
  [/\bphoenix\b/, { lat: 33.4484, lng: -112.074 }, "Phoenix"],
  [/\bphiladelphia\b|\bphilly\b/, { lat: 39.9526, lng: -75.1652 }, "Philadelphia"],
  [/\bsan antonio\b/, { lat: 29.4241, lng: -98.4936 }, "San Antonio"],
  [/\bdallas\b/, { lat: 32.7767, lng: -96.797 }, "Dallas"],
  [/\baustin\b/, { lat: 30.2672, lng: -97.7431 }, "Austin"],
  [/\bjacksonville\b/, { lat: 30.3322, lng: -81.6557 }, "Jacksonville"],
  [/\bcolumbus\b/, { lat: 39.9612, lng: -82.9988 }, "Columbus"],
  [/\bcharlotte\b/, { lat: 35.2271, lng: -80.8431 }, "Charlotte"],
  [/\bindianapolis\b/, { lat: 39.7684, lng: -86.1581 }, "Indianapolis"],
  [/\bseattle\b/, { lat: 47.6062, lng: -122.3321 }, "Seattle"],
  [/\bdenver\b/, { lat: 39.7392, lng: -104.9903 }, "Denver"],
  [/\bboston\b/, { lat: 42.3601, lng: -71.0589 }, "Boston"],
  [/\bnashville\b/, { lat: 36.1627, lng: -86.7816 }, "Nashville"],
  [/\bdetroit\b/, { lat: 42.3314, lng: -83.0458 }, "Detroit"],
  [/\bportland\b/, { lat: 45.5152, lng: -122.6784 }, "Portland"],
  [/\blas vegas\b/, { lat: 36.1699, lng: -115.1398 }, "Las Vegas"],
  [/\bmemphis\b/, { lat: 35.1495, lng: -90.049 }, "Memphis"],
  [/\blouisville\b/, { lat: 38.2527, lng: -85.7585 }, "Louisville"],
  [/\bbaltimore\b/, { lat: 39.2904, lng: -76.6122 }, "Baltimore"],
  [/\bmilwaukee\b/, { lat: 43.0389, lng: -87.9065 }, "Milwaukee"],
  [/\balbuquerque\b/, { lat: 35.0844, lng: -106.6504 }, "Albuquerque"],
  [/\btucson\b/, { lat: 32.2226, lng: -110.9747 }, "Tucson"],
  [/\bfresno\b/, { lat: 36.7378, lng: -119.7871 }, "Fresno"],
  [/\bsacramento\b/, { lat: 38.5816, lng: -121.4944 }, "Sacramento"],
  [/\bmesa\b/, { lat: 33.4152, lng: -111.8315 }, "Mesa"],
  [/\batlanta\b/, { lat: 33.749, lng: -84.388 }, "Atlanta"],
  [/\bmiami\b/, { lat: 25.7617, lng: -80.1918 }, "Miami"],
  [/\braleigh\b/, { lat: 35.7796, lng: -78.6382 }, "Raleigh"],
  [/\bomaha\b/, { lat: 41.2565, lng: -95.9345 }, "Omaha"],
  [/\bminneapolis\b/, { lat: 44.9778, lng: -93.265 }, "Minneapolis"],
  [/\btulsa\b/, { lat: 36.154, lng: -95.9928 }, "Tulsa"],
  [/\btampa\b/, { lat: 27.9506, lng: -82.4572 }, "Tampa"],
  [/\barlington\b/, { lat: 32.7357, lng: -97.1081 }, "Arlington"],
  [/\bwichita\b/, { lat: 37.6872, lng: -97.3301 }, "Wichita"],
  [/\baurora\b/, { lat: 39.7294, lng: -104.8319 }, "Aurora"],
  [/\banaheim\b/, { lat: 33.8366, lng: -117.9143 }, "Anaheim"],
  [/\bhenderson\b/, { lat: 36.0395, lng: -114.9817 }, "Henderson"],
  [/\bstockton\b/, { lat: 37.9577, lng: -121.2908 }, "Stockton"],
  [/\blexington\b/, { lat: 38.0406, lng: -84.5037 }, "Lexington"],
  [/\bcorpus christi\b/, { lat: 27.8006, lng: -97.3964 }, "Corpus Christi"],
  [/\briverside\b/, { lat: 33.9806, lng: -117.3755 }, "Riverside"],
  [/\bsanta ana\b/, { lat: 33.7455, lng: -117.8677 }, "Santa Ana"],
  [/\borlando\b/, { lat: 28.5383, lng: -81.3792 }, "Orlando"],
  [/\birvine\b/, { lat: 33.6846, lng: -117.8265 }, "Irvine"],
  [/\bcincinnati\b/, { lat: 39.1031, lng: -84.512 }, "Cincinnati"],
  [/\bnewark\b/, { lat: 40.7357, lng: -74.1724 }, "Newark"],
  [/\bst\.?\s*paul\b/, { lat: 44.9537, lng: -93.09 }, "Saint Paul"],
  [/\bpittsburgh\b/, { lat: 40.4406, lng: -79.9959 }, "Pittsburgh"],
  [/\bgreenboro\b/, { lat: 36.0726, lng: -79.792 }, "Greensboro"],
  [/\bst\.?\s*louis\b/, { lat: 38.627, lng: -90.1994 }, "Saint Louis"],
  [/\blincoln\b/, { lat: 40.8258, lng: -96.6852 }, "Lincoln"],
  [/\bplano\b/, { lat: 33.0198, lng: -96.6989 }, "Plano"],
  [/\banchorage\b/, { lat: 61.2181, lng: -149.9003 }, "Anchorage"],
  [/\borlando\b/, { lat: 28.5383, lng: -81.3792 }, "Orlando"],
  [/\bdurham\b/, { lat: 35.994, lng: -78.8986 }, "Durham"],
  [/\bjersey city\b/, { lat: 40.7178, lng: -74.0431 }, "Jersey City"],
  [/\bst\.?\s*petersburg\b/, { lat: 27.7676, lng: -82.6403 }, "St. Petersburg"],
  [/\blaredo\b/, { lat: 27.5306, lng: -99.4803 }, "Laredo"],
  [/\bbuffalo\b/, { lat: 42.8864, lng: -78.8784 }, "Buffalo"],
  [/\bchandler\b/, { lat: 33.3062, lng: -111.8413 }, "Chandler"],
  [/\bmadison\b/, { lat: 43.0731, lng: -89.4012 }, "Madison"],
  [/\blubbock\b/, { lat: 33.5779, lng: -101.8552 }, "Lubbock"],
  [/\bscottsdale\b/, { lat: 33.4942, lng: -111.9261 }, "Scottsdale"],
  [/\breno\b/, { lat: 39.5296, lng: -119.8138 }, "Reno"],
  [/\bglendale\b/, { lat: 33.5387, lng: -112.186 }, "Glendale"],
  [/\bgilbert\b/, { lat: 33.3528, lng: -111.789 }, "Gilbert"],
  [/\bwinston\b/, { lat: 36.0999, lng: -80.2442 }, "Winston-Salem"],
  [/\bnorth las vegas\b/, { lat: 36.1989, lng: -115.1175 }, "North Las Vegas"],
  [/\bnorfolk\b/, { lat: 36.8508, lng: -76.2859 }, "Norfolk"],
  [/\bchesapeake\b/, { lat: 36.7682, lng: -76.2875 }, "Chesapeake"],
  [/\bgarland\b/, { lat: 32.9126, lng: -96.6389 }, "Garland"],
  [/\birving\b/, { lat: 32.814, lng: -96.9489 }, "Irving"],
  [/\bhialeah\b/, { lat: 25.8576, lng: -80.2781 }, "Hialeah"],
  [/\bfremont\b/, { lat: 37.5485, lng: -121.9886 }, "Fremont"],
  [/\bboise\b/, { lat: 43.615, lng: -116.2023 }, "Boise"],
  [/\brichmond\b/, { lat: 37.5407, lng: -77.436 }, "Richmond"],
  [/\bbaton rouge\b/, { lat: 30.4515, lng: -91.1871 }, "Baton Rouge"],
  [/\bspokane\b/, { lat: 47.6588, lng: -117.426 }, "Spokane"],
  [/\bdes moines\b/, { lat: 41.5868, lng: -93.625 }, "Des Moines"],
  [/\btacoma\b/, { lat: 47.2529, lng: -122.4443 }, "Tacoma"],
  [/\bsan bernardino\b/, { lat: 34.1083, lng: -117.2898 }, "San Bernardino"],
  [/\bmodesto\b/, { lat: 37.6391, lng: -120.9969 }, "Modesto"],
  [/\bfontana\b/, { lat: 34.0922, lng: -117.435 }, "Fontana"],
  [/\bsanta clarita\b/, { lat: 34.3917, lng: -118.5426 }, "Santa Clarita"],
  [/\bbirmingham\b/, { lat: 33.5207, lng: -86.8025 }, "Birmingham"],
  [/\boxnard\b/, { lat: 34.1975, lng: -119.1771 }, "Oxnard"],
  [/\bfayetteville\b/, { lat: 35.0527, lng: -78.8784 }, "Fayetteville"],
  [/\bmoreno valley\b/, { lat: 33.9425, lng: -117.2297 }, "Moreno Valley"],
  [/\brochester\b/, { lat: 43.1566, lng: -77.6088 }, "Rochester"],
  [/\bgolden\b/, { lat: 39.7555, lng: -105.2211 }, "Golden"],
  [/\bavon\b/, { lat: 39.633, lng: -106.522 }, "Avon"],
  [/\baspen\b/, { lat: 39.1911, lng: -106.8175 }, "Aspen"],
  [/\bbeverly hills\b/, { lat: 34.0736, lng: -118.4004 }, "Beverly Hills"],
  [/\bpalo alto\b/, { lat: 37.4419, lng: -122.143 }, "Palo Alto"],
  [/\bcleveland\b/, { lat: 41.4993, lng: -81.6944 }, "Cleveland"],
  [/\btoledo\b/, { lat: 41.6528, lng: -83.5379 }, "Toledo"],
  [/\bakron\b/, { lat: 41.0814, lng: -81.519 }, "Akron"],
  [/\bdayton\b/, { lat: 39.7589, lng: -84.1916 }, "Dayton"],
  [/\bjacksonville\b/, { lat: 30.3322, lng: -81.6557 }, "Jacksonville"],
  [/\btallahassee\b/, { lat: 30.4383, lng: -84.2807 }, "Tallahassee"],
  [/\bgainesville\b/, { lat: 29.6516, lng: -82.3248 }, "Gainesville"],
  [/\bfort lauderdale\b/, { lat: 26.1224, lng: -80.1373 }, "Fort Lauderdale"],
  [/\bwest palm beach\b/, { lat: 26.7153, lng: -80.0534 }, "West Palm Beach"],
  [/\bsavannah\b/, { lat: 32.0809, lng: -81.0912 }, "Savannah"],
  [/\baugusta\b/, { lat: 33.4735, lng: -82.0105 }, "Augusta"],
  [/\bcharleston\b/, { lat: 32.7765, lng: -79.9311 }, "Charleston"],
  [/\bcolumbia\b/, { lat: 34.0007, lng: -81.0348 }, "Columbia"],
  [/\bknoxville\b/, { lat: 35.9606, lng: -83.9207 }, "Knoxville"],
  [/\bchattanooga\b/, { lat: 35.0456, lng: -85.3097 }, "Chattanooga"],
  [/\bmobile\b/, { lat: 30.6954, lng: -88.0399 }, "Mobile"],
  [/\bshreveport\b/, { lat: 32.5252, lng: -93.7502 }, "Shreveport"],
  [/\bjackson\b/, { lat: 32.2988, lng: -90.1848 }, "Jackson"],
  [/\bmontgomery\b/, { lat: 32.3792, lng: -86.3077 }, "Montgomery"],
  [/\bhuntsville\b/, { lat: 34.7304, lng: -86.5861 }, "Huntsville"],
  [/\bspringfield\b/, { lat: 39.7817, lng: -89.6501 }, "Springfield"],
  [/\bpeoria\b/, { lat: 40.6936, lng: -89.589 }, "Peoria"],
  [/\brockford\b/, { lat: 42.2711, lng: -89.094 }, "Rockford"],
  [/\beugene\b/, { lat: 44.0521, lng: -123.0868 }, "Eugene"],
  [/\bsalem\b/, { lat: 44.9429, lng: -123.0351 }, "Salem"],
  [/\btacoma\b/, { lat: 47.2529, lng: -122.4443 }, "Tacoma"],
  [/\bolympia\b/, { lat: 47.0379, lng: -122.9007 }, "Olympia"],
  [/\bankorage\b/, { lat: 61.2181, lng: -149.9003 }, "Anchorage"],
  [/\bhilo\b/, { lat: 19.7074, lng: -155.09 }, "Hilo"],
  [/\bhonolulu\b/, { lat: 21.3069, lng: -157.8583 }, "Honolulu"],
  [/\balbuquerque\b/, { lat: 35.0844, lng: -106.6504 }, "Albuquerque"],
  [/\bsanta fe\b/, { lat: 35.687, lng: -105.9378 }, "Santa Fe"],
  [/\bbillings\b/, { lat: 45.7833, lng: -108.5007 }, "Billings"],
  [/\bbioux falls\b/, { lat: 43.5446, lng: -96.7311 }, "Sioux Falls"],
  [/\bfargo\b/, { lat: 46.8772, lng: -96.7898 }, "Fargo"],
  [/\bcheyenne\b/, { lat: 41.14, lng: -104.8202 }, "Cheyenne"],
  [/\bprovidence\b/, { lat: 41.824, lng: -71.4128 }, "Providence"],
  [/\bburlington\b/, { lat: 44.4759, lng: -73.2121 }, "Burlington"],
  [/\bmanchester\b/, { lat: 42.9956, lng: -71.4548 }, "Manchester, New Hampshire"],
  [/\bbridgeport\b/, { lat: 41.1865, lng: -73.1952 }, "Bridgeport"],
  [/\bhartford\b/, { lat: 41.7658, lng: -72.6734 }, "Hartford"],
  [/\bnew haven\b/, { lat: 41.3083, lng: -72.9279 }, "New Haven"],
  [/\balbany\b/, { lat: 42.6526, lng: -73.7562 }, "Albany"],
  [/\bsyracuse\b/, { lat: 43.0481, lng: -76.1474 }, "Syracuse"],
  [/\byonkers\b/, { lat: 40.9312, lng: -73.8987 }, "Yonkers"],
  [/\bgreen bay\b/, { lat: 44.5133, lng: -88.0133 }, "Green Bay"],
  [/\bmadison\b/, { lat: 43.0731, lng: -89.4012 }, "Madison"],
  [/\bann arbor\b/, { lat: 42.2808, lng: -83.743 }, "Ann Arbor"],
  [/\bgrand rapids\b/, { lat: 42.9634, lng: -85.6681 }, "Grand Rapids"],
  [/\blansing\b/, { lat: 42.7325, lng: -84.5555 }, "Lansing"],
  [/\bflint\b/, { lat: 43.0125, lng: -83.6875 }, "Flint"],
  [/\bduluth\b/, { lat: 46.7867, lng: -92.1005 }, "Duluth"],
  [/\bcedar rapids\b/, { lat: 41.9778, lng: -91.6656 }, "Cedar Rapids"],
  [/\bwitchita\b/, { lat: 37.6872, lng: -97.3301 }, "Wichita"],
  [/\btopeka\b/, { lat: 39.0473, lng: -95.6752 }, "Topeka"],
  [/\boverland park\b/, { lat: 38.9822, lng: -94.6708 }, "Overland Park"],
  [/\bindependence\b/, { lat: 39.0911, lng: -94.4155 }, "Independence"],
  [/\bnorthampton\b/, { lat: 42.325, lng: -72.641 }, "Northampton"],
  [/\bamherst\b/, { lat: 42.3732, lng: -72.5199 }, "Amherst"],
  [/\btoronto\b/, { lat: 43.6532, lng: -79.3832 }, "Toronto"],
  [/\bvancouver\b/, { lat: 49.2827, lng: -123.1207 }, "Vancouver"],
  [/\bmontreal\b|\bmontréal\b/, { lat: 45.5017, lng: -73.5673 }, "Montreal"],
  [/\bcalgary\b/, { lat: 51.0447, lng: -114.0719 }, "Calgary"],
  [/\bedmonton\b/, { lat: 53.5461, lng: -113.4938 }, "Edmonton"],
  [/\botawa\b/, { lat: 45.4215, lng: -75.6972 }, "Ottawa"],
  [/\bwinnipeg\b/, { lat: 49.8951, lng: -97.1384 }, "Winnipeg"],
  [/\bquebec city\b|\bquébec city\b/, { lat: 46.8139, lng: -71.208 }, "Quebec City"],
  [/\bhamilton\b/, { lat: 43.2557, lng: -79.8711 }, "Hamilton"],
  [/\blondon\b/, { lat: 51.5074, lng: -0.1278 }, "London"],
  [/\bmanchester\b/, { lat: 53.4808, lng: -2.2426 }, "Manchester"],
  [/\bbirmingham\b/, { lat: 52.4862, lng: -1.8904 }, "Birmingham"],
  [/\bglasgow\b/, { lat: 55.8642, lng: -4.2518 }, "Glasgow"],
  [/\bedinburgh\b/, { lat: 55.9533, lng: -3.1883 }, "Edinburgh"],
  [/\bliverpool\b/, { lat: 53.4084, lng: -2.9916 }, "Liverpool"],
  [/\bleeds\b/, { lat: 53.8008, lng: -1.5491 }, "Leeds"],
  [/\bsheffield\b/, { lat: 53.3811, lng: -1.4701 }, "Sheffield"],
  [/\bbristol\b/, { lat: 51.4545, lng: -2.5879 }, "Bristol"],
  [/\bcardiff\b/, { lat: 51.4816, lng: -3.1791 }, "Cardiff"],
  [/\bbelfast\b/, { lat: 54.5973, lng: -5.9301 }, "Belfast"],
  [/\bdublin\b/, { lat: 53.3498, lng: -6.2603 }, "Dublin"],
  [/\bcork\b/, { lat: 51.8985, lng: -8.4756 }, "Cork"],
  [/\bnottingham\b/, { lat: 52.9548, lng: -1.1581 }, "Nottingham"],
  [/\bleicester\b/, { lat: 52.6369, lng: -1.1398 }, "Leicester"],
  [/\bnewcastle\b/, { lat: 54.9783, lng: -1.6178 }, "Newcastle"],
  [/\bsouthampton\b/, { lat: 50.9097, lng: -1.4044 }, "Southampton"],
  [/\bbrighton\b/, { lat: 50.8225, lng: -0.1372 }, "Brighton"],
  [/\boxford\b/, { lat: 51.752, lng: -1.2577 }, "Oxford"],
  [/\bcambridge\b/, { lat: 52.2053, lng: 0.1218 }, "Cambridge"],
  [/\bparis\b/, { lat: 48.8566, lng: 2.3522 }, "Paris"],
  [/\blyon\b/, { lat: 45.764, lng: 4.8357 }, "Lyon"],
  [/\bmarseille\b/, { lat: 43.2965, lng: 5.3698 }, "Marseille"],
  [/\bnice\b/, { lat: 43.7102, lng: 7.262 }, "Nice"],
  [/\btoulouse\b/, { lat: 43.6047, lng: 1.4442 }, "Toulouse"],
  [/\bberlin\b/, { lat: 52.52, lng: 13.405 }, "Berlin"],
  [/\bmunich\b|\bmünchen\b/, { lat: 48.1351, lng: 11.582 }, "Munich"],
  [/\bhamburg\b/, { lat: 53.5511, lng: 9.9937 }, "Hamburg"],
  [/\bcologne\b|\bköln\b|\bkoln\b/, { lat: 50.9375, lng: 6.9603 }, "Cologne"],
  [/\bfrankfurt\b/, { lat: 50.1109, lng: 8.6821 }, "Frankfurt"],
  [/\bstuttgart\b/, { lat: 48.7758, lng: 9.1829 }, "Stuttgart"],
  [/\bdüsseldorf\b|\bdusseldorf\b/, { lat: 51.2277, lng: 6.7735 }, "Düsseldorf"],
  [/\brome\b|\broma\b/, { lat: 41.9028, lng: 12.4964 }, "Rome"],
  [/\bmilan\b|\bmilano\b/, { lat: 45.4642, lng: 9.19 }, "Milan"],
  [/\bnaples\b|\bnapoli\b/, { lat: 40.8518, lng: 14.2681 }, "Naples"],
  [/\bturin\b|\btorino\b/, { lat: 45.0703, lng: 7.6869 }, "Turin"],
  [/\bflorence\b|\bfirenze\b/, { lat: 43.7696, lng: 11.2558 }, "Florence"],
  [/\bmadrid\b/, { lat: 40.4168, lng: -3.7038 }, "Madrid"],
  [/\bbarcelona\b/, { lat: 41.3851, lng: 2.1734 }, "Barcelona"],
  [/\bvalencia\b/, { lat: 39.4699, lng: -0.3763 }, "Valencia"],
  [/\bseville\b|\bsevilla\b/, { lat: 37.3891, lng: -5.9845 }, "Seville"],
  [/\bbilbao\b/, { lat: 43.263, lng: -2.935 }, "Bilbao"],
  [/\bamsterdam\b/, { lat: 52.3676, lng: 4.9041 }, "Amsterdam"],
  [/\brotterdam\b/, { lat: 51.9244, lng: 4.4777 }, "Rotterdam"],
  [/\bthe hague\b|\bden haag\b/, { lat: 52.0705, lng: 4.3007 }, "The Hague"],
  [/\bbrussels\b|\bbruxelles\b/, { lat: 50.8503, lng: 4.3517 }, "Brussels"],
  [/\bantwerp\b/, { lat: 51.2194, lng: 4.4025 }, "Antwerp"],
  [/\bstockholm\b/, { lat: 59.3293, lng: 18.0686 }, "Stockholm"],
  [/\bgothenburg\b|\bgöteborg\b/, { lat: 57.7089, lng: 11.9746 }, "Gothenburg"],
  [/\boslo\b/, { lat: 59.9139, lng: 10.7522 }, "Oslo"],
  [/\bcopenhagen\b|\bkøbenhavn\b/, { lat: 55.6761, lng: 12.5683 }, "Copenhagen"],
  [/\bhelsinki\b/, { lat: 60.1699, lng: 24.9384 }, "Helsinki"],
  [/\bwarsaw\b|\bwarszawa\b/, { lat: 52.2297, lng: 21.0122 }, "Warsaw"],
  [/\bkrakow\b|\bkraków\b|\bcracow\b/, { lat: 50.0647, lng: 19.945 }, "Kraków"],
  [/\bprague\b|\bpraha\b/, { lat: 50.0755, lng: 14.4378 }, "Prague"],
  [/\bvienna\b|\bwien\b/, { lat: 48.2082, lng: 16.3738 }, "Vienna"],
  [/\bbudapest\b/, { lat: 47.4979, lng: 19.0402 }, "Budapest"],
  [/\bbucharest\b/, { lat: 44.4268, lng: 26.1025 }, "Bucharest"],
  [/\bathens\b/, { lat: 37.9838, lng: 23.7275 }, "Athens"],
  [/\bthessaloniki\b/, { lat: 40.6401, lng: 22.9444 }, "Thessaloniki"],
  [/\blisbon\b|\blisboa\b/, { lat: 38.7223, lng: -9.1393 }, "Lisbon"],
  [/\bporto\b/, { lat: 41.1579, lng: -8.6291 }, "Porto"],
  [/\bzurich\b|\bzürich\b/, { lat: 47.3769, lng: 8.5417 }, "Zurich"],
  [/\bgeneva\b/, { lat: 46.2044, lng: 6.1432 }, "Geneva"],
  [/\bbasel\b/, { lat: 47.5596, lng: 7.5886 }, "Basel"],
  [/\bmoscow\b|\bмосква\b/, { lat: 55.7558, lng: 37.6173 }, "Moscow"],
  [/\bst\.?\s*petersburg\b|\bsaint petersburg\b/, { lat: 59.9311, lng: 30.3609 }, "Saint Petersburg"],
  [/\b(kyiv|kiev)\b/, { lat: 50.4501, lng: 30.5234 }, "Kyiv"],
  [/\bodesa\b|\bodessa\b/, { lat: 46.4825, lng: 30.7233 }, "Odesa"],
  [/\blviv\b/, { lat: 49.8397, lng: 24.0297 }, "Lviv"],
  [/\bkharkiv\b/, { lat: 49.9935, lng: 36.2304 }, "Kharkiv"],
  [/\bistambul\b/, { lat: 41.0082, lng: 28.9784 }, "Istanbul"],
  [/\bankara\b/, { lat: 39.9334, lng: 32.8597 }, "Ankara"],
  [/\bizmir\b/, { lat: 38.4237, lng: 27.1428 }, "Izmir"],
  [/\btokyo\b/, { lat: 35.6762, lng: 139.6503 }, "Tokyo"],
  [/\bosaka\b/, { lat: 34.6937, lng: 135.5023 }, "Osaka"],
  [/\byokohama\b/, { lat: 35.4437, lng: 139.638 }, "Yokohama"],
  [/\bnagoya\b/, { lat: 35.1815, lng: 136.9066 }, "Nagoya"],
  [/\bkyoto\b/, { lat: 35.0116, lng: 135.7681 }, "Kyoto"],
  [/\bseoul\b/, { lat: 37.5665, lng: 126.978 }, "Seoul"],
  [/\bbusan\b/, { lat: 35.1796, lng: 129.0756 }, "Busan"],
  [/\bbeijing\b/, { lat: 39.9042, lng: 116.4074 }, "Beijing"],
  [/\bshanghai\b/, { lat: 31.2304, lng: 121.4737 }, "Shanghai"],
  [/\bhong kong\b/, { lat: 22.3193, lng: 114.1694 }, "Hong Kong"],
  [/\btaipei\b/, { lat: 25.033, lng: 121.5654 }, "Taipei"],
  [/\bsingapore\b/, { lat: 1.3521, lng: 103.8198 }, "Singapore"],
  [/\bbangkok\b/, { lat: 13.7563, lng: 100.5018 }, "Bangkok"],
  [/\bmanila\b/, { lat: 14.5995, lng: 120.9842 }, "Manila"],
  [/\bjakarta\b/, { lat: -6.2088, lng: 106.8456 }, "Jakarta"],
  [/\bkuala lumpur\b/, { lat: 3.139, lng: 101.6869 }, "Kuala Lumpur"],
  [/\bho chi minh\b|\bsaigon\b/, { lat: 10.8231, lng: 106.6297 }, "Ho Chi Minh City"],
  [/\bhanoi\b/, { lat: 21.0278, lng: 105.8342 }, "Hanoi"],
  [/\bmumbai\b|\bbombay\b/, { lat: 19.076, lng: 72.8777 }, "Mumbai"],
  [/\bdelhi\b|\bnew delhi\b/, { lat: 28.7041, lng: 77.1025 }, "Delhi"],
  [/\bbengaluru\b|\bbangalore\b/, { lat: 12.9716, lng: 77.5946 }, "Bengaluru"],
  [/\bkolkata\b|\bcalcutta\b/, { lat: 22.5726, lng: 88.3639 }, "Kolkata"],
  [/\bchennai\b|\bmadras\b/, { lat: 13.0827, lng: 80.2707 }, "Chennai"],
  [/\bhyderabad\b/, { lat: 17.385, lng: 78.4867 }, "Hyderabad"],
  [/\bkarachi\b/, { lat: 24.8607, lng: 67.0011 }, "Karachi"],
  [/\blahore\b/, { lat: 31.5204, lng: 74.3587 }, "Lahore"],
  [/\bdhaka\b/, { lat: 23.8103, lng: 90.4125 }, "Dhaka"],
  [/\bsydney\b/, { lat: -33.8688, lng: 151.2093 }, "Sydney"],
  [/\bmelbourne\b/, { lat: -37.8136, lng: 144.9631 }, "Melbourne"],
  [/\bbrisbane\b/, { lat: -27.4698, lng: 153.0251 }, "Brisbane"],
  [/\bperth\b/, { lat: -31.9505, lng: 115.8605 }, "Perth"],
  [/\badelaide\b/, { lat: -34.9285, lng: 138.6007 }, "Adelaide"],
  [/\bauckland\b/, { lat: -36.8485, lng: 174.7633 }, "Auckland"],
  [/\bwellington\b/, { lat: -41.2865, lng: 174.7762 }, "Wellington"],
  [/\bchristchurch\b/, { lat: -43.5321, lng: 172.6362 }, "Christchurch"],
  [/\bcairo\b/, { lat: 30.0444, lng: 31.2357 }, "Cairo"],
  [/\balexandria\b/, { lat: 31.2001, lng: 29.9187 }, "Alexandria"],
  [/\bbaghdad\b/, { lat: 33.3152, lng: 44.3661 }, "Baghdad"],
  [/\bbasra\b/, { lat: 30.5081, lng: 47.7835 }, "Basra"],
  [/\bkabul\b/, { lat: 34.5553, lng: 69.2075 }, "Kabul"],
  [/\btehran\b/, { lat: 35.6892, lng: 51.389 }, "Tehran"],
  [/\bbeirut\b/, { lat: 33.8938, lng: 35.5018 }, "Beirut"],
  [/\bjerusalem\b/, { lat: 31.7683, lng: 35.2137 }, "Jerusalem"],
  [/\btel aviv\b/, { lat: 32.0853, lng: 34.7818 }, "Tel Aviv"],
  [/\briyadh\b/, { lat: 24.7136, lng: 46.6753 }, "Riyadh"],
  [/\bjeddah\b/, { lat: 21.4858, lng: 39.1925 }, "Jeddah"],
  [/\bdubai\b/, { lat: 25.2048, lng: 55.2708 }, "Dubai"],
  [/\bnairobi\b/, { lat: -1.2921, lng: 36.8219 }, "Nairobi"],
  [/\blagos\b/, { lat: 6.5244, lng: 3.3792 }, "Lagos"],
  [/\bjohannesburg\b/, { lat: -26.2041, lng: 28.0473 }, "Johannesburg"],
  [/\bcape town\b/, { lat: -33.9249, lng: 18.4241 }, "Cape Town"],
  [/\bcasablanca\b/, { lat: 33.5731, lng: -7.5898 }, "Casablanca"],
  [/\b(fez|fes)\b/, { lat: 34.0181, lng: -5.0078 }, "Fez"],
  [/\baddis ababa\b/, { lat: 9.032, lng: 38.7469 }, "Addis Ababa"],
  [/\bmexico city\b|\bciudad de m[eé]xico\b/, { lat: 19.4326, lng: -99.1332 }, "Mexico City"],
  [/\bguadalajara\b/, { lat: 20.6597, lng: -103.3496 }, "Guadalajara"],
  [/\bmonterrey\b/, { lat: 25.6866, lng: -100.3161 }, "Monterrey"],
  [/\bbogot[aá]\b/, { lat: 4.711, lng: -74.0721 }, "Bogotá"],
  [/\bmedell[ií]n\b/, { lat: 6.2476, lng: -75.5658 }, "Medellín"],
  [/\blima\b/, { lat: -12.0464, lng: -77.0428 }, "Lima"],
  [/\bsantiago\b/, { lat: -33.4489, lng: -70.6693 }, "Santiago"],
  [/\bbuenos aires\b/, { lat: -34.6037, lng: -58.3816 }, "Buenos Aires"],
  [/\bs[aã]o paulo\b/, { lat: -23.5505, lng: -46.6333 }, "São Paulo"],
  [/\brio de janeiro\b/, { lat: -22.9068, lng: -43.1729 }, "Rio de Janeiro"]
];

export const US_STATE_CENTROIDS = {
  "alabama": { lat: 32.806671, lng: -86.79113, label: "Alabama" },
  "alaska": { lat: 61.370716, lng: -152.404419, label: "Alaska" },
  "arizona": { lat: 33.729759, lng: -111.431221, label: "Arizona" },
  "arkansas": { lat: 34.969704, lng: -92.373123, label: "Arkansas" },
  "california": { lat: 36.116203, lng: -119.681564, label: "California" },
  "colorado": { lat: 39.059811, lng: -105.311104, label: "Colorado" },
  "connecticut": { lat: 41.597782, lng: -72.755371, label: "Connecticut" },
  "delaware": { lat: 39.318523, lng: -75.507141, label: "Delaware" },
  "florida": { lat: 27.766279, lng: -81.686783, label: "Florida" },
  "georgia": { lat: 33.040619, lng: -83.643074, label: "Georgia" },
  "hawaii": { lat: 21.094318, lng: -157.498337, label: "Hawaii" },
  "idaho": { lat: 44.240459, lng: -114.478828, label: "Idaho" },
  "illinois": { lat: 40.349457, lng: -88.986137, label: "Illinois" },
  "indiana": { lat: 39.849426, lng: -86.258278, label: "Indiana" },
  "iowa": { lat: 42.011539, lng: -93.210526, label: "Iowa" },
  "kansas": { lat: 38.5266, lng: -96.726486, label: "Kansas" },
  "kentucky": { lat: 37.66814, lng: -84.670067, label: "Kentucky" },
  "louisiana": { lat: 31.169546, lng: -91.867805, label: "Louisiana" },
  "maine": { lat: 44.693947, lng: -69.381927, label: "Maine" },
  "maryland": { lat: 39.063946, lng: -76.802101, label: "Maryland" },
  "massachusetts": { lat: 42.230171, lng: -71.530106, label: "Massachusetts" },
  "michigan": { lat: 43.326618, lng: -84.536095, label: "Michigan" },
  "minnesota": { lat: 45.694454, lng: -93.900192, label: "Minnesota" },
  "mississippi": { lat: 32.741646, lng: -89.678696, label: "Mississippi" },
  "missouri": { lat: 38.456085, lng: -92.288368, label: "Missouri" },
  "montana": { lat: 46.921925, lng: -110.454353, label: "Montana" },
  "nebraska": { lat: 41.12537, lng: -98.268082, label: "Nebraska" },
  "nevada": { lat: 38.313515, lng: -117.055374, label: "Nevada" },
  "ohio": { lat: 40.388783, lng: -82.764915, label: "Ohio" },
  "oklahoma": { lat: 35.565342, lng: -96.928917, label: "Oklahoma" },
  "oregon": { lat: 44.572021, lng: -122.070938, label: "Oregon" },
  "pennsylvania": { lat: 40.590752, lng: -77.209755, label: "Pennsylvania" },
  "tennessee": { lat: 35.747845, lng: -86.692345, label: "Tennessee" },
  "texas": { lat: 31.054487, lng: -97.563461, label: "Texas" },
  "utah": { lat: 40.150032, lng: -111.862434, label: "Utah" },
  "vermont": { lat: 44.045876, lng: -72.710686, label: "Vermont" },
  "virginia": { lat: 37.769337, lng: -78.169968, label: "Virginia" },
  "washington": { lat: 47.400902, lng: -121.490494, label: "Washington" },
  "wisconsin": { lat: 44.268543, lng: -89.616508, label: "Wisconsin" },
  "wyoming": { lat: 42.755966, lng: -107.30249, label: "Wyoming" },
  "alberta": { lat: 53.9333, lng: -116.5765, label: "Alberta" },
  "manitoba": { lat: 53.7609, lng: -98.8139, label: "Manitoba" },
  "nunavut": { lat: 70.2998, lng: -83.1076, label: "Nunavut" },
  "ontario": { lat: 51.2538, lng: -85.3232, label: "Ontario" },
  "quebec": { lat: 52.9399, lng: -73.5491, label: "Quebec" },
  "saskatchewan": { lat: 52.9399, lng: -106.4509, label: "Saskatchewan" },
  "yukon": { lat: 64.2823, lng: -135, label: "Yukon" },
  "victoria": { lat: -36.85, lng: 144.45, label: "Victoria" },
  "queensland": { lat: -22.5, lng: 144.5, label: "Queensland" },
  "tasmania": { lat: -42.0, lng: 147.0, label: "Tasmania" },
  "england": { lat: 52.3555, lng: -1.1743, label: "England" },
  "scotland": { lat: 56.4907, lng: -4.2026, label: "Scotland" },
  "wales": { lat: 52.1307, lng: -3.7837, label: "Wales" }
};

export const CA_PROVINCE_CENTROIDS = {
  "alberta": { lat: 53.9333, lng: -116.5765, label: "Alberta" },
  "manitoba": { lat: 53.7609, lng: -98.8139, label: "Manitoba" },
  "nunavut": { lat: 70.2998, lng: -83.1076, label: "Nunavut" },
  "ontario": { lat: 51.2538, lng: -85.3232, label: "Ontario" },
  "quebec": { lat: 52.9399, lng: -73.5491, label: "Quebec" },
  "saskatchewan": { lat: 52.9399, lng: -106.4509, label: "Saskatchewan" },
  "yukon": { lat: 64.2823, lng: -135, label: "Yukon" }
};

export const AU_STATE_CENTROIDS = {
  "victoria": { lat: -36.85, lng: 144.45, label: "Victoria" },
  "queensland": { lat: -22.5, lng: 144.5, label: "Queensland" },
  "tasmania": { lat: -42.0, lng: 147.0, label: "Tasmania" }
};

export const GB_NATION_CENTROIDS = {
  "england": { lat: 52.3555, lng: -1.1743, label: "England" },
  "scotland": { lat: 56.4907, lng: -4.2026, label: "Scotland" },
  "wales": { lat: 52.1307, lng: -3.7837, label: "Wales" }
};

export function isInvalidMapCoord(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return true;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return true;
  if (Math.abs(lat) < 0.05 && Math.abs(lng) < 0.05) return true;
  if (Math.abs(lat - 20) < 0.05 && Math.abs(lng) < 0.05) return true;
  return false;
}

export function isNearCountryCentroid(point, country, radiusDeg = 0.75) {
  if (!country || country === "OTHER") return false;
  const centroid = COUNTRY_CENTROIDS[country];
  if (!centroid || isInvalidMapCoord(centroid.lat, centroid.lng)) return false;
  return (
    Math.abs(point.lat - centroid.lat) <= radiusDeg &&
    Math.abs(point.lng - centroid.lng) <= radiusDeg
  );
}

export function inferCityFromText(text) {
  const lower = String(text || "").toLowerCase();
  for (const [pattern, point, label] of CITY_FROM_TEXT) {
    if (pattern.test(lower)) return { point, label };
  }
  return null;
}

function matchAdminCatalog(text, catalog) {
  const lower = String(text || "").toLowerCase();
  const keys = Object.keys(catalog).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    const re = new RegExp(`\\b${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (re.test(lower)) return catalog[key];
  }
  return null;
}

export function inferAdmin1FromText(text) {
  return (
    matchAdminCatalog(text, US_STATE_CENTROIDS) ||
    matchAdminCatalog(text, CA_PROVINCE_CENTROIDS) ||
    matchAdminCatalog(text, AU_STATE_CENTROIDS) ||
    matchAdminCatalog(text, GB_NATION_CENTROIDS)
  );
}

const COUNTRY_TEXT_PATTERNS = [
  [/\b(iraq|baghdad)\b/, "IQ"],
  [/\b(ukraine|ukrainian|kyiv|kiev)\b/, "UA"],
  [/\b(russia|russian|moscow)\b/, "RU"],
  [/\b(united states|u\.s\.|usa\b)/, "US"],
  [/\b(united kingdom|england|scotland|wales| london\b)/, "GB"],
  [/\bgermany|german\b/, "DE"],
  [/\bfrance|french\b/, "FR"],
  [/\bitaly|italian\b/, "IT"],
  [/\bspain|spanish\b/, "ES"],
  [/\bcanada\b/, "CA"],
  [/\baustralia\b/, "AU"],
  [/\bjapan|japanese\b/, "JP"],
  [/\bchina|chinese\b/, "CN"],
  [/\bindia|indian\b/, "IN"],
  [/\b(israel|israeli|jerusalem)\b/, "IL"],
  [/\b(pakistan|pakistani)\b/, "PK"],
  [/\b(nigeria|nigerian)\b/, "NG"],
  [/\b(mexico|mexican)\b/, "MX"],
  [/\b(colombia|colombian)\b/, "CO"],
  [/\b(turkey|turkish)\b/, "TR"],
  [/\b(poland|polish)\b/, "PL"],
  [/\b(iran|iranian)\b/, "IR"],
  [/\b(south africa|south african)\b/, "ZA"],
];

function inferCountryFromText(text) {
  const lower = String(text || "").toLowerCase();
  for (const [pattern, code] of COUNTRY_TEXT_PATTERNS) {
    if (pattern.test(lower)) return code;
  }
  return "OTHER";
}


const COUNTRY_BOUNDS = {
  US: { minLat: 24.5, maxLat: 49.5, minLng: -125, maxLng: -66.9 },
  CA: { minLat: 41.5, maxLat: 83.5, minLng: -141, maxLng: -52 },
  AU: { minLat: -44, maxLat: -10, minLng: 112, maxLng: 154 },
  GB: { minLat: 49.5, maxLat: 61, minLng: -8.5, maxLng: 2 },
  IE: { minLat: 51.3, maxLat: 55.5, minLng: -10.5, maxLng: -5.9 },
};

function pointInCountryBounds(point, country) {
  const b = COUNTRY_BOUNDS[country];
  if (!b) return true;
  return point.lat >= b.minLat && point.lat <= b.maxLat && point.lng >= b.minLng && point.lng <= b.maxLng;
}

export function resolveImportedCaseGeo(c) {
  const text = `${c.name ?? ""} ${c.location ?? ""} ${c.jurisdiction ?? ""}`;
  let country = c.country ?? "OTHER";
  if (country === "OTHER") country = inferCountryFromText(text);

  const stored =
    typeof c.lat === "number" && typeof c.lng === "number" && !isInvalidMapCoord(c.lat, c.lng)
      ? { lat: c.lat, lng: c.lng }
      : null;
  const storedIsCentroid = !!(stored && isNearCountryCentroid(stored, country));

  const city = inferCityFromText(text);
  if (city && (country === "OTHER" || pointInCountryBounds(city.point, country))) {
    return { point: city.point, accuracy: "city", label: city.label, country };
  }

  if (
    stored &&
    !storedIsCentroid &&
    (country === "OTHER" || pointInCountryBounds(stored, country))
  ) {
    return { point: stored, accuracy: "city", label: null, country };
  }

  const admin1 = inferAdmin1FromText(text);
  if (admin1) {
    return {
      point: { lat: admin1.lat, lng: admin1.lng },
      accuracy: "state",
      label: admin1.label,
      country,
    };
  }

  if (stored && storedIsCentroid) {
    return { point: stored, accuracy: "centroid", label: null, country };
  }

  if (country !== "OTHER" && COUNTRY_CENTROIDS[country]) {
    return { point: COUNTRY_CENTROIDS[country], accuracy: "centroid", label: null, country };
  }
  return null;
}

export function parseWikidataCoord(wkt) {
  if (!wkt || typeof wkt !== "string") return null;
  const m = wkt.match(/Point\(([-\d.]+)\s+([-\d.]+)\)/);
  if (!m) return null;
  const lng = Number(m[1]);
  const lat = Number(m[2]);
  if (isInvalidMapCoord(lat, lng)) return null;
  return { lat, lng };
}

export function defaultCoords(country) {
  return COUNTRY_CENTROIDS[country] ?? COUNTRY_CENTROIDS.OTHER;
}
