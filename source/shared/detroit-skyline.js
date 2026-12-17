// The Detroit skyline used by the pop-up banner and the flag. Units are tenths of an inch on the
// banner's canvas: buildings stand on y = GROUND and span x = 0..335. Callers scale and place it.
const GROUND = 742;
const box = (x, w, top) => `M${x} ${GROUND}V${top}H${x + w}V${GROUND}Z`;

// far layer (drawn lighter) and near layer (drawn darker)
const far = [
  box(0, 16, 612), box(14, 14, 586), box(30, 18, 632), box(92, 12, 598), box(118, 10, 610),
  box(214, 12, 604), box(276, 14, 590), box(300, 20, 622), box(318, 17, 600),
];
const near = [
  box(4, 20, 650), box(24, 12, 668), box(36, 16, 640),
  // Guardian Building: stepped tower with a rounded crown
  `M52 ${GROUND}V600H56V584H60V572H66V566 Q72 556 78 566V572H84V584H88V600H92V${GROUND}Z`,
  // Penobscot Building: setbacks to a slim top and mast
  `M98 ${GROUND}V596H101V580H104V566H107V556H110V546H111.4V528H112.6V546H114V556H117V566H120V580H123V596H126V${GROUND}Z`,
  box(126, 10, 656),
  // Renaissance Center: four outer towers around the tall central cylinder
  box(138, 16, 594), box(185, 16, 594), box(149, 12, 606), box(178, 12, 606),
  `M155 ${GROUND}V488 Q169.5 478 184 488V${GROUND}Z`,
  box(204, 14, 646),
  // One Detroit Center: twin gothic spires
  `M224 ${GROUND}V586H226V566L230.5 552L235 566V574H241V566L245.5 552L250 566V586H252V${GROUND}Z`,
  box(254, 16, 628), box(270, 14, 650), box(286, 18, 616), box(306, 14, 648), box(320, 15, 664),
];
// [x, width, top] of the facades that get lit windows
const windowFacades = [[4, 20, 650], [36, 16, 640], [56, 32, 600], [100, 24, 600], [138, 16, 594], [185, 16, 594], [157, 25, 500], [204, 14, 646], [226, 24, 590], [254, 16, 628], [286, 18, 616], [306, 14, 648]];

module.exports = { GROUND, box, far, near, windowFacades };
