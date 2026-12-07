// The materials the 3D planner's price goes by (Tigran's email, point 17:
// "plywood or melamine boxes, door material"). The values are the planner's
// (its bridge keeps them on the room) and lib/pricing's; the words are ours,
// to check with Tigran.
export const BOX_CHOICES = [
  { value: "plywood", label: "Plywood", hint: "The strongest box; holds screws and hinges for decades" },
  { value: "melamine", label: "Melamine", hint: "Costs less; a wipe-clean white inside" },
];

export const DOOR_CHOICES = [
  { value: "melamine", label: "Melamine", hint: "Wipe-clean, many colors" },
  { value: "painted", label: "Painted", hint: "Smooth, in any color" },
  { value: "oak", label: "White oak", hint: "Real wood, light grain" },
  { value: "walnut", label: "Walnut", hint: "Real wood, rich and dark" },
];

export const labelOf = (list, value) => list.find((c) => c.value === value)?.label ?? "";
