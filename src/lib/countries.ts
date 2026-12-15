/** Calling codes offered at registration. */
export const CALLING_CODES: [string, string][] = [
  ["+507", "Panama"], ["+1", "United States / Canada"], ["+52", "Mexico"], ["+57", "Colombia"], ["+506", "Costa Rica"], ["+58", "Venezuela"], ["+593", "Ecuador"], ["+51", "Peru"], ["+56", "Chile"], ["+54", "Argentina"], ["+55", "Brazil"], ["+598", "Uruguay"], ["+502", "Guatemala"], ["+503", "El Salvador"], ["+504", "Honduras"], ["+505", "Nicaragua"],
  ["+44", "United Kingdom"], ["+353", "Ireland"], ["+49", "Germany"], ["+33", "France"], ["+34", "Spain"], ["+39", "Italy"], ["+31", "Netherlands"], ["+32", "Belgium"], ["+43", "Austria"], ["+41", "Switzerland"], ["+351", "Portugal"], ["+30", "Greece"], ["+48", "Poland"], ["+46", "Sweden"], ["+45", "Denmark"], ["+47", "Norway"], ["+358", "Finland"], ["+40", "Romania"], ["+420", "Czechia"], ["+36", "Hungary"], ["+359", "Bulgaria"], ["+385", "Croatia"], ["+357", "Cyprus"], ["+356", "Malta"], ["+352", "Luxembourg"], ["+377", "Monaco"],
  ["+90", "Türkiye"], ["+971", "United Arab Emirates"], ["+966", "Saudi Arabia"], ["+974", "Qatar"], ["+972", "Israel"], ["+20", "Egypt"], ["+27", "South Africa"], ["+234", "Nigeria"], ["+91", "India"], ["+92", "Pakistan"], ["+880", "Bangladesh"], ["+86", "China"], ["+852", "Hong Kong"], ["+81", "Japan"], ["+82", "South Korea"], ["+65", "Singapore"], ["+60", "Malaysia"], ["+62", "Indonesia"], ["+63", "Philippines"], ["+66", "Thailand"], ["+61", "Australia"], ["+64", "New Zealand"],
];

/** Countries offered for residence and tax residence. */
export const COUNTRIES = [...new Set(CALLING_CODES.flatMap(([, n]) => n.split(" / ")))].sort((a, b) => a.localeCompare(b));
