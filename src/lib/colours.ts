import { problems } from "./problems";

const LINE = ["violet", "tomato", "green", "sky", "pink", "sun", "green", "violet", "sky", "tomato", "sun", "pink"];

/** A problem's colour goes by its place on the line, so a new problem gets one by itself. */
export const colour = (slug: string) => LINE[problems.findIndex((p) => p.slug === slug) % LINE.length];
